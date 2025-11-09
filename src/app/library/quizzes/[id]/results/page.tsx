'use client'

import { useSearchParams, useParams } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Award, RotateCw, LayoutGrid } from 'lucide-react'

export default function ResultsPage() {
  const searchParams = useSearchParams()
  const params = useParams()
  const score = searchParams.get('score')
  const total = searchParams.get('total')
  const quizId = params.id

  const scoreNum = parseInt(score || '0', 10)
  const totalNum = parseInt(total || '0', 10)
  const percentage = totalNum > 0 ? (scoreNum / totalNum) * 100 : 0

  const getFeedback = () => {
    if (percentage === 100) return "Perfect Score! You're a genius!"
    if (percentage >= 80) return "Excellent work! You really know your stuff."
    if (percentage >= 60) return "Good job! A little more practice and you'll be an expert."
    if (percentage >= 40) return "Not bad, but there's room for improvement."
    return "Keep trying! Practice makes perfect."
  }

  return (
    <div className="container mx-auto max-w-2xl py-8 md:py-12 flex items-center justify-center min-h-[calc(100vh-theme(spacing.14))]">
      <Card className="w-full text-center">
        <CardHeader>
          <div className="mx-auto bg-primary/20 p-4 rounded-full w-fit">
            <Award className="w-12 h-12 text-primary" />
          </div>
          <CardTitle className="text-3xl font-bold mt-4">Quiz Complete!</CardTitle>
          <CardDescription>{getFeedback()}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-5xl font-bold text-primary">
            {percentage.toFixed(0)}%
          </div>
          <div className="text-lg text-muted-foreground">
            You answered {scoreNum} out of {totalNum} questions correctly.
          </div>
        </CardContent>
        <CardFooter className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button asChild size="lg">
            <Link href={`/library/quizzes/${quizId}`}>
              <RotateCw className="mr-2 h-4 w-4" />
              Retake Quiz
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/library">
              <LayoutGrid className="mr-2 h-4 w-4" />
              All Quizzes
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
