'use server';
import { config } from 'dotenv';
config();

import '@/ai/flows/generate-quiz-from-topic.ts';
import '@/ai/flows/suggest-quiz-topics.ts';
import '@/ai/flows/evaluate-quiz-prompt-correctness.ts';
import '@/ai/flows/summarize-content.ts';
import '@/ai/flows/generate-flashcards.ts';
import '@/ai/flows/extract-text-from-image-flow.ts';
