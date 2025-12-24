"use client";

import { useEffect } from "react";
import { getCachedImageBlob } from "@/app/utils/imageCache";
import { NOEL_CONFIG } from "@/app/config";

export default function NoelResourcesPreloader() {
  useEffect(() => {
    // Run in background (low priority)
    const preloadImages = async () => {
      // Loop 1 to 52
      for (let i = 1; i <= NOEL_CONFIG.IMAGE_COUNT; i++) {
        const url = `/images/${i}.jpg`;
        // Intentionally fire and forget, or sequential to be nice to network?
        // Sequential is better for background task to avoid clogging initial bandwidth
        try {
            await getCachedImageBlob(url);
        } catch (e) {
            console.warn(`[Preloader] Failed to cache ${url}`, e);
        }
        
        // Small delay to yield main thread if needed (though fetch is async)
        // Just let the await loop handle it naturally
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
