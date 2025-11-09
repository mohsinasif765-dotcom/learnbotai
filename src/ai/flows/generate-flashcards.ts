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
      front: z.string().describe('The front side of the flashcard, which must be a clear and direct question.'),
      back: z.string().describe('The back side of the flashcard, which must be a comprehensive answer to the question on the front.'),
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
  prompt: `You are an expert in creating high-quality, professional educational materials. Your task is to generate a set of flashcards based on the provided summary and topic.

Generate exactly {{{count}}} flashcards.

**Analysis of Content:**

1.  **Use the Summary First:** The user has provided a summary of a larger document. Use this summary as the primary source of truth for creating flashcards.
2.  **Expand on the Topic if Needed:** If the summary is too brief to generate the required {{{count}}} high-quality flashcards, expand on the general '{{{topic}}}' to create the remaining ones. These should be professional, accurate, and create a comprehensive study set.
3.  **Focus on Difficulty:** Create flashcards that cover the most difficult, nuanced, or critical concepts. The goal is to challenge the learner, not to create trivial or obvious cards.

**Strict Flashcard Requirements:**

*   **Front is a Question:** The 'front' of each card MUST be a clear, well-formed question. Do not use a term or a statement.
*   **Back is an Answer:** The 'back' of each card MUST be a comprehensive and informative answer that directly and fully addresses the question on the front.
*   **Balance and Detail:** Avoid creating imbalanced cards. The answer on the back should generally be as detailed as, or more detailed than, the question on the front. Do not create flashcards with long questions and very short answers.
*   **Unique ID:** Each flashcard must have a unique ID.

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
    // Step 1: Summarize the content to reduce token usage and focus on key info.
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
