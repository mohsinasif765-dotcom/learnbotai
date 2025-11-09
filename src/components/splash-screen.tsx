'use client';

import { BrainCircuit } from 'lucide-react';

export function SplashScreen() {
  return (
    <div className="flex h-screen w-screen items-center justify-center bg-background">
      <div className="relative flex items-center justify-center">
        <div className="absolute h-24 w-24 animate-ping rounded-full bg-primary/50" />
        <div className="absolute h-24 w-24 animate-pulse rounded-full bg-primary/30" />
        <BrainCircuit className="relative h-16 w-16 text-primary" />
      </div>
    </div>
  );
}
