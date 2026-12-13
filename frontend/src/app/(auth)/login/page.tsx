"use client";

import type React from "react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, TrendingUp, Activity } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { getToken } from "@/utils/storage.util";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

const BACKGROUND_IMAGE_URL =
	"https://wallpaperbat.com/img/1448852-important-chart-patterns-stop-loss-more-details.jpg";

export default function LoginPage() {
	const router = useRouter();
	const { login, isLoading, error } = useAuth();

	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [showPassword, setShowPassword] = useState(false);

	useEffect(() => {
		if (getToken()) {
			router.replace("/");
		}
	}, [router]);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		await login({ email, password });
	};

	return (
		<div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-bg-base px-4 py-12 text-text-primary">
			{/* BACKGROUND IMAGE: Full frame di mobile, proporsional di desktop */}
			<div
				className="pointer-events-none absolute inset-0 bg-bg-base bg-cover bg-center bg-no-repeat opacity-75 lg:[background-size:min(100%,1150px)_auto]"
				style={{
					backgroundImage: `url('${BACKGROUND_IMAGE_URL}')`,
				}}
			/>

			{/* Overlay Gelap & Vignette Halus */}
			<div className="absolute inset-0 bg-bg-base/45 backdrop-blur-[1px]" />
			<div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_25%,var(--theme-bg-base)_85%)]" />

			{/* Glow Aksen Terminal Bernapas Halus */}
			<div className="animate-terminal-aura pointer-events-none absolute h-80 w-80 rounded-full bg-accent/25 blur-3xl" />

			{/* KARTU FORM LOGIN GLASSMORPHISM */}
			<div
				className={`animate-terminal-reveal relative z-10 w-full max-w-md rounded-3xl border border-accent/35 bg-bg-surface/65 p-6 shadow-[0_8px_40px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:p-10 ${
					error ? "animate-terminal-shake" : ""
				}`}
			>
				{/* Highlight Garis Kaca Tipis di Sisi Atas */}
				<div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-accent/70 to-transparent" />

				{/* Header Brand */}
				<div
					className="animate-terminal-reveal mb-7 flex items-center justify-between"
					style={{ animationDelay: "120ms" }}
				>
					<div className="flex items-center gap-2.5">
						<TrendingUp className="h-6 w-6 text-accent" />
						<div>
							<span className="text-lg font-bold tracking-tight text-text-primary">
								AngonDuit
							</span>
							<span className="ml-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-accent">
								TERMINAL
							</span>
						</div>
					</div>

					<div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-wider text-accent">
						<Activity className="h-3.5 w-3.5 text-accent" />
						<span>LIVE</span>
					</div>
				</div>

				{/* Judul Form */}
				<div
					className="animate-terminal-reveal mb-6 border-b border-accent/20 pb-5"
					style={{ animationDelay: "240ms" }}
				>
					<p className="font-mono text-xs font-semibold uppercase tracking-widest text-accent">
						AUTHENTICATION
					</p>
					<h1 className="mt-1 text-2xl font-bold tracking-tight text-text-primary">
						Akses Terminal
					</h1>
					<p className="mt-1 text-sm text-text-secondary">
						Masukkan kredensial akun untuk membuka portofolio Anda.
					</p>
				</div>

				{error && (
					<div className="animate-terminal-shake mb-5 rounded-xl border border-loss/40 bg-loss-soft px-4 py-3 text-xs font-medium text-loss backdrop-blur-md">
						{error}
					</div>
				)}

				{/* Form Input */}
				<form onSubmit={handleSubmit} className="space-y-5">
					<div
						className="animate-terminal-reveal"
						style={{ animationDelay: "360ms" }}
					>
						<Input
							id="email"
							type="email"
							label="Email"
							placeholder="nama@email.com"
							value={email}
							onChange={(e) => setEmail(e.target.value)}
							required
							autoComplete="email"
							className="bg-bg-base/60 backdrop-blur-md"
						/>
					</div>

					<div
						className="animate-terminal-reveal"
						style={{ animationDelay: "480ms" }}
					>
						<Input
							id="password"
							type={showPassword ? "text" : "password"}
							label="Kata Sandi"
							placeholder="••••••••"
							value={password}
							onChange={(e) => setPassword(e.target.value)}
							required
							autoComplete="current-password"
							className="bg-bg-base/60 backdrop-blur-md"
							rightElement={
								<button
									type="button"
									onClick={() => setShowPassword((prev) => !prev)}
									className="text-accent/75 transition hover:text-accent focus:outline-none"
									aria-label="Tampilkan atau sembunyikan kata sandi"
								>
									{showPassword ? (
										<EyeOff className="h-4 w-4" />
									) : (
										<Eye className="h-4 w-4" />
									)}
								</button>
							}
						/>
					</div>

					<div
						className="animate-terminal-reveal pt-1"
						style={{ animationDelay: "600ms" }}
					>
						<Button
							type="submit"
							fullWidth
							isLoading={isLoading}
							className="btn-terminal-sweep"
						>
							Masuk ke Portofolio
						</Button>
					</div>
				</form>
			</div>
		</div>
	);
}
