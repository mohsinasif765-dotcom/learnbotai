'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useToast } from '@/hooks/use-toast';
import { generateFlashcards } from '@/ai/flows/generate-flashcards';
import { Layers, Loader2 } from 'lucide-react';
import { FlashcardSet } from '@/lib/types';
import { useNotifications } from '@/hooks/use-notifications';

export default function GenerateFlashcardsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const { addNotification } = useNotifications();

  const [fileContent] = useLocalStorage<string | null>('fileContentForGeneration', null);
  const [flashcardSets, setFlashcardSets] = useLocalStorage<FlashcardSet[]>('flashcardSets', []);
  
  const topic = searchParams.get('topic') || 'Untitled';

  const [cardCount, setCardCount] = useState(10);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!fileContent) {
      toast({
        title: 'Error',
        description: 'File content is missing. Please go back and upload a file again.',
        variant: 'destructive',
      });
      router.push('/ai-generator');
      return;
    }

    setIsGenerating(true);
    toast({
      title: "Generation in Progress",
      description: "You can navigate away, we'll notify you upon completion."
    });

    try {
      const result = await generateFlashcards({
        content: fileContent,
        topic: topic,
        count: cardCount,
      });

      const newSet: FlashcardSet = {
        id: crypto.randomUUID(),
        title: topic,
        flashcards: result.flashcards,
      };

      setFlashcardSets((prev) => [...prev, newSet]);

      addNotification({
        title: 'Flashcards Ready!',
        description: `Your set of ${result.flashcards.length} flashcards for "${topic}" is complete.`,
        link: `/flashcards/${newSet.id}`
      });

      toast({
        title: 'Success!',
        description: `${result.flashcards.length} flashcards have been generated.`,
      });
      router.push(`/flashcards/${newSet.id}`);

    } catch (error) {
      console.error('Failed to generate flashcards:', error);
      toast({
        title: 'Generation Failed',
        description: 'The AI failed to generate flashcards. Please try again.',
        variant: 'destructive',
      });
      setIsGenerating(false);
    }
  };

  return (
    <div className="container mx-auto max-w-2xl py-8 md:py-12">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Layers />
            Generate Flashcards
          </CardTitle>
          <CardDescription>
            Choose how many flashcards you want to create from{' '}
            <span className="font-semibold text-primary">{topic}</span>.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="space-y-4">
            <Label htmlFor="card-count" className="text-lg">
              Number of Flashcards
            </Label>
            <div className="flex items-center gap-4">
              <Slider
                id="card-count"
                min={5}
                max={100}
                step={5}
                value={[cardCount]}
                onValueChange={(value) => setCardCount(value[0])}
                disabled={isGenerating}
              />
              <span className="font-bold text-primary text-xl w-12 text-center">
                {cardCount}
              </span>
            </div>
             <p className="text-sm text-muted-foreground">
                The AI will create the most challenging cards based on your content. If the content is too short, it will add cards based on the topic.
            </p>
          </div>

          <Button
            onClick={handleGenerate}
            disabled={isGenerating}
            size="lg"
            className="w-full"
          >
            {isGenerating ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Generating...
              </>
            ) : (
              'Generate Flashcards'
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
