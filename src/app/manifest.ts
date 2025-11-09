import { MetadataRoute } from 'next'
 
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'LearnBot AI',
    short_name: 'LearnBot AI',
    description: 'An AI-powered quiz application to help you learn and test your knowledge on any topic.',
    start_url: '/',
    display: 'standalone',
    background_color: '#F0F4F7',
    theme_color: '#A7C4D6',
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  }
}
