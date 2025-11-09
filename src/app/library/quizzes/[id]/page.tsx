'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Check, X, Loader2 } from 'lucide-react'
import Confetti from 'react-dom-confetti'

import { useLocalStorage } from '@/hooks/use-local-storage'
import { Quiz, PerformanceRecord } from '@/lib/types'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'

export default function QuizPage() {
  const params = useParams()
  const router = useRouter()
  const quizId = params.id as string

  const [quizzes] = useLocalStorage<Quiz[]>('quizzes', [])
  const [performanceHistory, setPerformanceHistory] = useLocalStorage<PerformanceRecord[]>('performanceHistory', [])
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [selectedOption, setSelectedOption] = useState<string | null>(null)
  const [isAnswered, setIsAnswered] = useState(false)
  const [showConfetti, setShowConfetti] = useState(false)

  useEffect(() => {
    const foundQuiz = quizzes.find((q) => q.id === quizId)
    if (foundQuiz) {
      setQuiz(foundQuiz)
    } else if(quizzes.length > 0) {
        // Only redirect if quizzes are loaded and this one is not found
        router.push('/library')
    }
  }, [quizId, quizzes, router])

  const handleOptionSelect = (option: string) => {
    if (isAnswered) return
    setSelectedOption(option)
    setIsAnswered(true)
    const currentQuestion = quiz?.questions[currentQuestionIndex]
    if (currentQuestion && option === currentQuestion.answer) {
      setScore(score + 1)
      setShowConfetti(true)
      setTimeout(() => setShowConfetti(false), 100)
    }

    setTimeout(() => {
      if (currentQuestionIndex < (quiz?.questions.length || 0) - 1) {
        setCurrentQuestionIndex(currentQuestionIndex + 1)
        setSelectedOption(null)
        setIsAnswered(false)
      } else {
        // End of quiz
        const totalQuestions = quiz?.questions.length || 0
        const percentage = totalQuestions > 0 ? (score + (option === currentQuestion?.answer ? 1 : 0)) / totalQuestions * 100 : 0
        const finalScore = score + (option === currentQuestion?.answer ? 1 : 0)

        const newRecord: PerformanceRecord = {
          id: crypto.randomUUID(),
          quizId: quiz!.id,
          quizTitle: quiz!.title,
          score: finalScore,
          totalQuestions: totalQuestions,
          percentage: percentage,
          completedAt: new Date().toISOString(),
        }
        setPerformanceHistory((prev) => [...prev, newRecord])
        router.push(`/library/quizzes/${quizId}/results?score=${finalScore}&total=${totalQuestions}`)
      }
    }, 1500)
  }

  if (!quiz) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  const currentQuestion = quiz.questions[currentQuestionIndex]
  const progress = ((currentQuestionIndex + 1) / quiz.questions.length) * 100

  return (
    <div className="container mx-auto max-w-2xl py-8 md:py-12 flex flex-col items-center justify-center min-h-[calc(100vh-theme(spacing.14))]">
      <div className="w-full">
        <div className="text-center mb-4">
          <h2 className="text-lg font-medium text-muted-foreground">{quiz.title}</h2>
        </div>
        <Progress value={progress} className="mb-8" />
        <Card className="relative">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
             <Confetti active={showConfetti} />
          </div>
          <CardHeader>
            <CardTitle>Question {currentQuestionIndex + 1} of {quiz.questions.length}</CardTitle>
            <CardDescription className="text-lg text-foreground pt-2">{currentQuestion.question}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {currentQuestion.options.map((option, index) => {
                const isCorrect = option === currentQuestion.answer
                const isSelected = option === selectedOption
                
                return (
                  <Button
                    key={index}
                    variant="outline"
                    className={cn('h-auto justify-start p-4 text-left whitespace-normal',
                      isAnswered && isCorrect && 'bg-green-100 border-green-400 text-green-800 hover:bg-green-200',
                      isAnswered && isSelected && !isCorrect && 'bg-red-100 border-red-400 text-red-800 hover:bg-red-200',
                      'dark:bg-slate-800',
                      isAnswered && isCorrect && 'dark:bg-green-900/50 dark:border-green-700 dark:text-green-300',
                      isAnswered && isSelected && !isCorrect && 'dark:bg-red-900/50 dark:border-red-700 dark:text-red-300'
                    )}
                    onClick={() => handleOptionSelect(option)}
                    disabled={isAnswered}
                  >
                    <span className="flex-1">{option}</span>
                    {isAnswered && isCorrect && <Check className="h-5 w-5 ml-2 text-green-600" />}
                    {isAnswered && isSelected && !isCorrect && <X className="h-5 w-5 ml-2 text-red-600" />}
                  </Button>
                )
              })}
            </div>
          </CardContent>
        </Card>
        <div className="text-center mt-8 font-semibold">
          Score: {score}
        </div>
      </div>
    </div>
  )
}
