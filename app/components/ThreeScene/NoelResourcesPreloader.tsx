"use client";

import { useEffect } from "react";
import { getCachedImageBlob } from "@/app/utils/imageCache";
import { API_ROUTES } from "@/app/config";

export default function NoelResourcesPreloader() {
  useEffect(() => {
    // Run in background (low priority)
    const preloadImages = async () => {
      try {
           const res = await fetch(API_ROUTES.IMAGES);
           const data = await res.json();
           const images: string[] = data.images || [];

           for (const fileName of images) {
                const url = `/images/${fileName}`;
                // Intentionally fire and forget, or sequential to be nice to network?
                // Sequential is better for background task to avoid clogging initial bandwidth
                try {
                    await getCachedImageBlob(url);
                } catch (e) {
                    console.warn(`[Preloader] Failed to cache ${url}`, e);
                }
           }
      } catch (err) {
          console.warn("[Preloader] Failed to fetch image list", err);
      }
    };

    // Delay start slightly to prioritize critical app load
    const timer = setTimeout(() => {
        preloadImages();
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  return null;
}
