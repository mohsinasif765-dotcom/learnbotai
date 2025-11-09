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
  Layers,
  BrainCircuit,
  Sun,
  Moon,
  Monitor,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useUser } from '@/firebase'
import { useLocalStorage } from '@/hooks/use-local-storage'
import { PerformanceRecord, Quiz, FlashcardSet, Summary } from '@/lib/types'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { usePathname } from 'next/navigation'
import { useTheme } from 'next-themes'
import { useEffect, useState } from 'react'
import { useNotifications } from '@/hooks/use-notifications'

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
  disabled = false,
}: {
  icon: React.ReactNode
  title: string
  color: string
  disabled?: boolean,
}) => (
  <div className={cn("flex flex-col items-center gap-2", disabled && "opacity-50")}>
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
  const [quizzes] = useLocalStorage<Quiz[]>('quizzes', [])
  const [flashcardSets] = useLocalStorage<FlashcardSet[]>('flashcardSets', [])
  const [summaries] = useLocalStorage<Summary[]>('summaries', [])
  const { notifications } = useNotifications();
  const { theme, setTheme } = useTheme()
  const [greeting, setGreeting] = useState('Welcome back!');
  const [mounted, setMounted] = useState(false)

  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    setMounted(true)
  }, [])
  
  useEffect(() => {
    const hour = new Date().getHours();
    const name = user?.displayName?.split(' ')[0] || '';
    let newGreeting = 'Welcome back';
    if (hour < 12) {
      newGreeting = 'Good Morning';
    } else if (hour < 18) {
      newGreeting = 'Good Afternoon';
    } else {
      newGreeting = 'Good Evening';
    }
    setGreeting(`${newGreeting}${name ? ', ' + name : ''}!`);
  }, [user]);

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  if (!mounted) {
    return null;
  }

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <header className="p-4 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">{greeting}</h1>
          <p className="text-muted-foreground">Let's get learning!</p>
        </div>
        <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={toggleTheme}>
              {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
              <span className="sr-only">Toggle theme</span>
            </Button>
          <Button variant="ghost" size="icon" className="rounded-full relative" asChild>
            <Link href="/notifications">
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && <div className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-background"></div>}
            </Link>
          </Button>
          <Link href="/profile" passHref>
            <Button variant="ghost" size="icon" className="rounded-full">
              <User className="h-5 w-5" />
            </Button>
          </Link>
        </div>
      </header>

      <main className="flex-1 p-4 space-y-8">
        <div className="grid grid-cols-3 gap-4">
          <StatCard
            icon={<HelpCircle className="text-white" />}
            title="Quizzes"
            value={quizzes.length}
            color="bg-gradient-to-br from-cyan-400 to-blue-500"
          />
          <StatCard
            icon={<Layers className="text-white" />}
            title="Flashcards"
            value={flashcardSets.length}
            color="bg-gradient-to-br from-pink-400 to-purple-500"
          />
          <StatCard
            icon={<FileText className="text-white" />}
            title="Summaries"
            value={summaries.length}
            color="bg-gradient-to-br from-red-400 to-orange-500"
          />
        </div>

        <Card className="bg-gradient-to-br from-primary/90 to-accent/90 text-primary-foreground border-0 shadow-lg">
          <CardHeader>
              <div className="flex items-center gap-3">
                  <div className="p-3 bg-primary-foreground/20 rounded-lg">
                      <Target className="w-6 h-6 text-primary-foreground" />
                  </div>
                  <CardTitle className='text-2xl'>Challenge Your Knowledge</CardTitle>
              </div>
          </CardHeader>
          <CardContent>
              <CardDescription className='text-primary-foreground/80 mb-4'>
                  Pick any topic, from astrophysics to ancient history, and see how you score. A new challenge awaits!
              </CardDescription>
              <Button asChild variant="secondary" className='w-full'>
                  <Link href="/create-quiz-from-topic">
                      <BrainCircuit className="mr-2 h-4 w-4" />
                      Generate Quiz from Topic
                  </Link>
              </Button>
          </CardContent>
      </Card>


        <Card className="bg-card/60 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Create from a File</CardTitle>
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
              title="Text/PDF"
              color="bg-gradient-to-br from-red-400 to-orange-500"
            />
            <FormatCard
              icon={<Video className="text-white" size={32} />}
              title="Video (Soon)"
              color="bg-gradient-to-br from-cyan-400 to-blue-500"
              disabled
            />
            <FormatCard
              icon={<Music className="text-white" size={32} />}
              title="Audio (Soon)"
              color="bg-gradient-to-br from-pink-400 to-purple-500"
              disabled
            />
          </div>
        </div>
      </main>
    </div>
  )
}

    