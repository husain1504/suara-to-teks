import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// --- PERBAIKAN METADATA UNTUK SEO & ADSENSE ---
export const metadata: Metadata = {
  title: "SuaraKeTeks AI - Ubah Video YouTube & Rekaman Jadi Teks Otomatis",
  description: "Aplikasi transkripsi AI tercepat untuk mengubah video YouTube, podcast, dan file audio (MP3/WAV) menjadi teks dan ringkasan otomatis secara gratis.",
  keywords: [
    "transkrip youtube", 
    "ubah suara ke teks", 
    "transkripsi otomatis", 
    "audio to text indonesia", 
    "ringkasan ai", 
    "convert video to text"
  ],
  authors: [{ name: "SuaraKeTeks Team" }],
  viewport: "width=device-width, initial-scale=1",
  robots: "index, follow", // Memberitahu Google untuk mengindeks halaman ini
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id"> {/* Ubah ke id agar Google tahu ini konten Bahasa Indonesia */}
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-slate-50`}
      >
        {children}
      </body>
    </html>
  );
}