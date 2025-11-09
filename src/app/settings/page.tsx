'use client'

import { useTheme } from "next-themes"
import { Archive, ArrowRight, FileUp, Monitor, Moon, Sun, Trash2, User, UserCog } from "lucide-react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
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
import { useToast } from "@/hooks/use-toast"
import { useLocalStorage } from "@/hooks/use-local-storage"
import { Quiz, FlashcardSet, Summary, Notification } from "@/lib/types"
import Link from "next/link"

const SettingRow = ({ children }: { children: React.ReactNode }) => (
    <div className="flex items-center justify-between rounded-lg border p-4">
        {children}
    </div>
)

export default function SettingsPage() {
  const { theme, setTheme } = useTheme()
  const { toast } = useToast()

  // Hooks for data management
  const [quizzes, setQuizzes] = useLocalStorage<Quiz[]>('quizzes', [])
  const [flashcardSets, setFlashcardSets] = useLocalStorage<FlashcardSet[]>('flashcardSets', []);
  const [summaries, setSummaries] = useLocalStorage<Summary[]>('summaries', []);
  const [performanceHistory, setPerformanceHistory] = useLocalStorage('performanceHistory', []);
  const [notifications, setNotifications] = useLocalStorage<Notification[]>('notifications', []);


  const handleExportData = () => {
    const allData = {
      quizzes,
      flashcardSets,
      summaries,
      performanceHistory,
      notifications,
      exportDate: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(allData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'learnbot-ai-data.json';
    a.click();
    URL.revokeObjectURL(url);
    toast({
        title: "Export Complete",
        description: "Your data has been downloaded as a JSON file.",
    })
  };

  const handleClearData = () => {
    setQuizzes([]);
    setFlashcardSets([]);
    setSummaries([]);
    setPerformanceHistory([]);
    setNotifications([]);
    toast({
        title: "Data Cleared",
        description: "All your local application data has been removed.",
        variant: "destructive"
    })
  };

  return (
    <div className="container mx-auto max-w-2xl py-8 md:py-12 space-y-8">
        <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl font-headline flex items-center gap-2">
                Settings
            </h1>
            <p className="text-muted-foreground md:text-lg">
                Manage your account and app preferences.
            </p>
        </div>

        <Card>
            <CardHeader>
                <CardTitle>Appearance</CardTitle>
                <CardDescription>
                    Customize the look and feel of the application.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <SettingRow>
                    <Label htmlFor="theme" className="font-medium">Theme</Label>
                    <Select value={theme} onValueChange={setTheme}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Select theme" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="light">
                                <div className="flex items-center gap-2">
                                    <Sun className="h-4 w-4"/> Light
                                </div>
                            </SelectItem>
                            <SelectItem value="dark">
                                <div className="flex items-center gap-2">
                                    <Moon className="h-4 w-4"/> Dark
                                </div>
                            </SelectItem>
                            <SelectItem value="system">
                                <div className="flex items-center gap-2">
                                    <Monitor className="h-4 w-4"/> System
                                </div>
                            </SelectItem>
                        </SelectContent>
                    </Select>
                </SettingRow>
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>Account</CardTitle>
                <CardDescription>
                    Manage your profile and account settings.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                 <SettingRow>
                    <div className="flex flex-col">
                        <Label className="font-medium">Profile</Label>
                        <p className="text-sm text-muted-foreground">View and edit your profile information.</p>
                    </div>
                    <Button asChild variant="outline">
                        <Link href="/profile">
                            Go to Profile <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                    </Button>
                </SettingRow>
                <SettingRow>
                    <div className="flex flex-col">
                        <Label className="font-medium text-destructive">Delete Account</Label>
                        <p className="text-sm text-muted-foreground">Permanently delete your account and all associated data.</p>
                    </div>
                     <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button variant="destructive">
                                <UserCog className="mr-2 h-4 w-4" />
                                Delete Account
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete your account and remove your data from our servers.
                            </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => toast({ title: "Feature not implemented", description: "Account deletion is not yet available."})}>
                                Continue
                            </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </SettingRow>
            </CardContent>
        </Card>

         <Card>
            <CardHeader>
                <CardTitle>Data Management</CardTitle>
                <CardDescription>
                    Export or clear your locally stored data.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                 <SettingRow>
                    <div className="flex flex-col">
                        <Label className="font-medium">Export Data</Label>
                        <p className="text-sm text-muted-foreground">Download all your quizzes, flashcards, and summaries as a single JSON file.</p>
                    </div>
                    <Button variant="secondary" onClick={handleExportData}>
                        <FileUp className="mr-2 h-4 w-4" />
                        Export
                    </Button>
                </SettingRow>
                <SettingRow>
                    <div className="flex flex-col">
                        <Label className="font-medium text-destructive">Clear Local Data</Label>
                        <p className="text-sm text-muted-foreground">Remove all app data from this browser. This will not delete your account.</p>
                    </div>
                     <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button variant="destructive" outline>
                                <Trash2 className="mr-2 h-4 w-4" />
                                Clear Data
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                            <AlertDialogTitle>Are you sure you want to clear all data?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This will remove all quizzes, flashcards, summaries, and performance history from your device. This action cannot be undone.
                            </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={handleClearData} className="bg-destructive hover:bg-destructive/90">
                                Yes, Clear Data
                            </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </SettingRow>
            </CardContent>
        </Card>
    </div>
  )
}
