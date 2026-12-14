import React, { useState, useEffect, useRef } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import AppShell from '../../components/navigation/AppShell';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { subscribeCommunityMessages } from '../../services/communityService';
import { useToast } from '../../context/ToastContext';
import Icon from '../../components/common/Icon';

export default function CommunitiesPage() {
  const { workshopId } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const {
    workshops,
    unreadCounts,
    sendMessage,
    markCommunityRead,
    canAccessCommunity,
  } = useApp();
  const { showToast } = useToast();

  const [draft, setDraft] = useState('');
  const [chatMessages, setChatMessages] = useState([]);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  const myCommunities = workshops.filter((w) => canAccessCommunity(w.id));
  const activeId = workshopId || myCommunities[0]?.id || null;
  const activeWorkshop = workshops.find((w) => w.id === activeId);
  const hasAccess = activeId ? canAccessCommunity(activeId) : false;

  const pinnedMsg = [...chatMessages].reverse().find((m) => m.isPinned);

  useEffect(() => {
    if (!activeId || !hasAccess) {
      setChatMessages([]);
      return () => {};
    }
    markCommunityRead(activeId);
    const unsub = subscribeCommunityMessages(
      activeId,
      (list) => setChatMessages(list),
      (err) => console.error('Community chat listener error:', err)
    );
    return () => unsub();
  }, [activeId, hasAccess, markCommunityRead]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages.length, activeId]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!draft.trim() || !activeId || sending) return;
    const text = draft;
    setDraft('');
    setSending(true);
    const res = await sendMessage(activeId, text);
    setSending(false);
    if (!res.ok) {
      showToast(res.error || 'Could not send message.', 'error');
      setDraft(text);
    }
  };

  return (
    <AppShell fillHeight>
      {/* The panel grows into the space between the shell's bars; its contents are absolutely
          placed so long chats scroll inside it instead of stretching the page. */}
      <div className="relative flex-1 min-h-[22rem] lg:min-h-[540px]">
        <div className="absolute inset-0 rounded-2xl bg-surface border border-outline-variant overflow-hidden grid grid-cols-1 grid-rows-[minmax(0,1fr)] md:grid-cols-12">
          {/* Left Pane: My Communities */}
          <aside
            className={`md:col-span-4 lg:col-span-4 border-r border-outline-variant flex flex-col bg-surface ${
              workshopId ? 'hidden md:flex' : 'flex'
            }`}
          >
            <div className="p-4 border-b border-outline-variant flex items-center justify-between">
              <div>
                <h1 className="font-headline text-title-lg text-on-surface">My Communities</h1>
                <p className="font-body text-label-sm text-on-surface-muted">
                  {myCommunities.length} workshop group{myCommunities.length === 1 ? '' : 's'}
                </p>
              </div>
              <span className="rounded-full bg-soft-lilac text-primary px-2.5 py-1 font-label text-label-sm">
                Firestore Live
              </span>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-outline-variant">
              {myCommunities.length === 0 ? (
                <div className="p-6 text-center space-y-3">
                  <Icon name="forum" weight="duotone" className="text-display-lg-mobile text-primary" />
                  <p className="font-title text-title-md text-on-surface">No communities yet</p>
                  <p className="font-body text-body-md text-on-surface-muted">
                    Register for a workshop to automatically join its dedicated community chat.
                  </p>
                  <Link
                    to="/discover"
                    className="inline-block rounded-full bg-primary text-on-primary px-5 py-2 font-label text-label-lg"
                  >
                    Discover Workshops
                  </Link>
                </div>
              ) : (
                myCommunities.map((ws) => {
                  const unread = unreadCounts[ws.id] || 0;
                  const isActive = ws.id === activeId;

                  return (
                    <button
                      key={ws.id}
                      type="button"
                      onClick={() => navigate(`/communities/${ws.id}`)}
                      className={`w-full text-left p-4 flex items-start gap-3 transition-colors ${
                        isActive ? 'bg-soft-lilac/70' : 'hover:bg-surface-container-low'
                      }`}
                    >
                      <img
                        src={ws.coverImage}
                        alt={ws.communityName}
                        className="w-12 h-12 rounded-xl object-cover shrink-0 bg-soft-lilac"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <h2 className="font-title text-title-md text-on-surface break-words">
                            {ws.communityName}
                          </h2>
                          {unread > 0 && (
                            <span className="rounded-full bg-primary text-on-primary px-2 py-0.5 font-mono text-mono-sm shrink-0">
                              {unread}
                            </span>
                          )}
                        </div>
                        <p className="font-label text-label-sm text-primary break-words">
                          {ws.displayDate || ws.date} · {ws.registeredCount || 0} members
                        </p>
                        <p className="font-body text-body-md text-on-surface-muted break-words mt-0.5">
                          {ws.title}
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          {/* Right Pane: Group Chat */}
          <section
            className={`md:col-span-8 lg:col-span-8 flex flex-col bg-surface-container-low ${
              !workshopId && myCommunities.length > 0 ? 'hidden md:flex' : 'flex'
            }`}
          >
            {!activeWorkshop ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
                <Icon name="chat_bubble_outline" weight="duotone" className="text-display-lg text-primary" />
                <h2 className="font-headline text-headline-md text-on-surface">Select a workshop community</h2>
                <p className="font-body text-body-md text-on-surface-muted max-w-md">
                  Every workshop on SkillConnect has its own private space for registered participants and admins.
                </p>
              </div>
            ) : !hasAccess ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-soft-lilac text-primary flex items-center justify-center">
                  <Icon name="lock" weight="duotone" className="text-headline-lg" />
                </div>
                <h2 className="font-headline text-headline-md text-on-surface">
                  {activeWorkshop.communityName} is for registered participants
                </h2>
                <p className="font-body text-body-md text-on-surface-muted max-w-md">
                  Register for <strong>{activeWorkshop.title}</strong> to unlock this group chat and connect with {activeWorkshop.registeredCount || 0} peers.
                </p>
                <Link
                  to={`/workshops/${activeWorkshop.id}`}
                  className="rounded-full bg-primary text-on-primary px-6 py-3 font-label text-label-lg"
                >
                  View Workshop & Register
                </Link>
              </div>
            ) : (
              <>
                {/* Chat Header */}
                <header className="bg-surface border-b border-outline-variant px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                  <div className="flex items-center gap-3 min-w-0 flex-1 basis-56">
                    <button
                      type="button"
                      onClick={() => navigate('/communities')}
                      className="md:hidden w-11 h-11 shrink-0 inline-flex items-center justify-center rounded-full hover:bg-soft-lilac text-on-surface"
                      aria-label="Back to communities"
                    >
                      <Icon name="arrow_back" className="text-headline-md" />
                    </button>
                    <img
                      src={activeWorkshop.coverImage}
                      alt={activeWorkshop.communityName}
                      className="w-10 h-10 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <h2 className="font-headline text-title-lg text-on-surface break-words">
                        {activeWorkshop.communityName}
                      </h2>
                      <p className="font-body text-label-sm text-on-surface-muted break-words">
                        {activeWorkshop.registeredCount || 0} members · Host: {activeWorkshop.organizerName}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 ml-auto">
                    <Link
                      to={`/workshops/${activeWorkshop.id}`}
                      className="hidden sm:inline-flex items-center gap-1 rounded-full border border-outline-variant bg-surface px-3.5 py-1.5 font-label text-label-sm text-on-surface hover:bg-surface-container-low"
                    >
                      Workshop
                    </Link>
                    <Link
                      to={`/communities/${activeWorkshop.id}/info`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-soft-lilac text-primary px-3.5 py-1.5 font-label text-label-sm hover:bg-surface-container-high"
                    >
                      <Icon name="info" className="text-body-md" />
                      Group Info
                    </Link>
                  </div>
                </header>

                {/* Pinned Announcement */}
                {pinnedMsg && (
                  <div className="bg-warm-cream border-b border-outline-variant px-4 sm:px-6 py-2.5 flex items-start gap-2.5">
                    <Icon name="push_pin" className="text-primary text-title-md shrink-0 mt-0.5" />
                    <div className="min-w-0 flex-1">
                      <p className="font-label text-label-sm text-primary">
                        Pinned by {pinnedMsg.senderName}
                      </p>
                      <p className="font-body text-body-md text-on-warm-cream line-clamp-2">
                        {pinnedMsg.text}
                      </p>
                    </div>
                  </div>
                )}

                {/* Messages Feed */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
                  {chatMessages.length === 0 ? (
                    <div className="text-center py-8">
                      <span className="inline-block rounded-full bg-surface border border-outline-variant px-4 py-1.5 font-label text-label-sm text-on-surface-muted">
                        No messages yet — say hello to your workshop peers!
                      </span>
                    </div>
                  ) : (
                    chatMessages.map((msg) => {
                      const isMe = msg.senderId === currentUser?.uid;
                      return (
                        <div
                          key={msg.id}
                          className={`flex items-end gap-2.5 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}
                        >
                          <img
                            src={msg.senderAvatar || '/assets/stitch/avatar_default.png'}
                            alt={msg.senderName}
                            className="w-8 h-8 rounded-full object-cover border border-outline-variant shrink-0"
                          />
                          <div className={`max-w-[78%] sm:max-w-[70%] space-y-1 ${isMe ? 'items-end flex flex-col' : ''}`}>
                            <div className="flex items-center gap-2 px-1">
                              <span className="font-label text-label-sm text-on-surface">
                                {isMe ? 'You' : msg.senderName}
                              </span>
                              {(msg.senderRole === 'Admin' || msg.senderRole === 'Organizer') && (
                                <span className="rounded-full bg-soft-lilac text-primary px-2 py-0.5 font-label text-label-sm">
                                  {msg.senderRole}
                                </span>
                              )}
                              <span className="font-body text-label-sm text-on-surface-muted">{msg.timestamp}</span>
                            </div>
                            <div
                              className={`rounded-2xl px-4 py-2.5 font-body text-body-md shadow-sm ${
                                isMe
                                  ? 'bg-primary text-on-primary rounded-br-sm'
                                  : 'bg-surface text-on-surface border border-outline-variant rounded-bl-sm'
                              }`}
                            >
                              {msg.text}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={bottomRef} />
                </div>

                {/* Message Input */}
                <form
                  onSubmit={handleSend}
                  className="bg-surface border-t border-outline-variant p-3 sm:p-4 flex items-center gap-2.5"
                >
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder={`Message ${activeWorkshop.communityName}...`}
                    className="flex-1 rounded-full bg-surface-container-low border border-outline-variant px-4 py-2.5 font-body text-body-md focus:border-primary focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!draft.trim() || sending}
                    aria-label={sending ? 'Sending...' : 'Send message'}
                    className="rounded-full bg-primary text-on-primary px-5 py-2.5 font-label text-label-lg hover:bg-primary/90 disabled:opacity-50 inline-flex items-center gap-1.5"
                  >
                    <span className="hidden sm:inline">{sending ? 'Sending...' : 'Send'}</span>
                    <Icon name="send" className="text-title-md" />
                  </button>
                </form>
              </>
            )}
          </section>
        </div>
      </div>
    </AppShell>
  );
}
