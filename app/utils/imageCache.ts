
const CACHE_NAME = 'noel-image-cache-v1';

/**
 * Retrieves an image blob from cache or fetches it from the network.
 * @param url The URL of the image to load.
 * @returns A Promise resolving to the image Blob.
 */
export const getCachedImageBlob = async (url: string): Promise<Blob> => {
  if (!('caches' in window)) {
    // Fallback if Cache API is not supported
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Failed to fetch image: ${url}`);
    return await response.blob();
  }

  const cache = await caches.open(CACHE_NAME);
  const cachedResponse = await cache.match(url);

  if (cachedResponse) {
    return await cachedResponse.blob();
  }

  const networkResponse = await fetch(url);
  if (!networkResponse.ok) throw new Error(`Failed to fetch image: ${url}`);
  
  // Clone the response because the stream is consumed by cache.put()
  cache.put(url, networkResponse.clone());
  
  return await networkResponse.blob();
};
