'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useToast } from '@/hooks/use-toast';
import { generateQuizFromTopic } from '@/ai/flows/generate-quiz-from-topic';
import { HelpCircle, Loader2 } from 'lucide-react';
import { Quiz } from '@/lib/types';
import { useNotifications } from '@/hooks/use-notifications';

export default function GenerateQuizPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const { addNotification } = useNotifications();

  const [fileContent] = useLocalStorage<string | null>('fileContentForGeneration', null);
  const [quizzes, setQuizzes] = useLocalStorage<Quiz[]>('quizzes', []);
  
  const topic = searchParams.get('topic') || 'Untitled';

  const [questionCount, setQuestionCount] = useState(10);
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
      const result = await generateQuizFromTopic({
        topic: `Content of ${topic}\n\n${fileContent}`,
        count: questionCount,
      });

      const newQuizData = {
        id: crypto.randomUUID(),
        title: result.quiz.title,
        questions: result.quiz.questions.map(q => ({ ...q, id: crypto.randomUUID() })),
      };

      const newQuiz: Quiz = { ...newQuizData };
      setQuizzes((prev) => [...prev, newQuiz]);

      addNotification({
        title: 'Quiz Ready!',
        description: `Your quiz "${result.quiz.title}" with ${result.quiz.questions.length} questions is complete.`,
        link: `/library/quizzes/${newQuiz.id}/details`
      });

      toast({
        title: 'Success!',
        description: `A quiz with ${result.quiz.questions.length} questions has been generated.`,
      });

      router.push(`/library/quizzes/${newQuiz.id}/details`);

    } catch (error) {
      console.error('Failed to generate quiz:', error);
      toast({
        title: 'Generation Failed',
        description: 'The AI failed to generate a quiz. Please try again.',
        variant: 'destructive',
      });
    } finally {
        if (isGenerating) {
            setIsGenerating(false);
        }
    }
  };

  return (
    <div className="container mx-auto max-w-2xl py-8 md:py-12">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HelpCircle />
            Generate Quiz
          </CardTitle>
          <CardDescription>
            Choose how many questions you want to create from{' '}
            <span className="font-semibold text-primary">{topic}</span>.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="space-y-4">
            <Label htmlFor="question-count" className="text-lg">
              Number of Questions
            </Label>
            <div className="flex items-center gap-4">
              <Slider
                id="question-count"
                min={3}
                max={50}
                step={1}
                value={[questionCount]}
                onValueChange={(value) => setQuestionCount(value[0])}
                disabled={isGenerating}
              />
              <span className="font-bold text-primary text-xl w-12 text-center">
                {questionCount}
              </span>
            </div>
             <p className="text-sm text-muted-foreground">
                The AI will generate a variety of questions based on the content provided.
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
              'Generate Quiz'
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
