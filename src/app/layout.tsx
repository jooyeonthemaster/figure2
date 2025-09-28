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
  title: "FiguresAI - AI 네도로이드 피규어 생성기",
  description: "AI로 만드는 나만의 네도로이드 스타일 피규어. 이미지를 업로드하고 원하는 스타일을 선택하면 AI가 멋진 피규어를 만들어드립니다.",
  keywords: ["AI", "피규어", "네도로이드", "이미지 생성", "캐릭터", "Nendoroid"],
  authors: [{ name: "FiguresAI Team" }],
  openGraph: {
    title: "FiguresAI - AI 네도로이드 피규어 생성기",
    description: "AI로 만드는 나만의 네도로이드 스타일 피규어",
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
        {/* Firebase Auth(Google) 팝업/iframe 허용: accounts.google.com + firebaseapp/web.app */}
        <meta
          httpEquiv="Content-Security-Policy"
          content="frame-src 'self' https://accounts.google.com https://*.firebaseapp.com https://*.web.app https://*.google.com https://*.gstatic.com;"
        />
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
