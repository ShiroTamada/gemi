import type { Metadata } from "next";

export const SEO_CONFIG: Metadata = {
  title: {
    template: "%s | My Love",
    default: "My Love",
  },
  description: "A magical interactive 3D experience for My Love.",
  keywords: ["3D", "Interactive", "Love", "Three.js", "React", "Next.js"],
  authors: [{ name: "Tai Tien" }], // Assuming User's name or generic
  openGraph: {
    title: "My Love - Interactive 3D",
    description: "Explore the magical world created just for you.",
    url: "https://my-gemi.vercel.app", // Placeholder or env var
    siteName: "My Love",
    images: [
      {
        url: "/og-image.jpg", // Placeholder
        width: 1200,
        height: 630,
        alt: "My Love 3D Experience",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "My Love - Interactive 3D",
    description: "Explore the magical world created just for you.",
    images: ["/og-image.jpg"], // Placeholder
  },
  icons: {
    icon: "/favicon.ico",
  },
};
