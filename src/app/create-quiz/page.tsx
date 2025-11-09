'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter, useSearchParams } from 'next/navigation'
import { useFieldArray, useForm } from 'react-hook-form'
import { z } from 'zod'
import { FilePlus, PlusCircle, Save, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { useLocalStorage } from '@/hooks/use-local-storage'
import { Quiz } from '@/lib/types'
import { useToast } from '@/hooks/use-toast'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { useEffect, useState } from 'react'

const questionSchema = z.object({
  id: z.string(),
  question: z.string().min(1, 'Question text is required.'),
  options: z.array(z.string().min(1, 'Option text cannot be empty.')).min(2, 'At least two options are required.'),
  answer: z.string().min(1, 'A correct answer must be selected.'),
})

const quizSchema = z.object({
  title: z.string().min(1, 'Quiz title is required.'),
  questions: z.array(questionSchema).min(1, 'At least one question is required.'),
})

type QuizFormData = z.infer<typeof quizSchema>

export default function CreateQuizPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { toast } = useToast()
  const [quizzes, setQuizzes] = useLocalStorage<Quiz[]>('quizzes', [])
  const [quizIdToEdit, setQuizIdToEdit] = useState<string | null>(null)
  
  const getInitialData = (): QuizFormData => {
    const aiParam = searchParams.get('ai-generated')
    if (aiParam) {
      try {
        const decoded = JSON.parse(atob(aiParam))
        return {
          title: decoded.title || '',
          questions: decoded.questions?.map((q: any) => ({
            id: q.id || crypto.randomUUID(),
            question: q.question || '',
            options: q.options || ['', ''],
            answer: q.answer || '',
          })) || [],
        };
      } catch (error) {
        console.error("Failed to parse AI generated quiz", error)
        toast({ title: "Error", description: "Could not load AI-generated quiz data.", variant: "destructive" })
      }
    }

    const editId = searchParams.get('id');
    if (editId) {
      const quizToEdit = quizzes.find((q) => q.id === editId)
      if (quizToEdit) {
        setQuizIdToEdit(editId)
        return quizToEdit
      }
    }

    return {
      title: '',
      questions: [
        { id: crypto.randomUUID(), question: '', options: ['', '', '', ''], answer: '' },
      ],
    }
  }

  const form = useForm<QuizFormData>({
    resolver: zodResolver(quizSchema),
    defaultValues: getInitialData(),
    mode: 'onChange'
  })

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'questions',
  })

  useEffect(() => {
    // This effect ensures the form is populated when navigating between create/edit/ai-gen modes
    form.reset(getInitialData())
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams])


  function onSubmit(data: QuizFormData) {
    if (quizIdToEdit) {
      setQuizzes((prev) =>
        prev.map((q) => (q.id === quizIdToEdit ? { ...data, id: quizIdToEdit } : q))
      )
      toast({ title: 'Success!', description: 'Your quiz has been updated.' })
      router.push(`/library/quizzes/${quizIdToEdit}/details`)
    } else {
      const newQuiz: Quiz = { ...data, id: crypto.randomUUID() }
      setQuizzes((prev) => [...prev, newQuiz])
      toast({ title: 'Success!', description: 'Your new quiz has been created.' })
      router.push('/library')
    }
  }
  
  return (
    <div className="container mx-auto max-w-4xl py-8 md:py-12">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FilePlus />
            {quizIdToEdit ? 'Edit Quiz' : 'Create a New Quiz'}
          </CardTitle>
          <CardDescription>
            {quizIdToEdit ? 'Modify the details of your existing quiz.' : 'Fill out the details below to create your quiz. You can also use our AI Generator for a head start.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-lg">Quiz Title</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., 'World Capitals Challenge'" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="space-y-6">
                {fields.map((field, questionIndex) => (
                  <Card key={field.id} className="p-4 bg-muted/30">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="font-semibold text-md">Question {questionIndex + 1}</h3>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => remove(questionIndex)}
                        disabled={fields.length <= 1}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Remove
                      </Button>
                    </div>
                    <div className="space-y-4">
                      <FormField
                        control={form.control}
                        name={`questions.${questionIndex}.question`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Question Text</FormLabel>
                            <FormControl>
                              <Input placeholder="What is the capital of France?" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name={`questions.${questionIndex}.answer`}
                        render={({ field }) => (
                          <FormItem className="space-y-3">
                            <FormLabel>Options (select the correct answer)</FormLabel>
                            <FormControl>
                              <RadioGroup
                                onValueChange={field.onChange}
                                defaultValue={field.value}
                                className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                              >
                                {form.getValues(`questions.${questionIndex}.options`).map((_, optionIndex) => (
                                  <FormField
                                    key={optionIndex}
                                    control={form.control}
                                    name={`questions.${questionIndex}.options.${optionIndex}`}
                                    render={({ field: optionField }) => (
                                      <FormItem className="flex items-center space-x-3 space-y-0">
                                        <FormControl>
                                          <RadioGroupItem value={optionField.value} />
                                        </FormControl>
                                        <Input {...optionField} placeholder={`Option ${optionIndex + 1}`} />
                                      </FormItem>
                                    )}
                                  />
                                ))}
                              </RadioGroup>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </Card>
                ))}
              </div>

              <Button
                type="button"
                variant="outline"
                onClick={() => append({ id: crypto.randomUUID(), question: '', options: ['', '', '', ''], answer: '' })}
              >
                <PlusCircle className="h-4 w-4 mr-2" />
                Add Question
              </Button>

              <div className="flex justify-end">
                <Button type="submit" size="lg">
                  <Save className="h-4 w-4 mr-2" />
                  {quizIdToEdit ? 'Save Changes' : 'Save Quiz'}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}

    