'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Bot, Loader2, Wand2 } from 'lucide-react'
import { suggestQuizTopics } from '@/ai/flows/suggest-quiz-topics'
import { generateQuizFromTopic } from '@/ai/flows/generate-quiz-from-topic'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { useToast } from '@/hooks/use-toast'

export default function AiGeneratorPage() {
  const [topic, setTopic] = useState('')
  const [suggestedTopics, setSuggestedTopics] = useState<string[]>([])
  const [isSuggesting, setIsSuggesting] = useState(true)
  const [isGenerating, setIsGenerating] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  useEffect(() => {
    async function fetchSuggestions() {
      try {
        setIsSuggesting(true)
        const { topics } = await suggestQuizTopics({})
        setSuggestedTopics(topics)
      } catch (error) {
        console.error('Failed to suggest topics:', error)
        toast({
          title: 'Error',
          description: 'Could not fetch topic suggestions. Please try again later.',
          variant: 'destructive',
        })
      } finally {
        setIsSuggesting(false)
      }
    }
    fetchSuggestions()
  }, [toast])

  const handleGenerateQuiz = async (selectedTopic: string) => {
    if (!selectedTopic) {
      toast({
        title: 'Topic required',
        description: 'Please enter a topic to generate a quiz.',
        variant: 'destructive',
      })
      return
    }
    try {
      setIsGenerating(true)
      const { quiz } = await generateQuizFromTopic({ topic: selectedTopic })
      const quizData = {
        title: quiz.title,
        questions: quiz.questions.map(q => ({ ...q, id: crypto.randomUUID() })),
      }
      
      const encodedQuiz = btoa(JSON.stringify(quizData));
      router.push(`/create-quiz?ai-generated=${encodedQuiz}`)
    } catch (error) {
      console.error('Failed to generate quiz:', error)
      toast({
        title: 'Generation Failed',
        description: 'The AI failed to generate a quiz for this topic. Please try another one.',
        variant: 'destructive',
      })
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="container mx-auto max-w-4xl py-8 md:py-12">
      <div className="space-y-4 text-center">
        <Wand2 className="mx-auto h-12 w-12 text-primary" />
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl font-headline">AI Quiz Generator</h1>
        <p className="text-muted-foreground md:text-lg">
          Let our AI create a quiz for you. Enter a topic below, or choose from one of the trending suggestions.
        </p>
      </div>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Create with AI</CardTitle>
          <CardDescription>Enter a topic for your new quiz.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="e.g., 'The Roman Empire' or 'Quantum Physics'"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              disabled={isGenerating}
            />
            <Button onClick={() => handleGenerateQuiz(topic)} disabled={isGenerating || !topic}>
              {isGenerating ? <Loader2 className="animate-spin" /> : <Bot className="mr-2" />}
              Generate
            </Button>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-medium text-muted-foreground">Or pick a trending topic:</h3>
            {isSuggesting ? (
              <div className="flex justify-center items-center h-24">
                <Loader2 className="animate-spin text-primary" />
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {suggestedTopics.map((suggested) => (
                  <Button
                    key={suggested}
                    variant="outline"
                    size="sm"
                    onClick={() => handleGenerateQuiz(suggested)}
                    disabled={isGenerating}
                  >
                    {suggested}
                  </Button>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
