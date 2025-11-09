'use server';

/**
 * @fileOverview A flow to suggest quiz topics based on current trending topics.
 *
 * - suggestQuizTopics - A function that suggests quiz topics.
 * - SuggestQuizTopicsInput - The input type for the suggestQuizTopics function.
 * - SuggestQuizTopicsOutput - The return type for the suggestQuizTopics function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestQuizTopicsInputSchema = z.object({
  searchTerm: z
    .string()
    .optional()
    .describe('Optional search term to bias the topic suggestions.'),
});
export type SuggestQuizTopicsInput = z.infer<typeof SuggestQuizTopicsInputSchema>;

const SuggestQuizTopicsOutputSchema = z.object({
  topics: z
    .array(z.string())
    .describe('An array of suggested quiz topics based on current trends.'),
});
export type SuggestQuizTopicsOutput = z.infer<typeof SuggestQuizTopicsOutputSchema>;

export async function suggestQuizTopics(input: SuggestQuizTopicsInput): Promise<SuggestQuizTopicsOutput> {
  return suggestQuizTopicsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestQuizTopicsPrompt',
  input: {schema: SuggestQuizTopicsInputSchema},
  output: {schema: SuggestQuizTopicsOutputSchema},
  prompt: `You are an AI assistant designed to suggest quiz topics based on current trending topics.

  Suggest at least 5 quiz topics, but no more than 10.

  Topics should be general knowledge and widely applicable.

  Return the topics as a JSON array.

  {{#if searchTerm}}
  The user is interested in: {{{searchTerm}}}
  {{/if}}
  `,
});

const suggestQuizTopicsFlow = ai.defineFlow(
  {
    name: 'suggestQuizTopicsFlow',
    inputSchema: SuggestQuizTopicsInputSchema,
    outputSchema: SuggestQuizTopicsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
