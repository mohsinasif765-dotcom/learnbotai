'use server';
/**
 * @fileOverview Generates flashcards from a given topic and content using an LLM.
 * This flow is optimized for token usage by first summarizing the content.
 *
 * - generateFlashcards - A function that generates flashcards.
 * - GenerateFlashcardsInput - The input type for the generateFlashcards function.
 * - GenerateFlashcardsOutput - The return type for the generateFlashcards function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { summarizeContent } from './summarize-content';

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

// Internal schema for the prompt, which uses a summary
const FlashcardPromptSchema = z.object({
  summary: z.string(),
  topic: z.string(),
  count: z.number(),
});

export async function generateFlashcards(input: GenerateFlashcardsInput): Promise<GenerateFlashcardsOutput> {
  return generateFlashcardsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateFlashcardsFromSummaryPrompt',
  input: { schema: FlashcardPromptSchema },
  output: { schema: GenerateFlashcardsOutputSchema },
  prompt: `You are an expert in creating educational materials. Your task is to generate a set of high-quality, professional flashcards based on the provided summary and topic.

Generate exactly {{{count}}} flashcards.

**Analysis of Summary:**

1.  **Use the Summary:** The user has provided a summary of a larger document. Use this summary as the primary source of truth.
2.  **Expand on Topic:** If the summary is too brief to generate {{{count}}} high-quality flashcards, expand on the general '{{{topic}}}' to create the remaining flashcards. These should be professional, accurate, and create a comprehensive study set for a learner interested in this topic.
3.  **Focus on Difficulty:** Create flashcards that cover the most difficult, nuanced, or critical concepts. The goal is to challenge the learner.

**Flashcard Requirements:**

*   Each flashcard must have a unique ID, a 'front' (question/term), and a 'back' (answer/definition).
*   The questions should be clear and concise.
*   The answers should be accurate and informative.
*   Do not create trivial or obvious flashcards. Focus on information that would be valuable for someone studying the topic.

**Content to Use:**
Topic: {{{topic}}}
Summary:
{{{summary}}}
`,
});

const generateFlashcardsFlow = ai.defineFlow(
  {
    name: 'generateFlashcardsFlow',
    inputSchema: GenerateFlashcardsInputSchema,
    outputSchema: GenerateFlashcardsOutputSchema,
  },
  async (input) => {
    // Step 1: Summarize the content to reduce token usage.
    const summaryResult = await summarizeContent({ content: input.content });
    const contentSummary = `Title: ${summaryResult.title}. Summary: ${summaryResult.summary}. Key Points: ${summaryResult.keyPoints.join(', ')}`;
    
    // Step 2: Generate flashcards from the summary.
    const { output } = await prompt({
      summary: contentSummary,
      topic: input.topic,
      count: input.count,
    });

    if (!output) {
      throw new Error('Failed to generate flashcards.');
    }
    // Ensure each flashcard has a unique ID, as the model might not always provide it.
    const flashcardsWithIds = output.flashcards.map(fc => ({...fc, id: fc.id || crypto.randomUUID()}));
    return { flashcards: flashcardsWithIds };
  }
);
