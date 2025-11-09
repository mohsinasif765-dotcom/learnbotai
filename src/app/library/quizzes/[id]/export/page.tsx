'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { createRoot } from 'react-dom/client';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { Quiz } from '@/lib/types';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Loader2, Download, Image as ImageIcon, ArrowLeft, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useDropzone } from 'react-dropzone';

// PDF Component
const QuizPDF = ({ quiz, instituteName, logo }: { quiz: Quiz, instituteName: string, logo: string | null }) => (
    <div className="p-10 bg-white text-black font-sans" style={{ width: '210mm', minHeight: '297mm' }}>
        {/* Test Paper Section */}
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-gray-300">
            <div className='flex items-center gap-4'>
                {logo && <img src={logo} alt="Logo" className="h-16 w-16 object-contain" />}
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">{instituteName || quiz.title}</h1>
                    <p className="text-lg text-gray-600">Test Paper: {quiz.title}</p>
                </div>
            </div>
            <div className="text-right text-md text-gray-600 space-y-2">
                <p>Name: _________________________</p>
                <p>Score: _________________________</p>
            </div>
        </div>
        <div className="space-y-6">
            {quiz.questions.map((q, index) => (
                <div key={q.id} className="break-inside-avoid">
                    <p className="font-semibold text-xl text-gray-800 mb-2">{index + 1}. {q.question}</p>
                    <div className="space-y-1 pl-6 grid grid-cols-2 gap-x-8">
                        {q.options.map((opt, i) => <p key={i}>({String.fromCharCode(97 + i)}) {opt}</p>)}
                    </div>
                </div>
            ))}
        </div>
        
        {/* Answer Key Section - on a new page */}
        <div className="mt-16 pt-10 border-t-4 border-dashed border-gray-400" style={{pageBreakBefore: 'always'}}>
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-gray-300">
                <div className='flex items-center gap-4'>
                    {logo && <img src={logo} alt="Logo" className="h-16 w-16 object-contain" />}
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800">{instituteName || quiz.title}</h1>
                        <p className="text-lg text-gray-600">Answer Key</p>
                    </div>
                </div>
                 <p className="text-md text-gray-500">Generated on {new Date().toLocaleDateString()}</p>
            </div>
            <div className="space-y-4">
                 {quiz.questions.map((q, index) => (
                    <div key={q.id} className="flex items-start gap-4 text-lg">
                        <p className="font-bold text-gray-800">{index + 1}.</p>
                        <p className="text-green-700 font-semibold">{q.answer}</p>
                    </div>
                ))}
            </div>
        </div>
    </div>
);


export default function ExportQuizPage() {
    const params = useParams();
    const router = useRouter();
    const quizId = params.id as string;
    const { toast } = useToast();

    const [quizzes] = useLocalStorage<Quiz[]>('quizzes', []);
    const [quiz, setQuiz] = useState<Quiz | null>(null);
    const [isExporting, setIsExporting] = useState(false);
    
    const [instituteName, setInstituteName] = useState('');
    const [logo, setLogo] = useState<File | null>(null);
    const [logoPreview, setLogoPreview] = useState<string | null>(null);

    useEffect(() => {
        const foundQuiz = quizzes.find((q) => q.id === quizId);
        if (foundQuiz) {
            setQuiz(foundQuiz);
        } else if (quizzes.length > 0) {
            router.push('/library');
        }
    }, [quizId, quizzes, router]);

    const onDrop = useCallback((acceptedFiles: File[]) => {
        if (acceptedFiles.length > 0) {
            const file = acceptedFiles[0];
            setLogo(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setLogoPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { 'image/*': ['.jpeg', '.png', '.jpg'] },
        multiple: false,
    });

    const generatePdf = async () => {
        if (!quiz) return;
        setIsExporting(true);
        toast({ title: 'Generating PDF...', description: 'Please wait, this may take a moment.' });

        const pdfContainer = document.createElement('div');
        pdfContainer.style.position = 'absolute';
        pdfContainer.style.left = '-9999px';
        document.body.appendChild(pdfContainer);

        const root = createRoot(pdfContainer);
        root.render(<QuizPDF quiz={quiz} instituteName={instituteName} logo={logoPreview} />);

        await new Promise(resolve => setTimeout(resolve, 500));

        const pdfContentElement = pdfContainer.firstChild as HTMLElement;
        if (!pdfContentElement) {
            setIsExporting(false);
            toast({ title: 'Error', description: 'Could not create PDF content.', variant: 'destructive'});
            document.body.removeChild(pdfContainer);
            return;
        }

        try {
            const canvas = await html2canvas(pdfContentElement, {
                scale: 2,
                useCORS: true,
                logging: false,
                windowWidth: 210 * 4, // A4 width in mm * scale
                windowHeight: 297 * 4, // A4 height in mm * scale
            });

            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();
            
            const imgRatio = canvas.width / canvas.height;
            const pdfRatio = pdfWidth / pdfHeight;

            let imgWidth, imgHeight;
            if (imgRatio > pdfRatio) {
                imgWidth = pdfWidth;
                imgHeight = pdfWidth / imgRatio;
            } else {
                imgHeight = pdfHeight;
                imgWidth = pdfHeight * imgRatio;
            }
            
            const totalPDFPages = Math.ceil(imgHeight / pdfHeight);
            let position = 0;

            pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
            
            for (let i = 1; i < totalPDFPages; i++) {
                pdf.addPage();
                pdf.addImage(imgData, 'PNG', 0, -(pdfHeight * i), imgWidth, imgHeight);
            }

            const fileName = `${quiz.title.replace(/\s/g, '_')}_Export.pdf`;
            pdf.save(fileName);
            toast({ title: 'Export Complete!', description: `${fileName} has been downloaded.` });
        } catch (error) {
            console.error("PDF Generation failed", error);
            toast({ title: 'Export Failed', description: 'An error occurred during PDF generation.', variant: 'destructive'});
        } finally {
            root.unmount();
            document.body.removeChild(pdfContainer);
            setIsExporting(false);
        }
    };

    if (!quiz) {
        return (
            <div className="flex items-center justify-center min-h-[calc(100vh-theme(spacing.14))]">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="container mx-auto max-w-3xl py-8 md:py-12">
            <Card>
                <CardHeader>
                    <CardTitle className="text-2xl">Customize & Export Quiz</CardTitle>
                    <CardDescription>Add your branding before exporting the test paper and answer key for "{quiz.title}".</CardDescription>
                </CardHeader>
                <CardContent className="space-y-8">
                    <div className="space-y-2">
                        <Label htmlFor="institute-name" className="font-semibold">Institute Name (Optional)</Label>
                        <Input
                            id="institute-name"
                            placeholder="e.g., LearnBot Academy"
                            value={instituteName}
                            onChange={(e) => setInstituteName(e.target.value)}
                            disabled={isExporting}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label className="font-semibold">Institute Logo (Optional)</Label>
                        <div {...getRootProps()} className={cn("flex justify-center items-center p-8 border-2 border-dashed rounded-lg cursor-pointer transition-colors", 
                            isDragActive ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/50'
                        )}>
                            <input {...getInputProps()} disabled={isExporting} />
                            {logoPreview ? (
                                <img src={logoPreview} alt="Logo Preview" className="max-h-24 object-contain" />
                            ) : (
                                <div className="text-center text-muted-foreground">
                                    <ImageIcon className="mx-auto h-10 w-10 mb-2" />
                                    <p className="font-medium">Drag & drop your logo here</p>
                                    <p className="text-sm">or click to select a file</p>
                                </div>
                            )}
                        </div>
                        {logoPreview && (
                             <Button variant="link" size="sm" onClick={() => { setLogo(null); setLogoPreview(null); }} className="text-destructive" disabled={isExporting}>
                                <Trash2 className="mr-2 h-4 w-4" />
                                Remove Logo
                            </Button>
                        )}
                    </div>
                    
                    <Button onClick={generatePdf} disabled={isExporting} className="w-full" size="lg">
                        {isExporting ? (
                            <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating PDF...</>
                        ) : (
                            <><Download className="mr-2 h-4 w-4" /> Generate & Download PDF</>
                        )}
                    </Button>
                </CardContent>
            </Card>
            <div className="text-center mt-6">
                <Button variant="ghost" asChild>
                    <Link href={`/library/quizzes/${quizId}/details`}>
                        <ArrowLeft className="h-4 w-4 mr-2" /> Back to Quiz Details
                    </Link>
                </Button>
            </div>
        </div>
    );
}
