"use client";

import type React from "react";
import { useState } from "react";
import { Eye, EyeOff, KeyRound, Save, ShieldCheck, User } from "lucide-react";
import type {
	PasswordFormValues,
	ProfileFormValues,
} from "@/types/settings.type";

interface ProfileSettingsCardProps {
	values: ProfileFormValues;
	onChange: React.Dispatch<React.SetStateAction<ProfileFormValues>>;
	onSubmit: (e: React.FormEvent) => Promise<void> | void;
	isSaving: boolean;
	passwordValues: PasswordFormValues;
	onPasswordChange: React.Dispatch<React.SetStateAction<PasswordFormValues>>;
	onPasswordSubmit: (e: React.FormEvent) => Promise<void> | void;
	isSavingPassword: boolean;
}

const INPUT_CLS =
	"w-full rounded-xl border border-border-strong bg-bg-elevated px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none disabled:cursor-not-allowed disabled:opacity-60";

export function ProfileSettingsCard({
	values,
	onChange,
	onSubmit,
	isSaving,
	passwordValues,
	onPasswordChange,
	onPasswordSubmit,
	isSavingPassword,
}: ProfileSettingsCardProps) {
	const [showCurrent, setShowCurrent] = useState(false);
	const [showNew, setShowNew] = useState(false);
	const [showConfirm, setShowConfirm] = useState(false);

	const isProfileValid = values.fullName.trim().length >= 2;
	const isPasswordValid =
		passwordValues.currentPassword.length > 0 &&
		passwordValues.newPassword.length >= 8 &&
		passwordValues.newPassword === passwordValues.confirmPassword &&
		passwordValues.currentPassword !== passwordValues.newPassword;

	return (
		<div className="rounded-2xl border border-border-subtle bg-bg-surface p-5">
			<div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
				{/* Kolom Kiri: Identitas Profil */}
				<div className="flex flex-col justify-between">
					<div>
						<div className="mb-4 flex items-center gap-2.5">
							<div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
								<User className="h-4 w-4" />
							</div>
							<div>
								<h2 className="text-sm font-semibold text-text-primary">
									Informasi Profil Akun
								</h2>
								<p className="text-xs text-text-muted">
									Perbarui nama tampilan akun. Email bersifat tetap.
								</p>
							</div>
						</div>

						<form id="profile-form" onSubmit={onSubmit} className="space-y-4">
							<div>
								<label className="mb-1 block text-xs font-medium text-text-secondary">
									Nama Lengkap
								</label>
								<input
									type="text"
									required
									minLength={2}
									value={values.fullName}
									onChange={(e) =>
										onChange((prev) => ({ ...prev, fullName: e.target.value }))
									}
									placeholder="Nama lengkap kamu"
									className={INPUT_CLS}
								/>
							</div>

							<div>
								<label className="mb-1 block text-xs font-medium text-text-secondary">
									Alamat Email
								</label>
								<input
									type="email"
									disabled
									readOnly
									value={values.email}
									className={INPUT_CLS}
								/>
								<p className="mt-1 text-[11px] text-text-muted">
									Email tidak dapat diubah demi keamanan kredensial login.
								</p>
							</div>
						</form>
					</div>

					<div className="mt-5 pt-1">
						<button
							type="submit"
							form="profile-form"
							disabled={isSaving || !isProfileValid}
							className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2.5 text-xs font-semibold text-bg-base transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
						>
							<Save className="h-3.5 w-3.5" />
							<span>{isSaving ? "Menyimpan..." : "Simpan Profil"}</span>
						</button>
					</div>
				</div>

				{/* Kolom Kanan: Ubah Password */}
				<div className="flex flex-col justify-between border-t border-border-subtle pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
					<div>
						<div className="mb-4 flex items-center gap-2.5">
							<div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
								<KeyRound className="h-4 w-4" />
							</div>
							<div>
								<h2 className="text-sm font-semibold text-text-primary">
									Ubah Password
								</h2>
								<p className="text-xs text-text-muted">
									Minimal 8 karakter untuk memperbarui password masuk.
								</p>
							</div>
						</div>

						<form
							id="password-form"
							onSubmit={onPasswordSubmit}
							className="space-y-3.5"
						>
							<div>
								<label className="mb-1 block text-xs font-medium text-text-secondary">
									Password Saat Ini
								</label>
								<div className="relative">
									<input
										type={showCurrent ? "text" : "password"}
										required
										value={passwordValues.currentPassword}
										onChange={(e) =>
											onPasswordChange((prev) => ({
												...prev,
												currentPassword: e.target.value,
											}))
										}
										placeholder="Masukkan password saat ini"
										className={`${INPUT_CLS} pr-10`}
									/>
									<button
										type="button"
										onClick={() => setShowCurrent((v) => !v)}
										className="absolute top-1/2 right-3 -translate-y-1/2 text-text-muted hover:text-text-primary"
										aria-label="Tampilkan password saat ini"
									>
										{showCurrent ? (
											<EyeOff className="h-4 w-4" />
										) : (
											<Eye className="h-4 w-4" />
										)}
									</button>
								</div>
							</div>

							<div>
								<label className="mb-1 block text-xs font-medium text-text-secondary">
									Password Baru
								</label>
								<div className="relative">
									<input
										type={showNew ? "text" : "password"}
										required
										minLength={8}
										value={passwordValues.newPassword}
										onChange={(e) =>
											onPasswordChange((prev) => ({
												...prev,
												newPassword: e.target.value,
											}))
										}
										placeholder="Minimal 8 karakter"
										className={`${INPUT_CLS} pr-10`}
									/>
									<button
										type="button"
										onClick={() => setShowNew((v) => !v)}
										className="absolute top-1/2 right-3 -translate-y-1/2 text-text-muted hover:text-text-primary"
										aria-label="Tampilkan password baru"
									>
										{showNew ? (
											<EyeOff className="h-4 w-4" />
										) : (
											<Eye className="h-4 w-4" />
										)}
									</button>
								</div>
							</div>

							<div>
								<label className="mb-1 block text-xs font-medium text-text-secondary">
									Konfirmasi Password Baru
								</label>
								<div className="relative">
									<input
										type={showConfirm ? "text" : "password"}
										required
										minLength={8}
										value={passwordValues.confirmPassword}
										onChange={(e) =>
											onPasswordChange((prev) => ({
												...prev,
												confirmPassword: e.target.value,
											}))
										}
										placeholder="Ulangi password baru"
										className={`${INPUT_CLS} pr-10`}
									/>
									<button
										type="button"
										onClick={() => setShowConfirm((v) => !v)}
										className="absolute top-1/2 right-3 -translate-y-1/2 text-text-muted hover:text-text-primary"
										aria-label="Tampilkan konfirmasi password"
									>
										{showConfirm ? (
											<EyeOff className="h-4 w-4" />
										) : (
											<Eye className="h-4 w-4" />
										)}
									</button>
								</div>
							</div>
						</form>
					</div>

					<div className="mt-5 pt-1">
						<button
							type="submit"
							form="password-form"
							disabled={isSavingPassword || !isPasswordValid}
							className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2.5 text-xs font-semibold text-bg-base transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
						>
							<ShieldCheck className="h-4 w-4" />
							<span>
								{isSavingPassword ? "Menyimpan..." : "Simpan Password Baru"}
							</span>
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}
