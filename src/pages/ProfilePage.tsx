import { sendPasswordResetEmail, deleteUser } from 'firebase/auth';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Crown,
  KeyRound,
  Mail,
  ShieldAlert,
  Trash2,
  Upload,
  User as UserIcon,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useAura } from '../context/AuraContext';
import { auth, mapFirebaseAuthError } from '../lib/firebase';
import {
  deleteUserFirestoreData,
  updateFirestoreUserProfile,
  uploadProfilePicture,
} from '../services/firestoreService';

function formatFirestoreDate(val: unknown): string {
  if (!val) return '—';
  if (typeof val === 'string') {
    const d = new Date(val);
    return isNaN(d.getTime()) ? '—' : d.toLocaleDateString();
  }
  if (typeof (val as { toDate?: () => Date }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate().toLocaleDateString();
  }
  return '—';
}

export function ProfilePage() {
  const {
    firebaseUser,
    firestoreProfile,
    user,
    models,
    usage,
    navigate,
    openSettings,
    apiFetch,
    refreshAll,
    logout,
    toast,
  } = useAura();

  const [displayName, setDisplayName] = useState('');
  const [photoURL, setPhotoURL] = useState('');
  const [preferredModel, setPreferredModel] = useState('auto');
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('light');
  const [language, setLanguage] = useState<'en' | 'hi' | 'bn' | 'ne'>('en');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setDisplayName(firestoreProfile?.displayName || user?.name || '');
    setPhotoURL(firestoreProfile?.photoURL || user?.avatar_url || '');
    setPreferredModel(firestoreProfile?.preferredModel || 'auto');
    setTheme(firestoreProfile?.theme || 'light');
    setLanguage(firestoreProfile?.language || 'en');
  }, [firestoreProfile, user]);

  const handleUploadAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !firebaseUser) return;
    setUploading(true);
    try {
      const url = await uploadProfilePicture(firebaseUser.uid, file);
      setPhotoURL(url);
      await updateFirestoreUserProfile(firebaseUser.uid, { photoURL: url });
      await apiFetch('/api/profile', {
        method: 'PATCH',
        body: JSON.stringify({ avatar_url: url }),
      }).catch(() => {});
      toast('Profile picture updated', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to upload avatar', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    const cleanName = displayName.trim();
    if (!cleanName) {
      toast('Display name cannot be empty', 'error');
      return;
    }
    setSaving(true);
    try {
      await updateFirestoreUserProfile(firebaseUser.uid, {
        displayName: cleanName,
        photoURL,
        preferredModel,
        theme,
        language,
      });
      await apiFetch('/api/profile', {
        method: 'PATCH',
        body: JSON.stringify({ name: cleanName, avatar_url: photoURL }),
      }).catch(() => {});
      await refreshAll();
      toast('Profile saved to Cloud Firestore', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to save profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!firebaseUser?.email) return;
    try {
      await sendPasswordResetEmail(auth, firebaseUser.email);
      toast(`Password reset link sent to ${firebaseUser.email}`, 'success');
    } catch (err) {
      toast(mapFirebaseAuthError(err), 'error');
    }
  };

  const handleDeleteAccount = async () => {
    if (!firebaseUser) return;
    setDeleting(true);
    try {
      await deleteUserFirestoreData(firebaseUser.uid);
      await apiFetch('/api/account', { method: 'DELETE' }).catch(() => {});
      await deleteUser(firebaseUser);
      toast('Account permanently deleted', 'success');
      navigate('landing');
    } catch (err) {
      const code = (err as { code?: string }).code || '';
      if (code === 'auth/requires-recent-login') {
        toast('For security, please log out and sign in again before deleting your account.', 'error');
      } else {
        toast(mapFirebaseAuthError(err), 'error');
      }
    } finally {
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  const enabledModels = models.filter((m) => m.api_type === 'chat' && m.enabled);
  const initial = (displayName || user?.email || 'A').charAt(0).toUpperCase();

  return (
    <div className="h-full overflow-y-auto px-4 sm:px-8 py-7 bg-white dark:bg-[#0F1115]">
      <div className="max-w-[780px] mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <button
              type="button"
              onClick={() => navigate('newchat')}
              className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#666] dark:text-[#9CA3AF] hover:text-[#171717] dark:hover:text-white mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Chat
            </button>
            <h1 className="text-[24px] font-semibold tracking-tight text-[#171717] dark:text-white flex items-center gap-2">
              <UserIcon className="w-5 h-5" /> Personal Profile
            </h1>
            <p className="text-[13px] text-[#777] dark:text-[#9CA3AF] mt-0.5">
              Manage your AURA AI identity, workspace preferences, and account security.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openSettings('general')}
            className="px-3.5 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] text-[13px] font-medium hover:bg-[#F7F7F8] dark:hover:bg-[#171A21]"
          >
            Open Full Settings
          </button>
        </div>

        {/* Account Header Card */}
        <div className="rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#14171D] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {photoURL ? (
              <img src={photoURL} alt={displayName} className="w-16 h-16 rounded-full object-cover border border-[#EAEAEA] dark:border-[#262A34]" />
            ) : (
              <div className="w-16 h-16 rounded-full bg-[#6D28D9] text-white text-[22px] font-semibold flex items-center justify-center">
                {initial}
              </div>
            )}
            <div>
              <div className="text-[17px] font-semibold text-[#171717] dark:text-white">
                {displayName || 'AURA User'}
              </div>
              <div className="text-[13px] text-[#666] dark:text-[#9CA3AF] flex items-center gap-2 mt-0.5">
                <span>{firebaseUser?.email || user?.email}</span>
                {firebaseUser?.emailVerified ? (
                  <span className="inline-flex items-center gap-1 text-[11.5px] text-[#16A36A] font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => navigate('verify-email')}
                    className="inline-flex items-center gap-1 text-[11.5px] text-[#D97706] font-medium hover:underline"
                  >
                    <Mail className="w-3.5 h-3.5" /> Verify Email
                  </button>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[11.5px] text-[#777] dark:text-[#9CA3AF]">
                <span className="inline-flex items-center gap-1 capitalize">
                  <Crown className="w-3 h-3" /> {usage?.planName || firestoreProfile?.subscriptionPlan || 'Free'} Plan
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3 h-3" /> Joined {formatFirestoreDate(firestoreProfile?.createdAt)}
                </span>
                <span>Last login {formatFirestoreDate(firestoreProfile?.lastLoginAt)}</span>
              </div>
            </div>
          </div>

          <label className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-white dark:bg-[#171A21] text-[12.5px] font-medium cursor-pointer hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]">
            <Upload className="w-3.5 h-3.5" />
            <span>{uploading ? 'Uploading...' : 'Change Photo'}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleUploadAvatar}
              disabled={uploading}
              className="hidden"
            />
          </label>
        </div>

        {/* Profile Edit Form */}
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] bg-white dark:bg-[#171A21] p-6 space-y-4"
        >
          <h2 className="text-[16px] font-semibold text-[#171717] dark:text-white">Account Preferences</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12.5px] font-medium mb-1">Display Name</label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#0F1115] text-[13.5px]"
              />
            </div>

            <div>
              <label className="block text-[12.5px] font-medium mb-1">Preferred Chat Model</label>
              <select
                value={preferredModel}
                onChange={(e) => setPreferredModel(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#0F1115] text-[13.5px]"
              >
                <option value="auto">Auto Mode (Smart Free Routing)</option>
                {enabledModels.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.display_name} ({m.provider})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[12.5px] font-medium mb-1">Theme</label>
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value as 'light' | 'dark' | 'system')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#0F1115] text-[13.5px]"
              >
                <option value="light">Light</option>
                <option value="dark">Dark</option>
                <option value="system">System</option>
              </select>
            </div>

            <div>
              <label className="block text-[12.5px] font-medium mb-1">Language</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as 'en' | 'hi' | 'bn' | 'ne')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#0F1115] text-[13.5px]"
              >
                <option value="en">English</option>
                <option value="hi">Hindi (हिन्दी)</option>
                <option value="bn">Bengali (বাংলা)</option>
                <option value="ne">Nepali (नेपाली)</option>
              </select>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[13.5px] font-semibold hover:opacity-90 disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Profile Changes'}
            </button>
          </div>
        </form>

        {/* Security & Danger Zone */}
        <div className="rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] bg-white dark:bg-[#171A21] p-6 space-y-4">
          <h2 className="text-[16px] font-semibold text-[#171717] dark:text-white flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-[#777]" /> Account Actions
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handlePasswordReset}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] text-[13px] font-medium hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]"
            >
              <KeyRound className="w-4 h-4" /> Send Password Reset Email
            </button>
            <button
              type="button"
              onClick={() => logout()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] text-[13px] font-medium hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]"
            >
              Logout
            </button>
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#DE5264]/40 text-[#DE5264] text-[13px] font-medium hover:bg-[#FFF1F2] dark:hover:bg-[#2A1519]"
              >
                <Trash2 className="w-4 h-4" /> Delete Account
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleDeleteAccount}
                  className="px-4 py-2 rounded-xl bg-[#DE5264] text-white text-[13px] font-semibold disabled:opacity-50"
                >
                  {deleting ? 'Deleting...' : 'Confirm Permanent Deletion'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="px-3 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] text-[13px]"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
