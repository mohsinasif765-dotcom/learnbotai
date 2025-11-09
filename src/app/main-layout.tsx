'use client'

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Home, Upload, CreditCard, User as UserIconNav, Trophy, LayoutGrid, BrainCircuit, FileText, HelpCircle, Bell, PanelLeft, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';
import { useUser, useFirestore, useMemoFirebase, updateDocumentNonBlocking, useDoc } from '@/firebase';
import { doc, serverTimestamp } from 'firebase/firestore'
import { UserMenu } from '@/components/user-menu';
import { SplashScreen } from '@/components/splash-screen';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useIsMobile } from '@/hooks/use-mobile';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useToast } from '@/hooks/use-toast';
import { differenceInHours } from 'date-fns';


const navItems = [
  { href: '/', label: 'Home', icon: Home, protected: false },
  { href: '/ai-generator', label: 'Create', icon: Upload, protected: true },
  { href: '/library', label: 'Library', icon: LayoutGrid, protected: true },
  { href: '/performance', label: 'Performance', icon: Trophy, protected: true },
  { href: '/billing', label: 'Billing', icon: CreditCard, protected: true },
];

const mainAppRoutes = ['/', '/library', '/performance', '/ai-generator', '/create-quiz-from-topic', '/profile', '/notifications', '/settings', '/billing'];


function PageHeader() {
  const pathname = usePathname();
  const isAuthPage = AUTH_PAGES.includes(pathname);
  const isMobile = useIsMobile();
  const showHeader = !isMobile && !isAuthPage && mainAppRoutes.includes(pathname);
  const showHeaderLegacy = !mainAppRoutes.includes(pathname) && !isAuthPage;

  if (isMobile) return null;
  if (!showHeaderLegacy) return null;
  if (!showHeader) return null;
  
  return (
    <header className={cn('sticky top-0 z-20 flex h-14 items-center justify-between gap-4 border-b bg-background/80 px-4 backdrop-blur-sm md:px-6')}>
      <div className="flex items-center gap-2">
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
    const isMobile = useIsMobile();
    const showBottomNav = mainAppRoutes.includes(pathname) && isMobile;

    const filteredNavItems = navItems.filter(item => {
        if (item.protected) {
          return !isUserLoading && user;
        }
        return true;
      });
    
    if (!showBottomNav) return null;

    return (
        <footer className="fixed bottom-0 left-0 right-0 bg-background/80 backdrop-blur-sm border-t p-2 z-30 md:hidden">
            <div className="flex justify-around items-start max-w-md mx-auto">
                {filteredNavItems.map(item => (
                    <BottomNavItem key={item.href} href={item.href} icon={item.icon} label={item.label} />
                ))}
            </div>
        </footer>
    )
}

const AUTH_PAGES = ['/login', '/signup'];

const Sidebar = () => {
    const { user, isUserLoading } = useUser();
    const [isCollapsed, setIsCollapsed] = useLocalStorage('sidebar-collapsed', false);

    const filteredNavItems = navItems.filter(item => {
        if (item.protected) {
          return !isUserLoading && user;
        }
        return true;
    });

    return (
        <div className={cn("relative hidden md:block border-r", isCollapsed ? "w-[72px]" : "w-64", "transition-all duration-300")}>
            <Button
                variant="ghost"
                size="icon"
                className="absolute top-4 -right-4 z-10 bg-background border"
                onClick={() => setIsCollapsed(!isCollapsed)}
            >
                <PanelLeft className={cn("h-4 w-4", isCollapsed && "transform rotate-180")} />
            </Button>
            <div className="flex items-center gap-2 p-4 border-b h-16">
                 <Icons.logo className={cn("size-6 text-primary transition-all", isCollapsed && "size-8")} />
                 {!isCollapsed && <span className="font-bold text-lg">LearnBot AI</span>}
            </div>
            <nav className="flex flex-col gap-2 p-2">
                 <TooltipProvider>
                    {filteredNavItems.map(item => (
                        <SidebarItem key={item.href} item={item} isCollapsed={isCollapsed} />
                    ))}
                 </TooltipProvider>
            </nav>
        </div>
    )
}

const SidebarItem = ({ item, isCollapsed }: { item: typeof navItems[0], isCollapsed: boolean }) => {
    const pathname = usePathname();
    const isActive = pathname === item.href || 
                     (item.href !== '/' && pathname.startsWith(item.href));

    const content = (
         <Link
            href={item.href}
            className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 transition-all",
                isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted"
            )}
        >
            <item.icon className="h-5 w-5" />
            {!isCollapsed && <span className="font-medium">{item.label}</span>}
        </Link>
    );

    if (isCollapsed) {
        return (
            <Tooltip delayDuration={0}>
                <TooltipTrigger asChild>
                    {content}
                </TooltipTrigger>
                <TooltipContent side="right">
                    <p>{item.label}</p>
                </TooltipContent>
            </Tooltip>
        );
    }
    return content;
}

const MobileHeader = () => {
    const { user, isUserLoading } = useUser();
    const pathname = usePathname();
    const isMobile = useIsMobile();
    const showHeader = mainAppRoutes.includes(pathname) && isMobile;

    if (!showHeader) return null;
    
    const filteredNavItems = navItems.filter(item => {
        if (item.protected) {
          return !isUserLoading && user;
        }
        return true;
      });

    return (
        <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6 md:hidden">
             <Sheet>
                <SheetTrigger asChild>
                    <Button size="icon" variant="outline" className="sm:hidden">
                        <Menu className="h-5 w-5" />
                        <span className="sr-only">Toggle Menu</span>
                    </Button>
                </SheetTrigger>
                <SheetContent side="left" className="sm:max-w-xs">
                    <nav className="grid gap-6 text-lg font-medium">
                        <Link
                            href="#"
                            className="group flex h-10 w-10 shrink-0 items-center justify-center gap-2 rounded-full bg-primary text-lg font-semibold text-primary-foreground md:text-base"
                        >
                            <Icons.logo className="h-5 w-5 transition-all group-hover:scale-110" />
                            <span className="sr-only">LearnBot AI</span>
                        </Link>
                        {filteredNavItems.map(item => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className="flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground"
                            >
                                <item.icon className="h-5 w-5" />
                                {item.label}
                            </Link>
                        ))}
                    </nav>
                </SheetContent>
            </Sheet>
            <div className="flex items-center gap-2 ml-auto">
                <UserMenu />
            </div>
        </header>
    );
}


export function MainLayout({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useUser()
  const pathname = usePathname()
  const router = useRouter()
  const [isAppLoading, setIsAppLoading] = React.useState(true);
  const isMobile = useIsMobile();
  const firestore = useFirestore();
  const { toast } = useToast();

  const userDocRef = useMemoFirebase(() => user ? doc(firestore, 'users', user.uid) : null, [firestore, user]);
  const { data: userData } = useDoc(userDocRef);

  React.useEffect(() => {
    if (!isUserLoading) {
      const timer = setTimeout(() => setIsAppLoading(false), 1500); 
      return () => clearTimeout(timer);
    }
  }, [isUserLoading]);

  React.useEffect(() => {
    if (isAppLoading) return;

    const isAuthPage = AUTH_PAGES.includes(pathname);

    if (user && isAuthPage) {
      router.replace('/');
    }

    if (!user && !isAuthPage && navItems.find(item => item.href === pathname || (item.href !== '/' && pathname.startsWith(item.href)))?.protected) {
      router.replace('/login');
    }
  }, [user, isUserLoading, isAppLoading, pathname, router]);

  React.useEffect(() => {
    if (userData && userDocRef) {
      const now = new Date();
      const lastAwarded = userData.lastCreditAwardedAt ? new Date(userData.lastCreditAwardedAt) : null;
      
      if (!lastAwarded || differenceInHours(now, lastAwarded) >= 24) {
        const newCredits = (userData.credits || 0) + 10;
        updateDocumentNonBlocking(userDocRef, {
          credits: newCredits,
          lastCreditAwardedAt: now.toISOString(),
          lastModified: serverTimestamp(),
        });
        toast({
          title: "Daily Bonus!",
          description: "You've received 10 free credits for today.",
        });
      }
    }
  }, [userData, userDocRef, toast]);


  if (isAppLoading || (isUserLoading && !AUTH_PAGES.includes(pathname))) {
    return <SplashScreen />;
  }

  const isAuthPage = AUTH_PAGES.includes(pathname);
  if (isAuthPage) {
    return <>{children}</>;
  }

  const showBottomNav = mainAppRoutes.includes(pathname) && isMobile;
  const mainPadding = showBottomNav ? 'pb-24' : 'pb-8';

  return (
      <div className="flex min-h-screen w-full bg-muted/40">
        <Sidebar />
        <div className="flex flex-col flex-1">
            <MobileHeader />
            <PageHeader />
            <main className={cn('flex-1 p-4 sm:p-6', mainPadding)}>
              {children}
            </main>
        </div>
        <BottomNav />
      </div>
  );
}
