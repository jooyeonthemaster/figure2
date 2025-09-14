import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FiguresAI - 당신의 공간을 위한 피규어 디퓨저",
  description: "공간에서의 향기를 간직할, AI가 만드는 특별한 피규어. 이미지를 업로드하고 원하는 스타일을 선택하면 AI가 당신만의 피규어 디퓨저를 만들어드립니다.",
  keywords: ["AI", "피규어", "디퓨저", "향기", "공간", "인테리어", "네도로이드", "이미지 생성"],
  authors: [{ name: "FiguresAI Team" }],
  openGraph: {
    title: "FiguresAI - 당신의 공간을 위한 피규어 디퓨저",
    description: "공간에서의 향기를 간직할, AI가 만드는 특별한 피규어",
    url: "https://figuresai.com",
    siteName: "FiguresAI",
    locale: "ko_KR",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
  viewport: {
    width: "device-width",
    initialScale: 1,
    maximumScale: 1,
  },
  themeColor: "#ff2d95",
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="dark">
      <head>
        <meta name="google" content="notranslate" />
        <meta httpEquiv="Content-Security-Policy" content="frame-src 'self' https://accounts.google.com;" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
