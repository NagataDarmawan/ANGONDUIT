'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { getToken } from '@/utils/storage.util';
import type {
  CurrencySettingsValues,
  PasswordFormValues,
  ProfileFormValues,
} from '@/types/settings.type';
import {
  getCurrencySettings,
  saveCurrencySettings,
  syncCurrencyCacheFromUser,
  unwrapUserRecord,
  updateUserPassword,
  updateUserProfile,
} from '@/services/settings.service';

function extractProfileFromUser(rawUser: unknown): ProfileFormValues {
  const u = unwrapUserRecord(rawUser);
  if (!u) return { fullName: '', email: '' };

  return {
    fullName: String(
      u.fullName ?? u.full_name ?? u.nama_lengkap ?? u.name ?? ''
    ),
    email: String(u.email ?? ''),
  };
}

export function useSettings() {
  const { user, loadProfile } = useAuth();

  useEffect(() => {
    if (getToken() && !user) {
      loadProfile();
    }
  }, [user, loadProfile]);

  const [prevUser, setPrevUser] = useState(user);
  const [profileForm, setProfileForm] = useState<ProfileFormValues>(() =>
    extractProfileFromUser(user)
  );
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const [currencyForm, setCurrencyForm] = useState<CurrencySettingsValues>(() =>
    getCurrencySettings()
  );
  const [isSavingCurrency, setIsSavingCurrency] = useState(false);

  if (prevUser !== user) {
    setPrevUser(user);
    if (user) {
      setProfileForm(extractProfileFromUser(user));
      const synced = syncCurrencyCacheFromUser(user);
      if (synced) setCurrencyForm(synced);
    }
  }

  const [passwordForm, setPasswordForm] = useState<PasswordFormValues>({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const showFeedback = (type: 'success' | 'error', message: string) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 4000);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    try {
      await updateUserProfile(profileForm);
      await loadProfile();
      showFeedback('success', 'Profil akun berhasil diperbarui.');
    } catch (err) {
      showFeedback(
        'error',
        err instanceof Error ? err.message : 'Gagal menyimpan profil.'
      );
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleSaveCurrency = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currencyForm.usdToIdrRate || currencyForm.usdToIdrRate <= 0) {
      showFeedback('error', 'Kurs USD/IDR harus lebih besar dari 0.');
      return;
    }
    setIsSavingCurrency(true);
    try {
      const updated = await saveCurrencySettings({
        baseCurrency: currencyForm.baseCurrency,
        usdToIdrRate: Number(currencyForm.usdToIdrRate),
      });
      setCurrencyForm(updated);
      await loadProfile();
      showFeedback(
        'success',
        'Pengaturan mata uang & kurs tersimpan ke database.'
      );
    } catch (err) {
      showFeedback(
        'error',
        err instanceof Error ? err.message : 'Gagal menyimpan pengaturan kurs.'
      );
    } finally {
      setIsSavingCurrency(false);
    }
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.newPassword.length < 8) {
      showFeedback('error', 'Kata sandi baru minimal 8 karakter.');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showFeedback('error', 'Konfirmasi kata sandi tidak cocok.');
      return;
    }
    setIsSavingPassword(true);
    try {
      await updateUserPassword(passwordForm);
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
      showFeedback('success', 'Kata sandi berhasil diperbarui.');
    } catch (err) {
      showFeedback(
        'error',
        err instanceof Error ? err.message : 'Gagal memperbarui kata sandi.'
      );
    } finally {
      setIsSavingPassword(false);
    }
  };

  return {
    profileForm,
    setProfileForm,
    isSavingProfile,
    handleSaveProfile,
    currencyForm,
    setCurrencyForm,
    isSavingCurrency,
    handleSaveCurrency,
    passwordForm,
    setPasswordForm,
    isSavingPassword,
    handleSavePassword,
    feedback,
  };
}