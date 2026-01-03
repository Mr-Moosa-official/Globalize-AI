'use server';

/**
 * @fileOverview This file defines a Genkit flow for reviewing and editing AI-generated translations.
 *
 * The flow allows users to provide feedback on translations, which is then used to improve future translations.
 *
 * @interface ReviewAndEditTranslationInput - Defines the input schema for the flow.
 * @interface ReviewAndEditTranslationOutput - Defines the output schema for the flow.
 * @function reviewAndEditTranslation - The main function that orchestrates the translation review and editing process.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ReviewAndEditTranslationInputSchema = z.object({
  originalText: z.string().describe('The original text to be translated.'),
  translatedText: z.string().describe('The AI-generated translation.'),
  editedText: z.string().describe('The user-edited translation.'),
  sourceLanguage: z.string().describe('The original language of the text.'),
  targetLanguage: z.string().describe('The language the text was translated to.'),
});

export type ReviewAndEditTranslationInput = z.infer<
  typeof ReviewAndEditTranslationInputSchema
>;

const ReviewAndEditTranslationOutputSchema = z.object({
  feedbackSummary: z
    .string()
    .describe('A summary of the feedback provided on the translation.'),
});

export type ReviewAndEditTranslationOutput = z.infer<
  typeof ReviewAndEditTranslationOutputSchema
>;

export async function reviewAndEditTranslation(
  input: ReviewAndEditTranslationInput
): Promise<ReviewAndEditTranslationOutput> {
  return reviewAndEditTranslationFlow(input);
}

const reviewAndEditPrompt = ai.definePrompt({
  name: 'reviewAndEditPrompt',
  input: {schema: ReviewAndEditTranslationInputSchema},
  output: {schema: ReviewAndEditTranslationOutputSchema},
  prompt: `You are an expert translation reviewer. A user has provided feedback on an AI-generated translation.

Original Text ({{{sourceLanguage}}}): {{originalText}}
AI-Generated Translation ({{{targetLanguage}}}): {{translatedText}}
User-Edited Translation ({{{targetLanguage}}}): {{editedText}}

Analyze the differences between the AI-generated translation and the user-edited translation. Provide a summary of the feedback, highlighting the specific improvements made by the user. This summary will be used to improve future translations.

Consider these aspects:
* Accuracy: Did the user correct any factual errors in the translation?
* Fluency: Did the user make the translation sound more natural and idiomatic?
* Style: Did the user adjust the translation to better match the desired tone and style?
* Grammar: Did the user correct any grammatical errors?

Summarize the key improvements made in the edited translation:
`,
});

const reviewAndEditTranslationFlow = ai.defineFlow(
  {
    name: 'reviewAndEditTranslationFlow',
    inputSchema: ReviewAndEditTranslationInputSchema,
    outputSchema: ReviewAndEditTranslationOutputSchema,
  },
  async input => {
    const {output} = await reviewAndEditPrompt(input);
    return output!;
  }
);
