'use client'

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Bot, BrainCircuit, FilePlus, Home, LayoutGrid, LogIn, Trophy } from 'lucide-react';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarTrigger,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
  useSidebar,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';
import { useUser } from '@/firebase';
import { UserMenu } from './user-menu';

const navItems = [
  { href: '/', label: 'Home', icon: Home, protected: false },
  { href: '/quizzes', label: 'My Quizzes', icon: LayoutGrid, protected: true },
  { href: '/create-quiz', label: 'Create Quiz', icon: FilePlus, protected: true },
  { href: '/ai-generator', label: 'AI Generator', icon: Bot, protected: true },
  { href: '/performance', label: 'Performance', icon: Trophy, protected: true },
];

function AppSidebar() {
  const pathname = usePathname();
  const { isMobile } = useSidebar();
  const { user, isUserLoading } = useUser();

  const filteredNavItems = navItems.filter(item => {
    if (item.protected) {
      return !isUserLoading && user;
    }
    return true;
  });

  return (
    <Sidebar
      collapsible={isMobile ? 'offcanvas' : 'icon'}
      className="group-data-[variant=inset]:border-r-0"
      variant="inset"
    >
      <SidebarHeader className="h-14 p-2 flex items-center justify-between">
        <Button variant="ghost" className="h-fit p-2 flex items-center gap-2 group-data-[collapsible=icon]:w-full" asChild>
          <Link href="/">
            <Icons.logo className="size-6 text-primary" />
            <span className="text-base font-semibold group-data-[collapsible=icon]:hidden">
              LearnBot AI
            </span>
          </Link>
        </Button>
        <SidebarTrigger className="group-data-[collapsible=icon]:hidden" />
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {filteredNavItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname === item.href}
                tooltip={item.label}
              >
                <Link href={item.href}>
                  <item.icon />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
           {!user && !isUserLoading && (
            <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                isActive={pathname === '/login'}
                tooltip="Login"
              >
                <Link href="/login">
                  <LogIn />
                  <span>Login</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )}
        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
  );
}

function PageHeader() {
  const { isMobile } = useSidebar();
  return (
    <header className={cn('sticky top-0 z-20 flex h-14 items-center justify-between gap-4 border-b bg-background/80 px-4 backdrop-blur-sm md:px-6', { 'justify-end': !isMobile })}>
      {isMobile && (
        <div className="flex items-center gap-2">
          <SidebarTrigger />
          <Link href="/" className="flex items-center gap-2">
            <Icons.logo className="size-6 text-primary" />
            <span className="font-semibold">LearnBot AI</span>
          </Link>
        </div>
      )}
      <div className="flex items-center gap-4 ml-auto">
        <UserMenu />
      </div>
    </header>
  );
}

const AUTH_PAGES = ['/login', '/signup']

export function MainLayout({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useUser()
  const pathname = usePathname()
  const router = useRouter()

  React.useEffect(() => {
    if (isUserLoading) return; // Wait until user is loaded

    const isAuthPage = AUTH_PAGES.includes(pathname);

    if (user && isAuthPage) {
      router.replace('/'); // Redirect logged-in users from auth pages
    }

    if (!user && !isAuthPage && navItems.find(item => item.href === pathname)?.protected) {
      router.replace('/login'); // Redirect non-logged-in users from protected pages
    }
  }, [user, isUserLoading, pathname, router]);


  // We read the cookie and set the default open state for the sidebar.
  // This is a client component, so we can use document.cookie.
  const [defaultOpen, setDefaultOpen] = React.useState(true);
  React.useEffect(() => {
    const cookie = document.cookie
      .split('; ')
      .find((row) => row.startsWith('sidebar_state='));
    if (cookie) {
      setDefaultOpen(cookie.split('=')[1] === 'true');
    }
  }, []);

  const isAuthPage = AUTH_PAGES.includes(pathname);
  if (isAuthPage) {
    return <>{children}</>;
  }

  if (isUserLoading) {
      return (
          <div className="flex h-screen items-center justify-center">
              <BrainCircuit className="h-12 w-12 animate-pulse text-primary" />
          </div>
      )
  }

  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <AppSidebar />
      <SidebarInset className="flex flex-col">
        <PageHeader />
        <div className="flex-1 overflow-y-auto">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
