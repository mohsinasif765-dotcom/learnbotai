'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Bot, Loader2, UploadCloud, File as FileIcon, X, HelpCircle, Layers, FileText, Type, Video, Music } from 'lucide-react'
import { summarizeContent } from '@/ai/flows/summarize-content'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'
import { useDropzone } from 'react-dropzone'
import { cn } from '@/lib/utils'
import { useLocalStorage } from '@/hooks/use-local-storage'

const GenerationOptionCard = ({ icon, title, description, onClick, disabled = false, comingSoon = false, asLink = false, href = '#' }: {
  icon: React.ElementType,
  title: string,
  description: string,
  onClick?: () => void,
  disabled?: boolean,
  comingSoon?: boolean,
  asLink?: boolean,
  href?: string
}) => {
  const Icon = icon;
  
  const content = (
    <Card 
      className={cn(
        "text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-lg h-full",
        disabled ? "cursor-not-allowed opacity-60 hover:transform-none hover:shadow-none" : "cursor-pointer"
      )}
      onClick={() => !disabled && onClick && onClick()}
    >
      {comingSoon && <div className="absolute top-2 right-2 bg-accent text-accent-foreground text-xs font-semibold px-2 py-1 rounded-full">Soon</div>}
      <CardHeader className="items-center">
        <div className="p-3 rounded-full bg-primary/10">
          <Icon className="h-8 w-8 text-primary" />
        </div>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <CardDescription>{description}</CardDescription>
      </CardContent>
    </Card>
  );

  if (asLink) {
    return <Link href={disabled ? '#' : href} className={cn(disabled && "pointer-events-none")}>{content}</Link>;
  }

  return content;
}

export default function AiGeneratorPage() {
  const [file, setFile] = useState<File | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const router = useRouter()
  const { toast } = useToast()
  const [_, setFileContentForGeneration] = useLocalStorage<string | null>('fileContentForGeneration', null)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const selectedFile = acceptedFiles[0];
      
      // For non-text files, we can't process them yet.
      if (!selectedFile.type.startsWith('text/')) {
        toast({
          title: "File Type Not Supported Yet",
          description: `Processing for ${selectedFile.type} files is coming soon.`,
          variant: "destructive"
        })
        return;
      }

      setFile(selectedFile);
      toast({
        title: "File Selected",
        description: `${selectedFile.name}`,
      })
    }
  }, [toast]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    accept: {
      'text/plain': ['.txt'],
      'text/markdown': ['.md'],
      'application/pdf': ['.pdf'],
      'video/*': ['.mp4', '.mov', '.avi'],
      'audio/*': ['.mp3', '.wav', '.m4a']
    }
  });
  
  const handleGenerate = async (type: 'quiz' | 'summary' | 'flashcards') => {
    if (!file) {
      toast({ title: 'File required', description: 'Please upload a file first.', variant: 'destructive' })
      return
    }
    
    setIsGenerating(true)
    
    try {
      const fileContent = await file.text();
      const topic = file.name.replace(/\.[^/.]+$/, "");

      if (type === 'summary') {
        const result = await summarizeContent({ content: fileContent });
        const encodedSummary = btoa(JSON.stringify(result));
        router.push(`/summarization?data=${encodedSummary}`)
      } else if (type === 'flashcards') {
        setFileContentForGeneration(fileContent);
        router.push(`/generate-flashcards?topic=${encodeURIComponent(topic)}`);
      } else if (type === 'quiz') {
        setFileContentForGeneration(fileContent);
        router.push(`/generate-quiz?topic=${encodeURIComponent(topic)}`);
      }
    } catch (error) {
      console.error(`Failed to generate ${type}:`, error)
      toast({
        title: 'Generation Failed',
        description: `An error occurred while preparing for generation. Please try again.`,
        variant: 'destructive',
      })
    } finally {
      // For summary, navigation happens, so we don't want to turn off loading state here
      if (type !== 'summary' && type !== 'flashcards' && type !== 'quiz') {
        setIsGenerating(false)
      }
    }
  }
  
  const removeFile = () => {
    setFile(null);
  }

  const getFileIcon = (fileType: string | undefined) => {
    if (!fileType) return FileIcon;
    if (fileType.startsWith('video/')) return Video;
    if (fileType.startsWith('audio/')) return Music;
    return FileIcon;
  }

  const FileDisplayIcon = getFileIcon(file?.type);

  return (
    <div className="container mx-auto max-w-4xl py-8 md:py-12">
      <div className="space-y-4 text-center">
        <Bot className="mx-auto h-12 w-12 text-primary" />
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl font-headline">Create with AI</h1>
        <p className="text-muted-foreground md:text-lg">
          Choose a generation method to create your learning materials.
        </p>
      </div>

      <div className='mt-8 space-y-8'>
        <Card>
            <CardHeader>
              <div className='flex items-center gap-4'>
                <UploadCloud className="h-8 w-8 text-primary" />
                <div>
                    <CardTitle>From a File</CardTitle>
                    <CardDescription>Upload your learning material and choose what you want to generate.</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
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
                    <p>Drop a file here ...</p>
                  ) : (
                    <p>Drag & drop a file here, or click to select a file</p>
                  )}
                  <p className="text-xs mt-2">(.txt, .md, .pdf, .mp4, .mp3, etc.)</p>
                </div>
              ) : (
                <div className="space-y-6">
                    <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/30">
                      <div className='flex items-center gap-3'>
                        <FileDisplayIcon className="h-6 w-6 text-primary"/>
                        <span className="font-medium truncate">{file.name}</span>
                      </div>
                      <Button variant="ghost" size="icon" onClick={removeFile} disabled={isGenerating}>
                        <X className="h-4 w-4" />
                      </Button>
                    </div>

                    <div>
                        <h3 className="text-lg font-semibold text-center mb-4">What would you like to generate?</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <GenerationOptionCard 
                                icon={FileText}
                                title="Summarization"
                                description="Get a concise summary of the key points."
                                onClick={() => handleGenerate('summary')}
                                disabled={isGenerating}
                            />
                            <GenerationOptionCard 
                                icon={Layers}
                                title="Flashcards"
                                description="Create a set of flashcards for active recall."
                                onClick={() => handleGenerate('flashcards')}
                                disabled={isGenerating}
                            />
                            <GenerationOptionCard 
                                icon={HelpCircle}
                                title="Quiz"
                                description="Test your knowledge with a multiple-choice quiz."
                                onClick={() => handleGenerate('quiz')}
                                disabled={isGenerating}
                            />
                        </div>
                    </div>

                    {isGenerating && (
                        <div className="flex items-center justify-center gap-2 text-muted-foreground">
                            <Loader2 className="h-5 w-5 animate-spin" />
                            <span>Preparing for generation...</span>
                        </div>
                    )}
                </div>
              )}
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <div className='flex items-center gap-4'>
                    <Type className="h-8 w-8 text-primary" />
                    <div>
                        <CardTitle>From a Topic or Media</CardTitle>
                        <CardDescription>Just provide a topic or media and let the AI do the rest.</CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <GenerationOptionCard 
                        icon={HelpCircle}
                        title="Quiz from Topic"
                        description="Generate a quiz by simply providing a topic."
                        asLink={true}
                        href="/create-quiz-from-topic"
                    />
                     <GenerationOptionCard 
                        icon={Video}
                        title="Quiz from Video"
                        description="Upload a video and generate a quiz."
                        comingSoon
                        disabled
                    />
                    <GenerationOptionCard 
                        icon={Music}
                        title="Quiz from Audio"
                        description="Upload audio and generate a quiz."
                        comingSoon
                        disabled
                    />
                </div>
            </CardContent>
        </Card>
      </div>
    </div>
  )
}

    