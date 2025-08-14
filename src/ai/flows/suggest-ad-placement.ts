'use server';

/**
 * @fileOverview This file defines a Genkit flow for suggesting optimal ad placements (both online and offline)
 * based on advertiser's target audience and campaign goals.
 * 
 * - suggestOptimalAdPlacements - A function that handles the ad placement suggestion process.
 * - SuggestOptimalAdPlacementsInput - The input type for the suggestOptimalAdPlacements function.
 * - SuggestOptimalAdPlacementsOutput - The return type for the suggestOptimalAdPlacements function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestOptimalAdPlacementsInputSchema = z.object({
  targetAudience: z
    .string()
    .describe("Description of the target audience for the ad campaign."),
  campaignGoals: z
    .string()
    .describe("Description of the goals for the ad campaign."),
  budget: z.number().describe("The budget for the ad campaign."),
  exampleAds: z
    .string()
    .optional()
    .describe("Examples of ads that will be promoted."),
});
export type SuggestOptimalAdPlacementsInput = z.infer<
  typeof SuggestOptimalAdPlacementsInputSchema
>;

const SuggestOptimalAdPlacementsOutputSchema = z.object({
  suggestedPlacements: z
    .string()
    .describe("A list of suggested ad placements, both online and offline."),
  reasoning: z.string().describe("The reasoning behind the suggested placements."),
});
export type SuggestOptimalAdPlacementsOutput = z.infer<
  typeof SuggestOptimalAdPlacementsOutputSchema
>;

export async function suggestOptimalAdPlacements(
  input: SuggestOptimalAdPlacementsInput
): Promise<SuggestOptimalAdPlacementsOutput> {
  return suggestOptimalAdPlacementsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestOptimalAdPlacementsPrompt',
  input: {schema: SuggestOptimalAdPlacementsInputSchema},
  output: {schema: SuggestOptimalAdPlacementsOutputSchema},
  prompt: `You are an expert advertising strategist. Given the following information about an ad campaign, suggest optimal ad placements, both online and offline, to maximize the effectiveness of the advertising spend.

Target Audience: {{{targetAudience}}}
Campaign Goals: {{{campaignGoals}}}
Budget: {{{budget}}}
Example Ads: {{{exampleAds}}}

Consider various factors such as demographics, interests, location, and online behavior of the target audience. Also, take into account the campaign goals and budget to provide realistic and effective ad placement suggestions. Explain the reasoning behind the suggested placements.

Suggested Ad Placements:`, // The LLM is expected to continue from here, listing and explaining placements.
});

const suggestOptimalAdPlacementsFlow = ai.defineFlow(
  {
    name: 'suggestOptimalAdPlacementsFlow',
    inputSchema: SuggestOptimalAdPlacementsInputSchema,
    outputSchema: SuggestOptimalAdPlacementsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
