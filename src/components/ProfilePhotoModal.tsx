import { useRef, useState, type ChangeEvent } from 'react';
import { Check, Download, ImagePlus, Link2, Upload, X } from 'lucide-react';
import { AVATAR_PRESETS, type ProfileState } from '../data/profileData';
import { generateAvatarSvg } from '../utils/readmeGenerator';

interface ProfilePhotoModalProps {
  isOpen: boolean;
  profile: ProfileState;
  onClose: () => void;
  onUpdate: (patch: Partial<ProfileState>) => void;
}

function resizeImageToDataUrl(file: File, maxSize = 512): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const size = Math.min(maxSize, Math.max(img.width, img.height));
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        // Center-crop square
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/png', 0.92));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function ProfilePhotoModal({
  isOpen,
  profile,
  onClose,
  onUpdate,
}: ProfilePhotoModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [customUrl, setCustomUrl] = useState(
    profile.avatarSource.startsWith('data:') ? '' : profile.avatarSource,
  );
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);

  if (!isOpen) return null;

  async function handleFileSelect(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a PNG, JPG, or WebP image.');
      return;
    }
    try {
      const dataUrl = await resizeImageToDataUrl(file, 512);
      setUploadedFileName(file.name);
      onUpdate({
        avatarSource: dataUrl,
        readmeImageRef: './avatar.svg',
      });
    } catch {
      setUploadError('Could not process that image. Please try another file.');
    }
  }

  function applyCustomUrl() {
    const trimmed = customUrl.trim();
    if (!trimmed) return;
    setUploadError(null);
    onUpdate({
      avatarSource: trimmed,
      readmeImageRef: trimmed,
    });
  }

  function downloadAvatarSvg() {
    const svg = generateAvatarSvg(profile.avatarSource);
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'avatar.svg';
    a.click();
    URL.revokeObjectURL(url);
  }

  function downloadPngPhoto() {
    const a = document.createElement('a');
    a.href = profile.avatarSource;
    a.download = uploadedFileName ? `profile-${uploadedFileName}` : 'profile-photo.png';
    a.click();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="photo-modal-title"
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-800 bg-[#0d1117] shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ImagePlus className="h-5 w-5 text-blue-400" />
            <h2 id="photo-modal-title" className="text-lg font-bold text-white">
              Update Profile Photo
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close photo modal"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid gap-6 p-6 md:grid-cols-12">
          {/* Live Preview */}
          <div className="flex flex-col items-center justify-center rounded-xl border border-slate-800 bg-[#070a12] p-5 md:col-span-5">
            <div className="relative flex h-40 w-40 items-center justify-center">
              {profile.useAnimatedAvatarRing && (
                <div
                  className="pointer-events-none absolute inset-0 rounded-full border-2 border-dashed border-blue-400/70"
                  aria-hidden="true"
                />
              )}
              <img
                src={profile.avatarSource}
                alt={`${profile.name} preview`}
                referrerPolicy="no-referrer"
                className={`h-36 w-36 object-cover ${
                  profile.useAnimatedAvatarRing
                    ? 'rounded-full border-2 border-cyan-400/70 shadow-[0_0_24px_rgba(37,99,235,0.28)]'
                    : 'rounded-2xl border border-slate-700'
                }`}
              />
            </div>

            <label className="mt-4 flex cursor-pointer items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={profile.useAnimatedAvatarRing}
                onChange={(e) => onUpdate({ useAnimatedAvatarRing: e.target.checked })}
                className="h-4 w-4 rounded border-slate-700 bg-slate-900 accent-blue-600"
              />
              Circular neon ring frame
            </label>

            <div className="mt-4 flex w-full flex-col gap-2">
              <button
                type="button"
                onClick={downloadAvatarSvg}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-blue-500 hover:text-white"
              >
                <Download className="h-3.5 w-3.5" />
                Download avatar.svg
              </button>
              {profile.avatarSource.startsWith('data:') && (
                <button
                  type="button"
                  onClick={downloadPngPhoto}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-slate-600 hover:text-white"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download Cropped PNG
                </button>
              )}
            </div>
          </div>

          {/* Controls */}
          <div className="space-y-5 md:col-span-7">
            {/* Upload Photo */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Upload Your Photo
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileSelect}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-dashed border-blue-500/50 bg-blue-500/5 px-4 py-3.5 text-sm font-semibold text-blue-300 transition hover:border-blue-400 hover:bg-blue-500/10"
              >
                <Upload className="h-4 w-4" />
                {uploadedFileName ? `Uploaded: ${uploadedFileName}` : 'Choose Photo (PNG, JPG, WebP)'}
              </button>
              {uploadError && (
                <p className="mt-1.5 text-xs text-rose-400">{uploadError}</p>
              )}
              <p className="mt-1.5 text-[11px] text-slate-500">
                Automatically square-cropped and saved in your browser. Download{' '}
                <code className="text-slate-300">avatar.svg</code> to commit directly to your GitHub repo.
              </p>
            </div>

            {/* Repo Presets */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Repository Photos
              </p>
              <div className="grid grid-cols-3 gap-2.5">
                {AVATAR_PRESETS.map((preset) => {
                  const selected = profile.avatarSource === preset.src;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() =>
                        onUpdate({
                          avatarSource: preset.src,
                          readmeImageRef: preset.readmePath,
                        })
                      }
                      className={`group relative flex flex-col items-center rounded-xl border p-2 text-center transition ${
                        selected
                          ? 'border-blue-500 bg-blue-500/10'
                          : 'border-slate-800 bg-slate-900/70 hover:border-slate-700'
                      }`}
                    >
                      <img
                        src={preset.src}
                        alt={preset.label}
                        referrerPolicy="no-referrer"
                        className="h-14 w-14 rounded-lg object-cover"
                      />
                      <span className="mt-1.5 line-clamp-1 text-[11px] font-medium text-slate-200">
                        {preset.label}
                      </span>
                      {selected && (
                        <Check className="absolute right-1.5 top-1.5 h-3.5 w-3.5 text-blue-400" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom URL */}
            <div>
              <label
                htmlFor="custom-avatar-url"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400"
              >
                Or Paste Image URL
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Link2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    id="custom-avatar-url"
                    type="url"
                    value={customUrl}
                    onChange={(e) => setCustomUrl(e.target.value)}
                    placeholder="https://avatars.githubusercontent.com/u/..."
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 py-2 pl-9 pr-3 text-xs text-slate-200 placeholder:text-slate-600 focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={applyCustomUrl}
                  className="shrink-0 whitespace-nowrap rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-blue-500"
                >
                  Apply URL
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-800 px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-blue-600 px-5 py-2 text-xs font-semibold text-white transition hover:bg-blue-500"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
