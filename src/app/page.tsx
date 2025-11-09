'use client'

import {
  FileText,
  Target,
  HelpCircle,
  Upload,
  File,
  Video,
  Music,
  User,
  History,
  Bell,
  LayoutGrid,
  Home,
  Trophy,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useUser } from '@/firebase'
import { useLocalStorage } from '@/hooks/use-local-storage'
import { PerformanceRecord } from '@/lib/types'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { usePathname } from 'next/navigation'

const StatCard = ({
  icon,
  title,
  value,
  color,
}: {
  icon: React.ReactNode
  title: string
  value: string | number
  color: string
}) => (
  <Card className="bg-card/60 backdrop-blur-sm">
    <CardContent className="p-4">
      <div
        className={`w-12 h-12 rounded-lg flex items-center justify-center mb-2 ${color}`}
      >
        {icon}
      </div>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-sm text-muted-foreground">{title}</p>
    </CardContent>
  </Card>
)

const FormatCard = ({
  icon,
  title,
  color,
}: {
  icon: React.ReactNode
  title: string
  color: string
}) => (
  <div className="flex flex-col items-center gap-2">
    <div
      className={`w-20 h-16 rounded-2xl flex items-center justify-center ${color}`}
    >
      {icon}
    </div>
    <p className="text-sm font-medium">{title}</p>
  </div>
)

export default function DashboardPage() {
  const { user } = useUser()
  const [performanceHistory] = useLocalStorage<PerformanceRecord[]>(
    'performanceHistory',
    []
  )

  const testsTaken = performanceHistory.length
  const avgScore =
    testsTaken > 0
      ? Math.round(
          performanceHistory.reduce((acc, r) => acc + r.percentage, 0) /
            testsTaken
        )
      : 0
  const totalQuestions = performanceHistory.reduce(
    (acc, r) => acc + r.totalQuestions,
    0
  )

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <header className="p-4 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back!</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="rounded-full">
            <History className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" className="rounded-full relative">
            <Bell className="h-5 w-5" />
            <div className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-background"></div>
          </Button>
          <Button variant="ghost" size="icon" className="rounded-full" asChild>
            <Link href="/profile"><User className="h-5 w-5" /></Link>
          </Button>
        </div>
      </header>

      <main className="flex-1 p-4 space-y-8">
        <div className="grid grid-cols-3 gap-4">
          <StatCard
            icon={<FileText className="text-white" />}
            title="Tests taken"
            value={testsTaken}
            color="bg-gradient-to-br from-cyan-400 to-blue-500"
          />
          <StatCard
            icon={<Target className="text-white" />}
            title="Avg Score"
            value={`${avgScore}%`}
            color="bg-gradient-to-br from-pink-400 to-purple-500"
          />
          <StatCard
            icon={<HelpCircle className="text-white" />}
            title="Total Questions"
            value={totalQuestions}
            color="bg-gradient-to-br from-red-400 to-orange-500"
          />
        </div>

        <Card className="bg-card/60 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Start New Test</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-muted-foreground mb-4">
              Upload your learning material and let AI create a personalized
              quiz for you
            </p>
            <Button
              size="lg"
              className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white"
              asChild
            >
              <Link href="/ai-generator">
                <Upload className="mr-2" />
                Upload Content
              </Link>
            </Button>
          </CardContent>
        </Card>

        <div>
          <h2 className="text-lg font-semibold mb-4">Supported Formats</h2>
          <div className="grid grid-cols-3 gap-4">
            <FormatCard
              icon={<File className="text-white" size={32} />}
              title="PDF"
              color="bg-gradient-to-br from-red-400 to-orange-500"
            />
            <FormatCard
              icon={<Video className="text-white" size={32} />}
              title="Video"
              color="bg-gradient-to-br from-cyan-400 to-blue-500"
            />
            <FormatCard
              icon={<Music className="text-white" size={32} />}
              title="Audio"
              color="bg-gradient-to-br from-pink-400 to-purple-500"
            />
          </div>
        </div>
      </main>
    </div>
  )
}
