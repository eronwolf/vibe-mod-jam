
export interface Asset {
  name: string; // A unique key to reference the asset, e.g., 'heroImage'
  url: string;  // The full URL (S3) or a local path (/assets/icon.png)
  type: 'image' | 'video' | 'audio' | 'json' | 'font'; // The asset type for proper handling
}

export class AssetLoader {
  // A Map to store the processed, ready-to-use assets (e.g., HTMLImageElement).
  private loadedAssets = new Map<string, any>();
  private readonly cacheName: string;

  /**
   * @param cacheName A unique name for your application's asset cache.
   */
  constructor(cacheName: string = 'asset-cache') {
    this.cacheName = cacheName;
  }

  /**
   * Kicks off the pre-loading process for all assets in the map.
   * It follows an "online-first" strategy.
   * @param assets The array of assets to load.
   * @returns A promise that resolves with the map of loaded assets when complete.
   */
  public async preload(assets: Asset[]): Promise<Map<string, any>> {
    // Create a promise for each asset loading operation.
    const assetPromises = assets.map(asset => this.loadAsset(asset));

    // Promise.allSettled waits for all promises to either resolve or reject.
    // This ensures we try to load everything, even if some assets fail.
    const results = await Promise.allSettled(assetPromises);
    
    results.forEach((result, index) => {
        if (result.status === 'rejected') {
            console.error(`Failed to load asset: ${assets[index].name}. Reason:`, result.reason);
        }
    });

    console.log('✅ Asset pre-loading finished.');
    return this.loadedAssets;
  }

  /**
   * Retrieves a previously loaded asset by its unique name.
   * @param name The name of the asset from the asset map.
   * @returns The processed asset (e.g., HTMLImageElement) or undefined if not found.
   */
  public getAsset<T>(name: string): T | undefined {
    return this.loadedAssets.get(name) as T;
  }

  /**
   * Loads a single asset using an "online-first, cache-fallback" strategy.
   * 1. Tries to fetch the asset from the network to get the latest version.
   * - The browser automatically uses ETag headers for efficient re-validation.
   * 2. If the network fetch is successful, it updates the cache.
   * 3. If the network fetch fails (e.g., offline), it attempts to load from the cache.
   * 4. If both fail, the asset is considered unloadable.
   */
  private async loadAsset(asset: Asset): Promise<void> {
    if (this.loadedAssets.has(asset.name)) {
        console.log(`Asset "${asset.name}" is already in memory.`);
        return;
    }

    const cache = await caches.open(this.cacheName);

    try {
      const networkResponse = await fetch(asset.url);

      if (!networkResponse.ok) {
        throw new Error(`Network request failed for ${asset.url} with status ${networkResponse.status}`);
      }
      
      // If fetch is successful, update the cache with the fresh response.
      await cache.put(asset.url, networkResponse.clone());
      await this.processResponse(networkResponse, asset);

    } catch (error) {
      console.warn(`Network failed for "${asset.name}". Attempting to load from cache.`);
      
      const cachedResponse = await cache.match(asset.url);
      if (cachedResponse) {
        await this.processResponse(cachedResponse, asset);
      } else {
        throw new Error(`Asset "${asset.name}" failed to load from network and was not found in cache.`);
      }
    }
  }
  
  /**
   * Converts the raw Response object into a usable format based on asset type.
   */
  private async processResponse(response: Response, asset: Asset): Promise<void> {
    let processedAsset: any;

    try {
        switch (asset.type) {
          case 'image':
            const imageBlob = await response.blob();
            processedAsset = await this.createImageFromBlob(imageBlob);
            break;
          case 'json':
            processedAsset = await response.json();
            break;
          case 'audio':
          case 'video':
            const mediaBlob = await response.blob();
            // Create a temporary local URL for the media element's src attribute.
            processedAsset = URL.createObjectURL(mediaBlob);
            break;
          case 'font':
            // Font processing might involve using the FontFace API
            const fontBlob = await response.blob();
            processedAsset = URL.createObjectURL(fontBlob); // Or process further
            break;
          default:
            processedAsset = await response.blob(); // Default to a blob
            break;
        }
        this.loadedAssets.set(asset.name, processedAsset);
    } catch (error) {
        console.error(`Error processing asset "${asset.name}":`, error);
        throw error; // Re-throw to be caught by the preload handler
    }
  }

  /**
   * Creates an HTMLImageElement from a Blob and waits for it to fully decode.
   */
  private createImageFromBlob(blob: Blob): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const objectUrl = URL.createObjectURL(blob);
      img.onload = () => {
        URL.revokeObjectURL(objectUrl); // Clean up the object URL after loading.
        resolve(img);
      };
      img.onerror = (err) => {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      };
      img.src = objectUrl;
    });
  }
}