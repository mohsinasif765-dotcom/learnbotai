'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Bot, Loader2, UploadCloud, File as FileIcon, X } from 'lucide-react'
import { generateQuizFromTopic } from '@/ai/flows/generate-quiz-from-topic'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'
import { useDropzone } from 'react-dropzone'
import { cn } from '@/lib/utils'

export default function AiGeneratorPage() {
  const [file, setFile] = useState<File | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
      toast({
        title: "File Selected",
        description: `${acceptedFiles[0].name}`,
      })
    }
  }, [toast]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    // Add supported file types here, e.g.
    // accept: {
    //   'application/pdf': ['.pdf'],
    //   'video/mp4': ['.mp4'],
    //   'audio/mpeg': ['.mp3'],
    // }
  });

  const handleGenerateQuiz = async () => {
    if (!file) {
      toast({
        title: 'File required',
        description: 'Please upload a file to generate a quiz.',
        variant: 'destructive',
      })
      return
    }
    
    // This is a placeholder. The AI flow needs to be updated to handle file content.
    // For now, we'll just use the file name as the topic.
    const topic = file.name.replace(/\.[^/.]+$/, "") // remove file extension

    try {
      setIsGenerating(true)
      // TODO: Replace with a new flow that accepts file content
      const { quiz } = await generateQuizFromTopic({ topic: `Content of ${topic}` })
      const quizData = {
        title: quiz.title,
        questions: quiz.questions.map(q => ({ ...q, id: crypto.randomUUID() })),
      }
      
      const encodedQuiz = btoa(JSON.stringify(quizData));
      router.push(`/create-quiz?ai-generated=${encodedQuiz}`)
    } catch (error) {
      console.error('Failed to generate quiz:', error)
      toast({
        title: 'Generation Failed',
        description: 'The AI failed to generate a quiz from this file. Please try another one.',
        variant: 'destructive',
      })
    } finally {
      setIsGenerating(false)
    }
  }
  
  const removeFile = () => {
    setFile(null);
  }

  return (
    <div className="container mx-auto max-w-4xl py-8 md:py-12">
      <div className="space-y-4 text-center">
        <UploadCloud className="mx-auto h-12 w-12 text-primary" />
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl font-headline">Upload Your Content</h1>
        <p className="text-muted-foreground md:text-lg">
          Let our AI create a quiz from your study materials. Upload a file to get started.
        </p>
      </div>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Upload File</CardTitle>
          <CardDescription>Upload your learning material and let AI create a personalized quiz for you.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!file ? (
            <div 
              {...getRootProps()} 
              className={cn(
                "flex flex-col items-center justify-center p-12 border-2 border-dashed rounded-lg cursor-pointer text-muted-foreground transition-colors",
                isDragActive ? "border-primary bg-primary/10" : "border-border hover:border-primary/50"
              )}
            >
              <input {...getInputProps()} />
              <UploadCloud className="h-8 w-8 mb-2"/>
              {isDragActive ? (
                <p>Drop the file here ...</p>
              ) : (
                <p>Drag & drop a file here, or click to select a file</p>
              )}
               <p className="text-xs mt-2">(PDF, Video, Audio)</p>
            </div>
          ) : (
            <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/30">
              <div className='flex items-center gap-3'>
                <FileIcon className="h-6 w-6 text-primary"/>
                <span className="font-medium truncate">{file.name}</span>
              </div>
              <Button variant="ghost" size="icon" onClick={removeFile}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          )}

          <div className="flex justify-end">
             <Button onClick={handleGenerateQuiz} disabled={isGenerating || !file} size="lg">
              {isGenerating ? <Loader2 className="animate-spin" /> : <Bot className="mr-2" />}
              Generate Quiz
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
