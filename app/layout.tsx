import type { Metadata } from "next";
import { Instrument_Sans } from "next/font/google";
import "./globals.css";
import SessionManager from "@/components/SessionManager";
import NumberInputWheelGuard from "@/components/NumberInputWheelGuard";

const instrumentSans = Instrument_Sans({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  weight: ['400', '500', '600', '700'],
});


export const metadata: Metadata = {
  title: {
    default: "GSC UGM 2026 | Gadjah Mada Swimming Competition",
    template: "%s | GSC UGM 2026",
  },
  description: "Gadjah Mada Swimming Competition (GSC) adalah kompetisi renang bergengsi tingkat nasional untuk SMA dan Perguruan Tinggi yang diselenggarakan oleh Universitas Gadjah Mada.",
  keywords: ["GSC UGM", "Gadjah Mada Swimming Competition", "Lomba Renang", "Kompetisi Renang Mahasiswa", "Lomba Renang SMA", "UGM", "Renang Nasional"],
  authors: [{ name: "Universitas Gadjah Mada" }],
  creator: "Universitas Gadjah Mada",
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "https://gscugm.com",
    title: "GSC UGM 2026 | Gadjah Mada Swimming Competition",
    description: "Gadjah Mada Swimming Competition (GSC) adalah kompetisi renang bergengsi tingkat nasional untuk SMA dan Perguruan Tinggi.",
    siteName: "GSC UGM",
  },
  twitter: {
    card: "summary_large_image",
    title: "GSC UGM 2026 | Gadjah Mada Swimming Competition",
    description: "Kompetisi renang bergengsi tingkat nasional untuk SMA dan Perguruan Tinggi yang diselenggarakan oleh Universitas Gadjah Mada.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: "p6BRdPEMziLT7OY7QmEIiNrP6oWEkrYpl9XZpj-b-hY",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${instrumentSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <SessionManager />
        <NumberInputWheelGuard />
        {children}
      </body>
    </html>
  );
}
