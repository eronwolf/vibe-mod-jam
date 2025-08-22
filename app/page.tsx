'use client' 
import { AssetLoader } from "@/lib/AssetLoader";
import { appAssets } from "@/lib/assetMap";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export default function Home() {
  // State to track if assets are loaded
  const [isLoading, setIsLoading] = useState(true);
  // useRef to hold the instance of the AssetLoader
  const assetLoaderRef = useRef<AssetLoader | null>(null);

  useEffect(() => {
    if (!assetLoaderRef.current) {
        assetLoaderRef.current = new AssetLoader('my-react-app-assets');
    }

    assetLoaderRef.current.preload(appAssets)
      .then(() => {
        // Step 1: Pre-caching is done. Now we can proceed to render the image.
        setIsLoading(false);
      })
      .catch(loadError => {
        console.error("Failed to preload assets:", loadError);
        // setError("Could not load essential assets.");
        setIsLoading(false); // Stop loading on error
      });
  }, []);

  // While assets are loading, show a loading screen
  if (isLoading) {
    return <h1>Loading assets... ⏳</h1>;
  }

  // Once loaded, render the main application
  // You can now safely get your assets
  const playerImage = appAssets.find(asset => asset.name === 'playerSprite');
  const musicUrl = assetLoaderRef.current?.getAsset<string>('levelMusic');

  return (
    <div className="font-sans grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20">
      <main className="flex flex-col gap-[32px] row-start-2 items-center sm:items-start">
        <h2>Test</h2>
        {/* Use the .src property from the pre-loaded HTMLImageElement */}
        {playerImage && <Image
          className="dark:invert"
          src={playerImage.url || ''}
          alt="Next.js logo"
          width={180}
          height={38}
          priority
        />}

        <br />

        {musicUrl && (
          <audio controls style={{ marginTop: '10px' }}>
            <source src={musicUrl} type="audio/mpeg" />
            Your browser does not support the audio element.
          </audio>
        )}
        </main>
    </div>
  );
}
