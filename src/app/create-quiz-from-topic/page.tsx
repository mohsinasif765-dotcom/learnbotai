'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useToast } from '@/hooks/use-toast';
import { generateQuizFromTopic } from '@/ai/flows/generate-quiz-from-topic';
import { HelpCircle, Loader2 } from 'lucide-react';
import { Quiz } from '@/lib/types';
import { Input } from '@/components/ui/input';
import { useNotifications } from '@/hooks/use-notifications';

export default function GenerateQuizFromTopicPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { addNotification } = useNotifications();

  const [quizzes, setQuizzes] = useLocalStorage<Quiz[]>('quizzes', []);
  
  const [topic, setTopic] = useState('');
  const [questionCount, setQuestionCount] = useState(10);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!topic) {
      toast({
        title: 'Topic Required',
        description: 'Please enter a topic to generate a quiz.',
        variant: 'destructive',
      });
      return;
    }

    setIsGenerating(true);
    toast({
      title: "Generation in Progress",
      description: "You can navigate away, we'll notify you upon completion."
    });

    try {
      const result = await generateQuizFromTopic({
        topic: topic,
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
            Generate Quiz from Topic
          </CardTitle>
          <CardDescription>
            Enter a topic and choose how many questions you want to create.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="space-y-4">
            <Label htmlFor="topic" className="text-lg">
                Topic
            </Label>
            <Input 
                id="topic"
                placeholder="e.g., 'The Renaissance' or 'Quantum Physics'"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                disabled={isGenerating}
            />
          </div>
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
          </div>

          <Button
            onClick={handleGenerate}
            disabled={isGenerating || !topic}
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
