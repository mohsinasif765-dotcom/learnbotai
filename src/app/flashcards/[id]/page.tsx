'use client';

import { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { FlashcardSet, Flashcard } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from '@/components/ui/carousel';
import { Loader2, ArrowLeft, ArrowRight, Home } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';

const FlashcardCard = ({ flashcard, isFlipped, onClick }: { flashcard: Flashcard; isFlipped: boolean; onClick: () => void }) => {
  return (
    <div className="perspective-1000 h-full w-full">
      <div
        className={cn(
          "relative h-full w-full transform-style-3d transition-transform duration-700",
          isFlipped ? 'rotate-y-180' : ''
        )}
        onClick={onClick}
      >
        <div className="absolute h-full w-full backface-hidden">
          <Card className="flex h-full items-center justify-center p-6">
            <p className="text-xl md:text-2xl text-center">{flashcard.front}</p>
          </Card>
        </div>
        <div className="absolute h-full w-full backface-hidden rotate-y-180">
          <Card className="flex h-full items-center justify-center p-6 bg-primary text-primary-foreground">
            <p className="text-xl md:text-2xl text-center">{flashcard.back}</p>
          </Card>
        </div>
      </div>
    </div>
  );
};


export default function FlashcardSetPage() {
  const params = useParams();
  const router = useRouter();
  const setId = params.id as string;

  const [flashcardSets] = useLocalStorage<FlashcardSet[]>('flashcardSets', []);
  const [flashcardSet, setFlashcardSet] = useState<FlashcardSet | null>(null);
  
  const [flippedStates, setFlippedStates] = useState<Record<string, boolean>>({});
  const [api, setApi] = useState<CarouselApi>()
  const [current, setCurrent] = useState(0)
  const [count, setCount] = useState(0)
  const { toast } = useToast()


  useEffect(() => {
    const foundSet = flashcardSets.find((s) => s.id === setId);
    if (foundSet) {
      setFlashcardSet(foundSet);
      const initialFlipped: Record<string, boolean> = {};
      foundSet.flashcards.forEach(card => {
        initialFlipped[card.id] = false;
      });
      setFlippedStates(initialFlipped);
    } else if (flashcardSets.length > 0) {
      router.push('/'); // Redirect if sets are loaded but this one isn't found
    }
  }, [setId, flashcardSets, router]);

  useEffect(() => {
    if (!api) {
      return
    }
    setCount(api.scrollSnapList().length)
    setCurrent(api.selectedScrollSnap() + 1)
    api.on("select", () => {
      setCurrent(api.selectedScrollSnap() + 1)
    })
  }, [api])


  const handleFlip = (cardId: string) => {
    setFlippedStates(prev => ({ ...prev, [cardId]: !prev[cardId] }));
  };

  const handleShuffle = () => {
    if (flashcardSet) {
        const shuffled = [...flashcardSet.flashcards].sort(() => Math.random() - 0.5);
        setFlashcardSet({ ...flashcardSet, flashcards: shuffled });
        // Reset flip states
        const initialFlipped: Record<string, boolean> = {};
        shuffled.forEach(card => {
            initialFlipped[card.id] = false;
        });
        setFlippedStates(initialFlipped);
        api?.scrollTo(0);
        toast({ title: 'Shuffled!', description: 'The flashcard order has been randomized.' });
    }
  };


  if (!flashcardSet) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-3xl py-8 md:py-12 flex flex-col items-center justify-center min-h-screen">
      <div className="w-full space-y-8">
        <div className="text-center">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl font-headline">{flashcardSet.title}</h1>
            <p className="text-muted-foreground mt-2">Click on a card to flip it.</p>
        </div>

        <Carousel setApi={setApi} className="w-full">
          <CarouselContent className="h-[250px] md:h-[300px]">
            {flashcardSet.flashcards.map((flashcard) => (
              <CarouselItem key={flashcard.id}>
                <FlashcardCard
                  flashcard={flashcard}
                  isFlipped={!!flippedStates[flashcard.id]}
                  onClick={() => handleFlip(flashcard.id)}
                />
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="hidden md:flex" />
          <CarouselNext className="hidden md:flex" />
        </Carousel>

        <div className="flex flex-col items-center justify-center gap-4">
            <p className="text-sm font-semibold text-muted-foreground">
                Card {current} of {count}
            </p>
            <div className="flex items-center gap-4">
                 <Button variant="outline" onClick={() => api?.scrollPrev()} disabled={current <= 1}>
                    <ArrowLeft className="h-4 w-4 mr-2" /> Previous
                </Button>
                <Button variant="outline" onClick={() => api?.scrollNext()} disabled={current >= count}>
                    Next <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
            </div>
        </div>

        <div className="flex justify-center gap-4 border-t pt-6">
            <Button onClick={handleShuffle}>Shuffle Cards</Button>
            <Button variant="ghost" asChild>
                <Link href="/">
                    <Home className="h-4 w-4 mr-2" /> Back to Home
                </Link>
            </Button>
        </div>
      </div>
    </div>
  );
}
