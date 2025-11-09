'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { OnboardingModal } from './onboarding-modal';

interface OnboardingContextType {
  showOnboarding: boolean;
  completeOnboarding: () => void;
}

const OnboardingContext = createContext<OnboardingContextType | undefined>(undefined);

export function useOnboarding() {
  const context = useContext(OnboardingContext);
  if (context === undefined) {
    throw new Error('useOnboarding must be used within an OnboardingProvider');
  }
  return context;
}

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [hasCompleted, setHasCompleted] = useLocalStorage('hasOnboarded', false);
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    // We need to wait for the client to mount before checking localStorage
    // to avoid hydration mismatch errors.
    setShowOnboarding(!hasCompleted);
  }, [hasCompleted]);
  
  const completeOnboarding = () => {
    setHasCompleted(true);
    setShowOnboarding(false);
  };

  const value = {
    showOnboarding,
    completeOnboarding,
  };

  return (
    <OnboardingContext.Provider value={value}>
      {children}
      <OnboardingModal />
    </OnboardingContext.Provider>
  );
}
