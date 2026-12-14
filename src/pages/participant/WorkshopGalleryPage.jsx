import React, { useState } from 'react';
import AppShell from '../../components/navigation/AppShell';
import { PageTransition } from '../../components/common/MotionPrimitives';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { compressImageToDataUrl } from '../../services/photoService';
import Icon from '../../components/common/Icon';

export default function WorkshopGalleryPage() {
  const { currentUser } = useAuth();
  const { workshops, workshopPhotos, postPhoto, toggleLikePhoto, removePhoto } = useApp();
  const { showToast } = useToast();

  const [selectedWsId, setSelectedWsId] = useState(workshops[0]?.id || '');
  const [caption, setCaption] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageToDataUrl(file);
      setImageUrl(compressed);
      showToast('Photo compressed & ready to post!', 'info', 2000);
    } catch (err) {
      showToast(err.message || 'Could not process photo.', 'error');
    }
  };

  const handlePost = async (e) => {
    e.preventDefault();
    if (!imageUrl.trim() || !caption.trim()) {
      showToast('Please add a photo (upload or URL) and a caption.', 'error');
      return;
    }
    const ws = workshops.find((w) => w.id === selectedWsId);
    setUploading(true);
    const res = await postPhoto({
      workshopId: ws?.id || 'general',
      workshopTitle: ws?.title || 'SkillConnect Community',
      caption,
      imageUrl,
    });
    setUploading(false);
    if (res.ok) {
      setCaption('');
      setImageUrl('');
      showToast('Workshop moment posted!', 'success');
    } else {
      showToast(res.error || 'Failed to post photo.', 'error');
    }
  };

  return (
    <AppShell>
      <PageTransition className="space-y-8">
        <div>
          <h1 className="font-display text-headline-lg text-on-surface">Workshop Moments & Photos</h1>
          <p className="font-body text-body-lg text-on-surface-muted mt-1">
            Share snapshots, project demos, and highlights from workshops you attended.
          </p>
        </div>

        {/* Post Photo Card */}
        <form
          onSubmit={handlePost}
          className="rounded-2xl bg-surface border border-outline-variant p-6 space-y-4 max-w-3xl"
        >
          <h2 className="font-headline text-title-lg text-on-surface">Post a Workshop Photo</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-label text-label-sm text-on-surface-muted mb-1">
                Workshop
              </label>
              <select
                value={selectedWsId}
                onChange={(e) => setSelectedWsId(e.target.value)}
                className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-3.5 py-2.5 font-body text-body-md"
              >
                <option value="">General Community Moment</option>
                {workshops.map((w) => (
                  <option key={w.id} value={w.id}>{w.title}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-label text-label-sm text-on-surface-muted mb-1">
                Upload Photo from Device
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="w-full text-body-md file:mr-3 file:rounded-full file:border-0 file:bg-soft-lilac file:px-4 file:py-2 file:font-label file:text-label-sm file:text-primary hover:file:bg-surface-container-high"
              />
            </div>
          </div>

          <div>
            <label className="block font-label text-label-sm text-on-surface-muted mb-1">
              Or Paste Image URL
            </label>
            <input
              type="url"
              value={imageUrl.startsWith('data:') ? '' : imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-4 py-2.5 font-body text-body-md"
            />
          </div>

          {imageUrl && (
            <div className="relative w-48 h-32 rounded-xl overflow-hidden border border-outline-variant">
              <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => setImageUrl('')}
                className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-on-surface/75 text-surface flex items-center justify-center"
                aria-label="Clear photo"
              >
                <Icon name="close" className="text-body-md" />
              </button>
            </div>
          )}

          <div>
            <label className="block font-label text-label-sm text-on-surface-muted mb-1">
              Caption
            </label>
            <textarea
              rows={2}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="What did you build or learn in this session?"
              className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-4 py-2.5 font-body text-body-md"
            />
          </div>

          <button
            type="submit"
            disabled={uploading}
            className="rounded-full bg-primary text-on-primary px-6 py-2.5 font-label text-label-lg hover:bg-primary/90 disabled:opacity-50"
          >
            {uploading ? 'Posting...' : 'Post Workshop Photo'}
          </button>
        </form>

        {/* Gallery Grid */}
        {workshopPhotos.length === 0 ? (
          <div className="rounded-2xl bg-surface border border-outline-variant p-12 text-center space-y-2">
            <Icon name="photo_library" weight="duotone" className="text-display-lg text-primary" />
            <h2 className="font-headline text-title-lg text-on-surface">No workshop photos yet</h2>
            <p className="font-body text-body-md text-on-surface-muted">
              Be the first to share a photo from a SkillConnect session!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {workshopPhotos.map((photo) => {
              const likes = photo.likedBy || [];
              const liked = likes.includes(currentUser?.uid);
              const canDelete = currentUser?.role === 'admin' || photo.userId === currentUser?.uid;

              return (
                <article
                  key={photo.id}
                  className="rounded-2xl bg-surface border border-outline-variant overflow-hidden flex flex-col"
                >
                  <div className="h-52 w-full bg-soft-lilac overflow-hidden">
                    <img
                      src={photo.imageUrl}
                      alt={photo.caption}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <span className="rounded-full bg-soft-lilac text-primary px-2.5 py-0.5 font-label text-label-sm">
                        {photo.workshopTitle}
                      </span>
                      <p className="font-body text-body-md text-on-surface mt-2">{photo.caption}</p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-outline-variant">
                      <div className="flex items-center gap-2 min-w-0">
                        <img
                          src={photo.userAvatar || '/assets/stitch/avatar_default.png'}
                          alt={photo.userName}
                          className="w-7 h-7 rounded-full object-cover border border-outline-variant"
                        />
                        <span className="font-label text-label-sm text-on-surface truncate">
                          {photo.userName}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleLikePhoto(photo.id, liked)}
                          aria-label={`Like photo, ${likes.length} ${likes.length === 1 ? 'like' : 'likes'}`}
                          aria-pressed={liked}
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-label text-label-sm transition-colors ${
                            liked ? 'bg-pastel-pink text-on-pastel-pink' : 'bg-surface-container-low text-on-surface-muted'
                          }`}
                        >
                          <Icon name="favorite" weight={liked ? 'fill' : 'regular'} className="text-body-md" />
                          {likes.length}
                        </button>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => removePhoto(photo.id)}
                            className="p-1 text-error hover:bg-error/10 rounded-full"
                            aria-label="Delete photo"
                          >
                            <Icon name="delete" className="text-body-md" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </PageTransition>
    </AppShell>
  );
}
