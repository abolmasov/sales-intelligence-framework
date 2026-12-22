/**
 * Deterministic fixture for the bundled synthetic discovery call.
 * This is not a general-purpose parser or a model evaluation.
 */
const missing = '[Not enough information]';

export function transcriptDemo(text: string) {
  const utterances = text.split(/\r?\n/).map((line) => line.trim());
  const workshopRequest = '[00:08:00] Casey Morgan: Budget is approved for Q2–Q3 if we can show a pilot ROI in ninety days. Send a workshop outline and a sample ninety-day plan.';
  const ownerCommitment = '[00:09:15] Demo Seller: Will do—we will use this transcript to generate action items, stakeholder questions, and a draft pursuit brief for your review.';
  const routingSignal = '[00:02:10] Riley Chen: We handle about 12,000 incidents per month across US and EU. Routing is manual for roughly 35% of tickets. Our knowledge base exists but content is stale, so analysts ignore it.';

  if (![workshopRequest, ownerCommitment, routingSignal].every((line) => utterances.includes(line))) {
    return { error: 'Offline demo requires the complete bundled synthetic transcript. No action items were generated.' };
  }

  const pursuitBrief: Record<string, string> = Object.fromEntries(
    Array.from({ length: 16 }, (_, index) => [String(index + 1), missing])
  );
  pursuitBrief['1'] = 'Casey Morgan (SVP Technology) and Riley Chen (IT Service Manager).';
  pursuitBrief['2'] = 'Roughly 35% of tickets require manual routing; the knowledge base is stale.';
  pursuitBrief['4'] = 'Q2–Q3 budget depends on showing pilot ROI in ninety days.';

  return {
    data: {
      mode: 'mock-fixture',
      transcriptSummary: 'Meridian wants a phased service-desk AI roadmap to reduce manual routing and improve knowledge-base use. Casey requested a workshop outline and a sample 90-day pilot plan.',
      nextSteps: [
        'Demo Seller: send a workshop outline.',
        'Demo Seller: send a sample 90-day pilot plan.',
      ],
      opportunitiesDetected: [],
      pursuitBrief,
    },
  };
}
