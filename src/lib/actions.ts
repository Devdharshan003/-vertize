
'use server';

import {
  suggestOptimalAdPlacements as suggestOptimalAdPlacementsFlow,
  SuggestOptimalAdPlacementsInput,
  SuggestOptimalAdPlacementsOutput,
} from '@/ai/flows/suggest-ad-placement';

import {
    getSupportResponse as getSupportResponseFlow,
    GetSupportResponseInput,
    GetSupportResponseOutput,
} from '@/ai/flows/support-chat';

export async function suggestOptimalAdPlacements(
  input: SuggestOptimalAdPlacementsInput
): Promise<SuggestOptimalAdPlacementsOutput> {
  const result = await suggestOptimalAdPlacementsFlow(input);
  return result;
}

export async function getSupportResponse(
    input: GetSupportResponseInput
): Promise<GetSupportResponseOutput> {
    const result = await getSupportResponseFlow(input);
    return result;
}

export type { SuggestOptimalAdPlacementsInput, SuggestOptimalAdPlacementsOutput };
export type { GetSupportResponseInput, GetSupportResponseOutput };
