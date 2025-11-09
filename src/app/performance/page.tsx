'use client'

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { useLocalStorage } from '@/hooks/use-local-storage'
import { PerformanceRecord } from '@/lib/types'
import { format } from 'date-fns'
import { Trophy } from 'lucide-react'

export default function PerformancePage() {
  const [performanceHistory] = useLocalStorage<PerformanceRecord[]>('performanceHistory', [])

  const chartData = performanceHistory
    .slice() // Create a copy to avoid mutating the original array
    .sort((a, b) => new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime())
    .map((record) => ({
      date: format(new Date(record.completedAt), 'MMM d'),
      score: record.percentage,
      quizTitle: record.quizTitle,
    }))
    .slice(-10) // Show last 10 attempts

  return (
    <div className="container mx-auto max-w-6xl py-8 md:py-12">
      <div className="space-y-4 mb-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl font-headline flex items-center gap-2">
          <Trophy className="w-8 h-8 text-primary" />
          Your Performance
        </h1>
        <p className="text-muted-foreground md:text-lg">
          Review your quiz results and track your progress over time.
        </p>
      </div>

      {performanceHistory.length > 0 ? (
        <div className="grid gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Recent Performance</CardTitle>
              <CardDescription>Your last 10 quiz scores.</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={{
                score: {
                  label: 'Score',
                  color: 'hsl(var(--primary))',
                },
              }} className="h-[300px] w-full">
                <ResponsiveContainer>
                  <BarChart data={chartData}>
                    <CartesianGrid vertical={false} />
                    <XAxis
                      dataKey="date"
                      tickLine={false}
                      tickMargin={10}
                      axisLine={false}
                    />
                    <YAxis
                      tickFormatter={(value) => `${value}%`}
                      domain={[0, 100]}
                    />
                    <ChartTooltip
                      content={
                        <ChartTooltipContent
                          formatter={(value, name, props) => (
                            <div className='flex flex-col'>
                               <span>{props.payload.quizTitle}</span>
                               <span className='font-bold'>{value}%</span>
                            </div>
                          )}
                          labelFormatter={(label) => format(new Date(chartData.find(d => d.date === label)?.date || Date.now()), "eeee, MMM d")}
                        />
                      }
                    />
                    <Bar dataKey="score" fill="var(--color-score)" radius={4} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Detailed History</CardTitle>
              <CardDescription>A complete log of all your quiz attempts.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Quiz Title</TableHead>
                    <TableHead className="text-center">Score</TableHead>
                    <TableHead className="text-center">Percentage</TableHead>
                    <TableHead className="text-right">Date Completed</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {performanceHistory
                    .slice()
                    .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime())
                    .map((record) => (
                    <TableRow key={record.id}>
                      <TableCell className="font-medium">{record.quizTitle}</TableCell>
                      <TableCell className="text-center">{record.score}/{record.totalQuestions}</TableCell>
                      <TableCell className="text-center font-semibold">{record.percentage.toFixed(0)}%</TableCell>
                      <TableCell className="text-right">
                        {format(new Date(record.completedAt), 'PPp')}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card className="text-center py-20">
          <CardHeader>
            <CardTitle>No History Yet</CardTitle>
            <CardDescription>
              Complete a quiz to start tracking your performance.
            </CardDescription>
          </CardHeader>
        </Card>
      )}
    </div>
  )
}
