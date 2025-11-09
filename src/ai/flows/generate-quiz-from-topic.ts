'use server';
/**
 * @fileOverview Generates a quiz from a given topic using an LLM.
 *
 * - generateQuizFromTopic - A function that generates a quiz based on a topic.
 * - GenerateQuizFromTopicInput - The input type for the generateQuizFromTopic function.
 * - GenerateQuizFromTopicOutput - The return type for the generateQuizFromTopic function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateQuizFromTopicInputSchema = z.object({
  topic: z.string().describe('The topic to generate the quiz about.'),
  count: z.number().min(3).max(50).describe('The number of questions to generate.'),
});
export type GenerateQuizFromTopicInput = z.infer<typeof GenerateQuizFromTopicInputSchema>;

const GenerateQuizFromTopicOutputSchema = z.object({
  quiz: z.object({
    title: z.string().describe('The title of the quiz.'),
    questions: z.array(
      z.object({
        question: z.string().describe('The text of the question.'),
        options: z.array(z.string()).describe('The possible answers to the question. There should be exactly 4 options.'),
        answer: z.string().describe('The correct answer to the question.'),
      })
    ).describe('The questions in the quiz.'),
  }).describe('The generated quiz.'),
});
export type GenerateQuizFromTopicOutput = z.infer<typeof GenerateQuizFromTopicOutputSchema>;

export async function generateQuizFromTopic(input: GenerateQuizFromTopicInput): Promise<GenerateQuizFromTopicOutput> {
  return generateQuizFromTopicFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateQuizFromTopicPrompt',
  input: {schema: GenerateQuizFromTopicInputSchema},
  output: {schema: GenerateQuizFromTopicOutputSchema},
  prompt: `You are an expert quiz creator. Your task is to generate a professional, high-quality multiple-choice quiz based on the provided content.

**Content to Use:**
{{{topic}}}

**Strict Quiz Requirements:**

1.  **Generate Exactly {{{count}}} Questions:** Create precisely the number of questions specified.
2.  **Four Options per Question:** Each question MUST have exactly four possible answers.
3.  **Clear & Unambiguous:** Questions must be clear, direct, and unambiguous.
4.  **Plausible Distractors:** The incorrect options (distractors) should be plausible and relevant to the question to create a challenging quiz.
5.  **Vary Difficulty:** The questions should range in difficulty from easy to hard to provide a comprehensive assessment.
6.  **Valid Answer:** The 'answer' field must exactly match one of the strings in the 'options' array.`,
});

const generateQuizFromTopicFlow = ai.defineFlow(
  {
    name: 'generateQuizFromTopicFlow',
    inputSchema: GenerateQuizFromTopicInputSchema,
    outputSchema: GenerateQuizFromTopicOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
