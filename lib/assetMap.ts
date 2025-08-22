import { Asset } from "@/lib/AssetLoader";

export const appAssets: Asset[] = [
  {
    name: 'playerSprite',
    url: 'https://res.cloudinary.com/dmi7lzzyz/image/upload/v1755040920/u9534614798_A_well-lit_interior_of_a_traditional_outdoor_spor_4e425f8b-5ea7-45fd-ae4d-d2186b8fc292_3_olr6cd.png',
    type: 'image',
  },
  {
    name: 'levelMusic',
    // Note: Audio/Video files can be large. Ensure your S3 bucket is configured for efficient delivery.
    url: 'https://res.cloudinary.com/dmi7lzzyz/video/upload/v1755273299/file_example_MP3_700KB_albpv5.mp3', // Placeholder URL
    type: 'audio',
  },
  {
    name: 'introVideo',
    url: '/video.mp4', // Example of a local asset (will not work in this environment)
    type: 'video',
  }
];
