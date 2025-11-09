'use client'

import { useLocalStorage } from '@/hooks/use-local-storage'
import { FlashcardSet, Quiz } from '@/lib/types'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import Link from 'next/link'
import { FilePlus, GripVertical, LayoutGrid, Play, Trash, Pencil, Layers } from 'lucide-react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useToast } from '@/hooks/use-toast'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

export default function QuizzesPage() {
  const [quizzes, setQuizzes] = useLocalStorage<Quiz[]>('quizzes', [])
  const [flashcardSets, setFlashcardSets] = useLocalStorage<FlashcardSet[]>('flashcardSets', []);
  const { toast } = useToast()

  const deleteQuiz = (quizId: string) => {
    setQuizzes((prevQuizzes) => prevQuizzes.filter((q) => q.id !== quizId))
    toast({
      title: 'Quiz Deleted',
      description: 'The quiz has been successfully removed.',
    })
  }

  const deleteFlashcardSet = (setId: string) => {
    setFlashcardSets((prevSets) => prevSets.filter((s) => s.id !== setId));
    toast({
      title: 'Flashcard Set Deleted',
      description: 'The flashcard set has been successfully removed.',
    });
  };

  return (
    <div className="container mx-auto max-w-6xl py-8 md:py-12">
      <div className="flex justify-between items-center mb-8">
        <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl font-headline flex items-center gap-2">
                <LayoutGrid className="w-8 h-8 text-primary"/>
                My Library
            </h1>
            <p className="text-muted-foreground">
                Here are all the quizzes and flashcards you've created.
            </p>
        </div>
        <Button asChild>
          <Link href="/create-quiz">
            <FilePlus className="mr-2 h-4 w-4" />
            Create New Quiz
          </Link>
        </Button>
      </div>

      <Tabs defaultValue="quizzes" className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-md mx-auto mb-8">
          <TabsTrigger value="quizzes">Quizzes ({quizzes.length})</TabsTrigger>
          <TabsTrigger value="flashcards">Flashcards ({flashcardSets.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="quizzes">
            {quizzes.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {quizzes.map((quiz) => (
                <Card key={quiz.id} className="flex flex-col transition-all duration-300 hover:-translate-y-2 hover:shadow-xl">
                  <CardHeader className="flex-row gap-4 items-start">
                      <div className="flex-1">
                        <CardTitle>{quiz.title}</CardTitle>
                        <CardDescription>
                          {quiz.questions.length} question{quiz.questions.length !== 1 && 's'}
                        </CardDescription>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <GripVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link href={`/create-quiz?id=${quiz.id}`} className="w-full cursor-pointer">
                                <Pencil className="mr-2 h-4 w-4" />
                                Edit
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href={`/quizzes/${quiz.id}/export`} className="w-full cursor-pointer">
                                <Pencil className="mr-2 h-4 w-4" />
                                Export
                            </Link>
                          </DropdownMenuItem>
                          <AlertDialogTrigger asChild>
                            <DropdownMenuItem className="text-destructive focus:text-destructive cursor-pointer">
                                <Trash className="mr-2 h-4 w-4" />
                                Delete
                            </DropdownMenuItem>
                          </AlertDialogTrigger>
                        </DropdownMenuContent>
                      </DropdownMenu>
                  </CardHeader>
                  <CardContent className="flex-1">
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      Test your knowledge on {quiz.title}.
                    </p>
                  </CardContent>
                  <CardFooter>
                    <Button asChild className="w-full">
                      <Link href={`/quizzes/${quiz.id}`}>
                        <Play className="mr-2 h-4 w-4" />
                        Start Quiz
                      </Link>
                    </Button>
                  </CardFooter>
                  <AlertDialog>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete your
                            quiz.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => deleteQuiz(quiz.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="text-center py-20 flex flex-col items-center justify-center transition-all duration-300 hover:-translate-y-2 hover:shadow-xl">
                <CardHeader>
                    <CardTitle>No Quizzes Found</CardTitle>
                    <CardDescription>You haven't created any quizzes yet.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Button asChild>
                        <Link href="/ai-generator">
                            <FilePlus className="mr-2 h-4 w-4" />
                            Create Your First Quiz
                        </Link>
                    </Button>
                </CardContent>
            </Card>
          )}
        </TabsContent>
        <TabsContent value="flashcards">
          {flashcardSets.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {flashcardSets.map((set) => (
                  <Card key={set.id} className="flex flex-col transition-all duration-300 hover:-translate-y-2 hover:shadow-xl">
                    <CardHeader className="flex-row gap-4 items-start">
                      <div className="flex-1">
                        <CardTitle>{set.title}</CardTitle>
                        <CardDescription>
                          {set.flashcards.length} card{set.flashcards.length !== 1 && 's'}
                        </CardDescription>
                      </div>
                       <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <GripVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                           <AlertDialogTrigger asChild>
                            <DropdownMenuItem className="text-destructive focus:text-destructive cursor-pointer">
                                <Trash className="mr-2 h-4 w-4" />
                                Delete
                            </DropdownMenuItem>
                          </AlertDialogTrigger>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </CardHeader>
                    <CardContent className="flex-1">
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        Review key concepts about {set.title}.
                      </p>
                    </CardContent>
                    <CardFooter>
                      <Button asChild className="w-full">
                        <Link href={`/flashcards/${set.id}`}>
                          <Layers className="mr-2 h-4 w-4" />
                          Study Set
                        </Link>
                      </Button>
                    </CardFooter>
                     <AlertDialog>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete your flashcard set.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => deleteFlashcardSet(set.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </Card>
                ))}
              </div>
            ) : (
            <Card className="text-center py-20 flex flex-col items-center justify-center transition-all duration-300 hover:-translate-y-2 hover:shadow-xl">
                <CardHeader>
                    <CardTitle>No Flashcards Found</CardTitle>
                    <CardDescription>You haven't generated any flashcards yet.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Button asChild>
                        <Link href="/ai-generator">
                            <FilePlus className="mr-2 h-4 w-4" />
                            Generate Flashcards
                        </Link>
                    </Button>
                </CardContent>
            </Card>
            )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
