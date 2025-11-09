'use client'

import { useSearchParams } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useEffect, useState } from 'react'
import { FileText, Lightbulb } from 'lucide-react'

type SummaryData = {
  title: string;
  summary: string;
  keyPoints: string[];
}

export default function SummarizationPage() {
  const searchParams = useSearchParams()
  const [data, setData] = useState<SummaryData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const encodedData = searchParams.get('data');
    if (encodedData) {
      try {
        const decoded = JSON.parse(atob(encodedData));
        setData(decoded);
      } catch (e) {
        console.error("Failed to parse summary data", e);
        setError("Could not load the generated summary. The data appears to be corrupted.");
      }
    } else {
        setError("No summary data was found. Please generate a summary first.");
    }
  }, [searchParams]);

  if (error) {
      return (
          <div className="container mx-auto max-w-3xl py-8 md:py-12">
              <Card className="text-center">
                  <CardHeader>
                      <CardTitle className="text-destructive">Error</CardTitle>
                  </CardHeader>
                  <CardContent>
                      <p>{error}</p>
                  </CardContent>
              </Card>
          </div>
      )
  }

  if (!data) {
    return (
        <div className="container mx-auto max-w-3xl py-8 md:py-12 text-center">
            <p>Loading summary...</p>
        </div>
    )
  }

  return (
    <div className="container mx-auto max-w-3xl py-8 md:py-12">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 rounded-full bg-primary/10">
                <FileText className="h-6 w-6 text-primary" />
            </div>
            <CardTitle className="text-3xl font-bold tracking-tight">{data.title}</CardTitle>
          </div>
          <CardDescription className="text-lg">A concise overview of the document's content.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="text-xl font-semibold mb-2">Summary</h3>
            <p className="text-muted-foreground leading-relaxed">{data.summary}</p>
          </div>
          
          <div>
            <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-amber-500" />
              Key Points
            </h3>
            <ul className="space-y-3 list-disc pl-5 text-muted-foreground">
              {data.keyPoints.map((point, index) => (
                <li key={index} className="leading-relaxed">{point}</li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
