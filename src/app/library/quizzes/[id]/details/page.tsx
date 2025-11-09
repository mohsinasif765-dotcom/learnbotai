'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { useLocalStorage } from '@/hooks/use-local-storage'
import { Quiz } from '@/lib/types'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Loader2, Play, ArrowLeft, Edit } from 'lucide-react'

export default function QuizDetailsPage() {
  const params = useParams()
  const router = useRouter()
  const quizId = params.id as string

  const [quizzes] = useLocalStorage<Quiz[]>('quizzes', [])
  const [quiz, setQuiz] = useState<Quiz | null>(null)

  useEffect(() => {
    const foundQuiz = quizzes.find((q) => q.id === quizId)
    if (foundQuiz) {
      setQuiz(foundQuiz)
    } else if (quizzes.length > 0) {
      router.push('/library')
    }
  }, [quizId, quizzes, router])


  if (!quiz) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="container mx-auto max-w-2xl py-8 md:py-12">
      <div className='mb-6'>
        <Button variant="ghost" asChild>
            <Link href="/library">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Library
            </Link>
        </Button>
      </div>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-3xl font-headline">{quiz.title}</CardTitle>
          <CardDescription className="text-lg text-muted-foreground">
            {quiz.questions.length} question{quiz.questions.length !== 1 && 's'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 pt-6">
          <Button size="lg" className="w-full" asChild>
            <Link href={`/library/quizzes/${quiz.id}`}>
              <Play className="mr-2 h-5 w-5" />
              Start Online Test
            </Link>
          </Button>

          <Button size="lg" variant="secondary" className="w-full" asChild>
            <Link href={`/library/quizzes/${quiz.id}/export`}>
                <Edit className="mr-2 h-5 w-5" />
                Customize & Export PDF
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
