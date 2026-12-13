import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
	subsets: ["latin"],
	variable: "--font-plus-jakarta",
	display: "swap",
});

export const metadata: Metadata = {
	title: "AngonDuit Terminal",
	description: "Personal Finance & Investment Portfolio Terminal",
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="id" className={plusJakarta.variable}>
			<body className="bg-bg-base font-sans text-text-primary antialiased">
				{children}
			</body>
		</html>
	);
}
