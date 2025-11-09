'use client';

import { useUser, useDoc, useMemoFirebase } from '@/firebase';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, CreditCard, Gem, Loader2, Sparkles, Zap, Rocket, Gift } from 'lucide-react';
import { useFirestore } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { format } from 'date-fns';
import { Progress } from '@/components/ui/progress';

const plans = [
     {
        name: 'Free',
        price: '$0',
        credits: '10 / day',
        description: 'Get a daily bonus to keep learning.',
        features: ['10 free credits daily', 'Basic access'],
        icon: Gift,
        isFree: true
    },
    {
        name: 'Hobbyist',
        price: '$3.99',
        credits: 500,
        description: 'Perfect for trying out the features.',
        features: ['500 credits', 'Standard access'],
        icon: Sparkles
    },
    {
        name: 'Student',
        price: '$8.99',
        credits: 1200,
        description: 'For students and frequent learners.',
        features: ['1,200 credits', 'Priority access', 'Priority support'],
        popular: true,
        icon: Gem
    },
    {
        name: 'Standard',
        price: '$18.99',
        credits: 2500,
        description: 'Ideal for regular use.',
        features: ['2,500 credits', 'Standard access', 'Email support'],
        icon: Zap
    },
    {
        name: 'Pro',
        price: '$32.99',
        credits: 5000,
        description: 'For power users and professionals.',
        features: ['5,000 credits', 'Highest priority', '24/7 support'],
        icon: Rocket
    }
];

const transactionHistory = [
    { id: 1, date: new Date(), description: 'Initial credit grant', amount: '+10 credits' },
    { id: 2, date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), description: 'Generated a quiz', amount: '-1 credit' },
    { id: 3, date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), description: 'Generated flashcards', amount: '-2 credits' },
    { id: 4, date: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000), description: 'Generated a summary', amount: '-1 credit' },
];

export default function BillingPage() {
    const { user, isUserLoading } = useUser();
    const firestore = useFirestore();
    const { toast } = useToast();

    const userDocRef = useMemoFirebase(() => {
        if (!user) return null;
        return doc(firestore, 'users', user.uid);
    }, [firestore, user]);

    const { data: userData, isLoading: isUserDataLoading } = useDoc(userDocRef);

    const handlePurchase = (planName: string) => {
        toast({
            title: "Coming Soon!",
            description: `The ability to purchase the ${planName} plan is not yet implemented.`,
        })
    }

    const isLoading = isUserLoading || isUserDataLoading;
    const currentCredits = userData?.credits ?? 0;

    return (
        <div className="container mx-auto max-w-6xl py-8 md:py-12">
            <div className="space-y-4 mb-8">
                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl font-headline flex items-center gap-2">
                    <CreditCard className="w-8 h-8 text-primary" />
                    Billing & Credits
                </h1>
                <p className="text-muted-foreground md:text-lg">
                    Manage your credits and purchase new packages.
                </p>
            </div>
            
            <div className="grid gap-8 lg:grid-cols-3">
                <div className="lg:col-span-2 space-y-8">
                    {/* Balance card for mobile */}
                    <div className="lg:hidden">
                        <Card>
                            <CardHeader>
                                <CardTitle>Your Balance</CardTitle>
                            </CardHeader>
                            <CardContent className="text-center space-y-4">
                                {isLoading ? (
                                    <>
                                        <Skeleton className="h-12 w-3/4 mx-auto" />
                                        <Skeleton className="h-6 w-1/2 mx-auto" />
                                    </>
                                ) : (
                                    <>
                                        <p className="text-5xl font-bold tracking-tight text-primary">{currentCredits}</p>
                                        <p className="text-muted-foreground">Available Credits</p>
                                    </>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                     <Card>
                        <CardHeader>
                            <CardTitle>Credit Plans</CardTitle>
                            <CardDescription>Choose a package that fits your needs. Credits never expire.</CardDescription>
                        </CardHeader>
                        <CardContent className="grid md:grid-cols-2 gap-6">
                            {plans.map((plan) => (
                                <Card key={plan.name} className={`flex flex-col ${plan.popular ? 'border-primary shadow-lg' : ''}`}>
                                    {plan.popular && (
                                        <Badge className="absolute -top-3 right-4">POPULAR</Badge>
                                    )}
                                    <CardHeader className="items-center text-center">
                                        <div className="p-3 bg-primary/10 rounded-full mb-2">
                                            <plan.icon className="w-6 h-6 text-primary" />
                                        </div>
                                        <CardTitle>{plan.name}</CardTitle>
                                        <div className="flex items-baseline gap-2">
                                            <p className="text-3xl font-bold">{plan.price}</p>
                                            {!plan.isFree && <span className='text-muted-foreground'>/ {typeof plan.credits === 'number' ? plan.credits.toLocaleString() : plan.credits} credits</span>}
                                        </div>
                                        <CardDescription>{plan.description}</CardDescription>
                                    </CardHeader>
                                    <CardContent className="flex-1 space-y-4">
                                        <ul className="space-y-2 text-sm text-muted-foreground">
                                            {plan.features.map((feature, i) => (
                                                <li key={i} className="flex items-center gap-2">
                                                    <Check className="h-4 w-4 text-green-500" />
                                                    {feature}
                                                </li>
                                            ))}
                                        </ul>
                                    </CardContent>
                                    <CardFooter>
                                        <Button 
                                            className="w-full"
                                            variant={plan.popular ? 'default' : 'secondary'}
                                            onClick={() => handlePurchase(plan.name)}
                                            disabled={plan.isFree}
                                        >
                                            {plan.isFree ? 'Your Daily Plan' : 'Purchase Plan'}
                                        </Button>
                                    </CardFooter>
                                </Card>
                            ))}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Transaction History</CardTitle>
                            <CardDescription>A log of your recent credit activity.</CardDescription>
                        </CardHeader>
                        <CardContent>
                             <Table>
                                <TableHeader>
                                    <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Description</TableHead>
                                    <TableHead className="text-right">Amount</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {transactionHistory.map(item => (
                                        <TableRow key={item.id}>
                                            <TableCell>{format(item.date, 'MMM d, yyyy')}</TableCell>
                                            <TableCell className="font-medium">{item.description}</TableCell>
                                            <TableCell className={`text-right font-semibold ${item.amount.startsWith('+') ? 'text-green-600' : 'text-destructive'}`}>
                                                {item.amount}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </div>

                <div className="hidden lg:block space-y-8">
                    <Card className="sticky top-24">
                        <CardHeader>
                            <CardTitle>Your Balance</CardTitle>
                            <CardDescription>Free Plan</CardDescription>
                        </CardHeader>
                        <CardContent className="text-center space-y-4">
                             {isLoading ? (
                                <>
                                    <Skeleton className="h-12 w-3/4 mx-auto" />
                                    <Skeleton className="h-4 w-1/2 mx-auto" />
                                    <Skeleton className="h-2 w-full mx-auto" />
                                </>
                            ) : (
                                <>
                                    <p className="text-5xl font-bold tracking-tight text-primary">{currentCredits}</p>
                                    <p className="text-muted-foreground">Available Credits</p>
                                    <Progress value={currentCredits} max={10} className="w-full h-2" />
                                </>
                            )}
                        </CardContent>
                        <CardFooter>
                             <Button className="w-full" variant="secondary">
                                Add More Credits
                            </Button>
                        </CardFooter>
                    </Card>
                </div>
            </div>
        </div>
    );
}
