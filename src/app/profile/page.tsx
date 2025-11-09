
'use client';

import { useUser } from '@/firebase';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { FlashcardSet, Quiz, Summary } from '@/lib/types';
import { FileText, HelpCircle as HelpCircleIcon, Layers, LogOut, User as UserIcon, Settings, Shield, ChevronsRight } from 'lucide-react';
import { useAuth } from '@/firebase';
import { signOut } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

const StatCard = ({
  icon,
  title,
  value,
  color,
}: {
  icon: React.ReactNode;
  title: string;
  value: string | number;
  color: string;
}) => (
  <Card className="bg-card/60 backdrop-blur-sm shadow-lg">
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium">{title}</CardTitle>
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white ${color}`}>
        {icon}
      </div>
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold">{value}</div>
    </CardContent>
  </Card>
);

const ProfileLink = ({ icon: Icon, label, href = '#' }: { icon: React.ElementType, label: string, href?: string }) => (
    <Link href={href}>
        <div className="flex items-center p-3 hover:bg-muted/50 rounded-lg cursor-pointer transition-colors">
            <Icon className="h-5 w-5 mr-4 text-muted-foreground" />
            <span className="flex-1 font-medium">{label}</span>
            <ChevronsRight className="h-4 w-4 text-muted-foreground" />
        </div>
    </Link>
)

export default function ProfilePage() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const [quizzes] = useLocalStorage<Quiz[]>('quizzes', []);
  const [flashcardSets] = useLocalStorage<FlashcardSet[]>('flashcardSets', []);
  const [summaries] = useLocalStorage<Summary[]>('summaries', []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast({ title: 'Logged out successfully' });
      router.push('/login');
    } catch (error) {
      console.error('Logout failed:', error);
      toast({
        title: 'Logout Failed',
        description: 'An error occurred while logging out.',
        variant: 'destructive',
      });
    }
  };
  
  if (isUserLoading) {
    return (
      <div className="container mx-auto max-w-2xl py-8 md:py-12 space-y-8">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (!user) {
    return null; // Or redirect to login
  }

  const userInitials =
    user.displayName
      ?.split(' ')
      .map((n) => n[0])
      .join('') || <UserIcon />;

  return (
    <div className="container mx-auto max-w-2xl py-8 md:py-12">
      <div className="space-y-8">
        <Card className="overflow-hidden shadow-xl">
          <div className="bg-primary/10 p-8">
            <div className="flex flex-col items-center gap-4">
              <Avatar className="h-24 w-24 border-4 border-background shadow-lg">
                <AvatarImage src={user.photoURL || ''} alt={user.displayName || ''} />
                <AvatarFallback className="text-3xl">{userInitials}</AvatarFallback>
              </Avatar>
              <div className="text-center">
                <h1 className="text-2xl font-bold">{user.displayName}</h1>
                <p className="text-muted-foreground">{user.email}</p>
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Your Activity</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              icon={<HelpCircleIcon className="h-5 w-5" />}
              title="Quizzes"
              value={quizzes.length}
              color="bg-gradient-to-br from-cyan-400 to-blue-500"
            />
            <StatCard
              icon={<Layers className="h-5 w-5" />}
              title="Flashcard Sets"
              value={flashcardSets.length}
              color="bg-gradient-to-br from-pink-400 to-purple-500"
            />
            <StatCard
              icon={<FileText className="h-5 w-5" />}
              title="Summaries"
              value={summaries.length}
              color="bg-gradient-to-br from-red-400 to-orange-500"
            />
          </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>Settings & Legal</CardTitle>
            </CardHeader>
            <CardContent className='divide-y'>
                <ProfileLink icon={Settings} label="Settings" href="/settings" />
                <ProfileLink icon={FileText} label="Terms & Conditions" />
                <ProfileLink icon={Shield} label="Privacy Policy" />
            </CardContent>
        </Card>

        <div>
            <Button onClick={handleLogout} variant="destructive" className="w-full">
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </Button>
        </div>
      </div>
    </div>
  );
}
