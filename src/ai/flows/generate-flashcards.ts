'use server';
/**
 * @fileOverview Generates flashcards from a given topic and content using an LLM.
 *
 * - generateFlashcards - A function that generates flashcards.
 * - GenerateFlashcardsInput - The input type for the generateFlashcards function.
 * - GenerateFlashcardsOutput - The return type for the generateFlashcards function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateFlashcardsInputSchema = z.object({
  content: z.string().describe('The content to generate flashcards from. This could be a full document or just a topic.'),
  topic: z.string().describe('The general topic of the content.'),
  count: z.number().min(5).max(100).describe('The number of flashcards to generate.'),
});
export type GenerateFlashcardsInput = z.infer<typeof GenerateFlashcardsInputSchema>;

const GenerateFlashcardsOutputSchema = z.object({
  flashcards: z.array(
    z.object({
      id: z.string().describe('A unique ID for the flashcard.'),
      front: z.string().describe('The front side of the flashcard, typically a question or a term.'),
      back: z.string().describe('The back side of the flashcard, typically the answer or definition.'),
    })
  ).describe('The array of generated flashcards.'),
});
export type GenerateFlashcardsOutput = z.infer<typeof GenerateFlashcardsOutputSchema>;

export async function generateFlashcards(input: GenerateFlashcardsInput): Promise<GenerateFlashcardsOutput> {
  return generateFlashcardsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateFlashcardsPrompt',
  input: { schema: GenerateFlashcardsInputSchema },
  output: { schema: GenerateFlashcardsOutputSchema },
  prompt: `You are an expert in creating educational materials. Your task is to generate a set of high-quality, professional flashcards based on the provided content and topic.

Generate exactly {{{count}}} flashcards.

**Analysis of Content:**

1.  **Assess Content Length:** First, evaluate the provided content.
2.  **Sufficient Content:** If the content is long and detailed enough to generate {{{count}}} flashcards, create flashcards that cover the most difficult, nuanced, or critical concepts within the text. The goal is to challenge the learner.
3.  **Insufficient Content:** If the content is short or not detailed enough to generate {{{count}}} high-quality flashcards, do the following:
    *   Extract as many meaningful flashcards as you can directly from the given content.
    *   For the remaining number of flashcards needed to reach {{{count}}}, generate new flashcards that are highly relevant to the general '{{{topic}}}'. These should be professional, accurate, and expand upon the initial content, creating a comprehensive study set for a learner interested in this topic.

**Flashcard Requirements:**

*   Each flashcard must have a unique ID, a 'front' (question/term), and a 'back' (answer/definition).
*   The questions should be clear and concise.
*   The answers should be accurate and informative.
*   Do not create trivial or obvious flashcards. Focus on information that would be valuable for someone studying the topic.

**Content to Use:**
Topic: {{{topic}}}
Content:
{{{content}}}
`,
});

const generateFlashcardsFlow = ai.defineFlow(
  {
    name: 'generateFlashcardsFlow',
    inputSchema: GenerateFlashcardsInputSchema,
    outputSchema: GenerateFlashcardsOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) {
      throw new Error('Failed to generate flashcards.');
    }
    // Ensure each flashcard has a unique ID, as the model might not always provide it.
    const flashcardsWithIds = output.flashcards.map(fc => ({...fc, id: fc.id || crypto.randomUUID()}));
    return { flashcards: flashcardsWithIds };
  }
);
