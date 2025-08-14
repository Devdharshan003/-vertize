
'use server';

/**
 * @fileOverview This file defines a Genkit flow for an AI support chat assistant.
 * 
 * - getSupportResponse - A function that provides an AI-generated response to a user's support query.
 * - GetSupportResponseInput - The input type for the getSupportResponse function.
 * - GetSupportResponseOutput - The return type for the getSupportResponse function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const FaqSchema = z.object({
    question: z.string(),
    answer: z.string(),
});

const GetSupportResponseInputSchema = z.object({
  query: z
    .string()
    .describe("The user's question for the support assistant."),
  faqs: z.array(FaqSchema).describe("A list of frequently asked questions to provide context.")
});
export type GetSupportResponseInput = z.infer<
  typeof GetSupportResponseInputSchema
>;

const GetSupportResponseOutputSchema = z.string().describe("The AI-generated answer to the user's query.");
export type GetSupportResponseOutput = z.infer<
  typeof GetSupportResponseOutputSchema
>;

export async function getSupportResponse(
  input: GetSupportResponseInput
): Promise<GetSupportResponseOutput> {
  return supportChatFlow(input);
}

const prompt = ai.definePrompt({
  name: 'supportChatPrompt',
  input: {schema: GetSupportResponseInputSchema},
  output: {schema: GetSupportResponseOutputSchema},
  prompt: `You are an AI support assistant for a web application called @vertize, which is a marketplace for physical and digital advertising spaces. Your goal is to help users by answering their questions clearly and concisely.

Use the following frequently asked questions and answers as your primary knowledge base. If the user's question is similar to one of the FAQs, provide the corresponding answer. If the question is not covered, use your general knowledge to provide a helpful response related to advertising, campaign management, or billing.

Keep your answers friendly and to the point.

Here are the FAQs:
{{#each faqs}}
Q: {{question}}
A: {{answer}}
{{/each}}

User's question: {{{query}}}

Your answer:`,
});

const supportChatFlow = ai.defineFlow(
  {
    name: 'supportChatFlow',
    inputSchema: GetSupportResponseInputSchema,
    outputSchema: GetSupportResponseOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
