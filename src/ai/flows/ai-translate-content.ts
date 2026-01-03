'use server';

/**
 * @fileOverview This file defines a Genkit flow for translating content into multiple languages using AI.
 *
 * - translateContent - A function that takes content and target languages as input and returns the translated content.
 * - TranslateContentInput - The input type for the translateContent function.
 * - TranslateContentOutput - The return type for the translateContent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TranslateContentInputSchema = z.object({
  content: z.string().describe('The content to be translated.'),
  targetLanguages: z
    .array(z.string())
    .describe('An array of target language codes (e.g., [\'es\', \'fr\']).'),
});
export type TranslateContentInput = z.infer<typeof TranslateContentInputSchema>;

const TranslateContentOutputSchema = z.record(z.string(), z.string()).describe(
  'A map of language codes to translated content (e.g., { es: \'Hola mundo\', fr: \'Bonjour le monde\' }).'
);
export type TranslateContentOutput = z.infer<typeof TranslateContentOutputSchema>;

export async function translateContent(input: TranslateContentInput): Promise<TranslateContentOutput> {
  return translateContentFlow(input);
}

const translateContentPrompt = ai.definePrompt({
  name: 'translateContentPrompt',
  input: {schema: TranslateContentInputSchema},
  output: {schema: TranslateContentOutputSchema},
  prompt: `Translate the following content into the specified languages.  The output should be a JSON object where the keys are the language codes and the values are the translated content in the language corresponding to the key.\n\nContent: {{{content}}}\n\nTarget Languages: {{#each targetLanguages}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}`,
});

const translateContentFlow = ai.defineFlow(
  {
    name: 'translateContentFlow',
    inputSchema: TranslateContentInputSchema,
    outputSchema: TranslateContentOutputSchema,
  },
  async input => {
    const {output} = await translateContentPrompt(input);
    return output!;
  }
);
