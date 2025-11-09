'use client'

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel"
import { Button } from '@/components/ui/button'
import { useOnboarding } from './onboarding-provider'
import { useEffect, useState } from 'react'
import { BrainCircuit, File, Layers, Target } from 'lucide-react'
import { Card, CardContent } from './ui/card'
import Image from 'next/image'

const onboardingSteps = [
  {
    icon: BrainCircuit,
    title: 'Welcome to LearnBot AI!',
    description: 'Your personal AI-powered learning assistant. Let\'s quickly go over what you can do.',
    image: '/onboarding-1.png'
  },
  {
    icon: File,
    title: 'Generate from Content',
    description: 'Upload your documents, notes, or any text-based file, and let our AI create summaries, flashcards, or quizzes for you in seconds.',
    image: '/onboarding-2.png'
  },
  {
    icon: Target,
    title: 'Create from a Topic',
    description: 'Don\'t have a file? No problem. Just provide a topic, and our AI will generate a challenging quiz to test your knowledge.',
    image: '/onboarding-3.png'
  },
  {
    icon: Layers,
    title: 'Study & Track Your Progress',
    description: 'Review your generated content in your personal library and see how you improve over time on the performance dashboard.',
    image: '/onboarding-4.png'
  },
]

export function OnboardingModal() {
  const { showOnboarding, completeOnboarding } = useOnboarding()
  const [api, setApi] = useState<CarouselApi>()
  const [current, setCurrent] = useState(0)
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!api) return
    setCount(api.scrollSnapList().length)
    setCurrent(api.selectedScrollSnap() + 1)
    api.on("select", () => {
      setCurrent(api.selectedScrollSnap() + 1)
    })
  }, [api])

  const isLastStep = current === count;

  return (
    <Dialog open={showOnboarding}>
      <DialogContent className="sm:max-w-md" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="text-center text-2xl font-bold">
            Welcome to LearnBot AI
          </DialogTitle>
        </DialogHeader>

        <Carousel setApi={setApi} className="w-full">
          <CarouselContent>
            {onboardingSteps.map((step, index) => (
              <CarouselItem key={index}>
                <div className="p-1">
                  <Card>
                    <CardContent className="flex aspect-video items-center justify-center p-6 text-center flex-col gap-4">
                       <div className='p-3 rounded-full bg-primary/10'>
                         <step.icon className="w-10 h-10 text-primary" />
                       </div>
                       <h3 className='text-xl font-semibold'>{step.title}</h3>
                       <p className='text-muted-foreground'>{step.description}</p>
                    </CardContent>
                  </Card>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>

        <div className="flex items-center justify-center gap-2">
            {Array.from({ length: count }).map((_, i) => (
                <div key={i} className={`h-2 w-2 rounded-full transition-all ${i + 1 === current ? 'w-4 bg-primary' : 'bg-muted'}`} />
            ))}
        </div>


        <DialogFooter>
          <Button 
            onClick={completeOnboarding} 
            className="w-full"
            size="lg"
          >
            {isLastStep ? 'Get Started' : 'Skip'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
