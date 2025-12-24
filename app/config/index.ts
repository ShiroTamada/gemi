import type { Metadata } from "next";

export const DEFAULT_TEXT_CONTENT = {
  line1: "Thu Thu",
  line2: "I Love You",
  thumbsDown: "Kệ em",
} as const;

export const env = {
  MEDIAPIPE_HANDS_URL: process.env.NEXT_PUBLIC_MEDIAPIPE_HANDS_URL || "https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240",
  THREE_FONT_URL: process.env.NEXT_PUBLIC_THREE_FONT_URL || "https://cdn.jsdelivr.net/npm/three/examples/fonts/helvetiker_regular.typeface.json",
};

export const MODES = {
  HEART: "HEART",
  EARTH: "EARTH",
  TEXT: "TEXT",
  NOEL: "NOEL",
} as const;

export const MENU_ITEMS = [
  { id: MODES.HEART, label: "HEART" },
  { id: MODES.EARTH, label: "EARTH" },
  { id: MODES.TEXT, label: "TEXT" },
  { id: MODES.NOEL, label: "NOEL" },
] as const;

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://thuthu.vercel.app";

export const SEO_CONFIG: Metadata = {
  metadataBase: new URL(BASE_URL),

  title: {
    template: "%s | My Love",
    default: "My Love - Thế Giới 3D Kỳ Diệu", 
  },
  description: "Một thế giới 3D tương tác huyền ảo được tạo ra bằng cả trái tim, dành riêng cho em. ❤️", 
  keywords: ["3D", "Interactive", "Love", "Kỷ niệm", "Tình yêu"],
  
  authors: [{ name: "Tài Tiến", url: BASE_URL }], 
  creator: "Tài Tiến",
  publisher: "Tài Tiến",

  robots: {
    index: true,  
    follow: true, 
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  openGraph: {
    title: "My Love - Thế Giới 3D Tương Tác",
    description: "Khám phá món quà bất ngờ anh dành tặng em. ❤️", 
    url: BASE_URL,
    siteName: "My Love 3D",
    images: [
      {
        url: "/letter.png", 
        width: 1200,
        height: 630,
        alt: "Hình ảnh xem trước của thế giới 3D",
        type: "image/png",
      },
    ],
    locale: "vi_VN", 
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "My Love - Thế Giới 3D Tương Tác",
    description: "Khám phá món quà bất ngờ anh dành tặng em.",
    images: ["/letter.png"],
  },

  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/letter.png", type: "image/png", sizes: "32x32" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180" },
    ],
  },
  
  alternates: {
    canonical: "/",
  },
  
  manifest: "/manifest.json",
};

export const NOEL_CONFIG = {
  colors: {
    bg: "#000000",
    champagneGold: 0xffd966,
    deepGreen: 0x03180a,
    accentRed: 0x990000,
  },
  particles: {
    count: 1500,
    dustCount: 2500,
    treeHeight: 24,
    treeRadius: 8,
  },
  // IMAGE_COUNT removed in favor of dynamic loading
};

export const API_ROUTES = {
  SONGS: "/api/songs",
  IMAGES: "/api/images",
} as const;
