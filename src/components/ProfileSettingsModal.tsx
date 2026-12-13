import React, { useEffect, useState } from 'react';
import { Upload, X } from 'lucide-react';
import { useFleet } from '../context/FleetContext';
import { ImageWithFallback } from './ImageWithFallback';

interface ProfileSettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export const ProfileSettingsModal: React.FC<ProfileSettingsModalProps> = ({ open, onClose }) => {
  const { currentUser, updateCurrentProfile } = useFleet();
  const [name, setName] = useState(currentUser.name);
  const [roleTitle, setRoleTitle] = useState(currentUser.roleTitle);
  const [email, setEmail] = useState(currentUser.email);
  const [phone, setPhone] = useState(currentUser.phone);
  const [password, setPassword] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(currentUser.avatarUrl);

  useEffect(() => {
    if (open) {
      setName(currentUser.name);
      setRoleTitle(currentUser.roleTitle);
      setEmail(currentUser.email);
      setPhone(currentUser.phone);
      setPassword('');
      setAvatarUrl(currentUser.avatarUrl);
    }
  }, [open, currentUser]);

  if (!open) return null;

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateCurrentProfile({
      name,
      roleTitle,
      email,
      phone,
      avatarUrl,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-scrim/70 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-settings-title"
        onClick={(e) => e.stopPropagation()}
        className="modal-enter w-full max-w-md bg-surface text-on-surface border border-border rounded-md shadow-xl p-gutter-xl"
      >
        <header className="flex items-start justify-between gap-gutter-md pb-gutter-md mb-gutter-md border-b border-border">
          <div>
            <h2 id="profile-settings-title" className="font-headline text-headline-md text-dark-navy">
              Profile Settings
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant mt-gutter-xs">
              Update your personal details and account password.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile settings"
            className="inline-flex items-center justify-center w-8 h-8 rounded text-on-surface-variant hover:bg-surface-subtle hover:text-on-surface transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="space-y-gutter-md">
          <div className="flex items-center gap-gutter-md p-gutter-md rounded bg-background border border-border">
            <ImageWithFallback
              src={avatarUrl}
              alt={name}
              fallbackText={currentUser.initials}
              className="w-12 h-12 rounded-full object-cover border border-border-strong flex-shrink-0"
              fallbackClassName="w-12 h-12 rounded-full text-title-sm border border-border-strong flex-shrink-0"
            />
            <div className="flex-1 min-w-0">
              <p className="font-title text-title-sm text-dark-navy truncate">{name}</p>
              <div className="flex items-center gap-gutter-sm mt-1">
                <label className="inline-flex items-center gap-1 text-label-md text-primary hover:underline cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Change Photo</span>
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="sr-only" />
                </label>
                {avatarUrl && (
                  <button
                    type="button"
                    onClick={() => setAvatarUrl(undefined)}
                    className="text-label-md text-danger hover:underline"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div>
              <label
                htmlFor="profile-name-input"
                className="block font-label text-label-md text-on-surface-variant mb-gutter-xs"
              >
                Full Name
              </label>
              <input
                id="profile-name-input"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm text-on-surface focus:border-primary focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="profile-role-input"
                className="block font-label text-label-md text-on-surface-variant mb-gutter-xs"
              >
                Position
              </label>
              <input
                id="profile-role-input"
                type="text"
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                required
                className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm text-on-surface focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="profile-email-input"
              className="block font-label text-label-md text-on-surface-variant mb-gutter-xs"
            >
              Email Address
            </label>
            <input
              id="profile-email-input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm text-on-surface focus:border-primary focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="profile-phone-input"
              className="block font-label text-label-md text-on-surface-variant mb-gutter-xs"
            >
              Contact Number
            </label>
            <input
              id="profile-phone-input"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm text-on-surface focus:border-primary focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="profile-password-input"
              className="block font-label text-label-md text-on-surface-variant mb-gutter-xs"
            >
              New Password (optional)
            </label>
            <input
              id="profile-password-input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Leave blank to keep current password"
              className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
            />
          </div>

          <footer className="flex items-center justify-end gap-gutter-md pt-gutter-md border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="px-gutter-lg py-gutter-sm rounded bg-surface text-on-surface border border-border-strong hover:bg-surface-subtle font-label text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary hover:bg-dark-navy font-label text-label-lg"
            >
              Save Profile
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
};
