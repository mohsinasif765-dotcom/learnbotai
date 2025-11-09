'use client'

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Home, Upload, CreditCard, User as UserIconNav, Trophy, LayoutGrid, BrainCircuit, FileText, HelpCircle, Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';
import { useUser } from '@/firebase';
import { UserMenu } from '@/components/user-menu';
import { SplashScreen } from '@/components/splash-screen';


const navItems = [
  { href: '/', label: 'Home', icon: Home, protected: false },
  { href: '/ai-generator', label: 'Create', icon: Upload, protected: true },
  { href: '/library', label: 'Library', icon: LayoutGrid, protected: true },
  { href: '/performance', label: 'Performance', icon: Trophy, protected: true },
];

const mainAppRoutes = ['/', '/library', '/performance', '/ai-generator', '/create-quiz-from-topic', '/profile', '/notifications', '/settings'];


function PageHeader() {
  const pathname = usePathname();
  const isAuthPage = AUTH_PAGES.includes(pathname);
  const showHeader = !mainAppRoutes.includes(pathname) && !isAuthPage

  if (!showHeader) return null;
  
  return (
    <header className={cn('sticky top-0 z-20 flex h-14 items-center justify-between gap-4 border-b bg-background/80 px-4 backdrop-blur-sm md:px-6')}>
      <div className="flex items-center gap-2">
        <Link href="/" className="flex items-center gap-2">
          <Icons.logo className="size-6 text-primary" />
          <span className="font-semibold">LearnBot AI</span>
        </Link>
      </div>
      <div className="flex items-center gap-4 ml-auto">
        <UserMenu />
      </div>
    </header>
  );
}

const BottomNavItem = ({
  href,
  icon: Icon,
  label,
}: {
  href: string
  icon: React.ElementType
  label: string
}) => {
  const pathname = usePathname()
  const isActive = pathname === href || 
                   (href === '/library' && pathname.startsWith('/library')) ||
                   (href === '/profile' && pathname.startsWith('/profile')) ||
                   (href === '/settings' && pathname.startsWith('/settings')) ||
                   (href === '/ai-generator' && (pathname.startsWith('/summarization') || pathname.startsWith('/generate-quiz') || pathname.startsWith('/generate-flashcards') || pathname.startsWith('/create-quiz-from-topic')))
  return (
    <Link href={href} className="flex flex-col items-center gap-1 flex-1">
      <div
        className={cn(
          'p-3 rounded-lg transition-colors',
          isActive ? 'bg-primary/10' : 'bg-transparent'
        )}
      >
        <Icon className={cn('h-6 w-6', isActive ? 'text-primary' : 'text-muted-foreground')} />
      </div>
      <span
        className={cn(
          'text-xs transition-colors',
          isActive ? 'text-primary font-bold' : 'text-muted-foreground'
        )}
      >
        {label}
      </span>
    </Link>
  )
}

function BottomNav() {
    const { user, isUserLoading } = useUser();
    const pathname = usePathname();
    const showBottomNav = mainAppRoutes.includes(pathname);

    const filteredNavItems = navItems.filter(item => {
        if (item.protected) {
          return !isUserLoading && user;
        }
        return true;
      });
    
    if (!showBottomNav) return null;

    return (
        <footer className="fixed bottom-0 left-0 right-0 bg-background/80 backdrop-blur-sm border-t p-2 z-30">
            <div className="flex justify-around items-start max-w-md mx-auto">
                {filteredNavItems.map(item => (
                    <BottomNavItem key={item.href} href={item.href} icon={item.icon} label={item.label} />
                ))}
            </div>
        </footer>
    )
}

const AUTH_PAGES = ['/login', '/signup']

export function MainLayout({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useUser()
  const pathname = usePathname()
  const router = useRouter()
  const [isAppLoading, setIsAppLoading] = React.useState(true);

  React.useEffect(() => {
    if (!isUserLoading) {
      // Simulate app loading time for splash screen
      const timer = setTimeout(() => setIsAppLoading(false), 1500); 
      return () => clearTimeout(timer);
    }
  }, [isUserLoading]);

  React.useEffect(() => {
    if (isAppLoading) return; // Don't run auth checks while app is "loading"

    const isAuthPage = AUTH_PAGES.includes(pathname);

    if (user && isAuthPage) {
      router.replace('/'); // Redirect logged-in users from auth pages
    }

    if (!user && !isAuthPage && navItems.find(item => item.href === pathname || pathname.startsWith(item.href + '/'))?.protected) {
      router.replace('/login'); // Redirect non-logged-in users from protected pages
    }
  }, [user, isUserLoading, isAppLoading, pathname, router]);

  if (isAppLoading || (isUserLoading && !AUTH_PAGES.includes(pathname))) {
    return <SplashScreen />;
  }

  const isAuthPage = AUTH_PAGES.includes(pathname);
  if (isAuthPage) {
    return <>{children}</>;
  }

  const showBottomNav = mainAppRoutes.includes(pathname);
  const mainPadding = showBottomNav ? 'pb-24' : 'pb-8';

  return (
      <div className="flex flex-col min-h-screen">
        <PageHeader />
        <main className={cn('flex-1', mainPadding)}>
          {children}
        </main>
        <BottomNav />
      </div>
  );
}
