import { createHash } from 'node:crypto';

/**
 * Deterministic fixture for the bundled synthetic discovery call.
 * This is not a general-purpose parser or a model evaluation.
 */
const missing = '[Not enough information]';

export function transcriptDemo(text: string) {
  // Pin the entire synthetic fixture, permitting CRLF and surrounding whitespace.
  // Change this digest only when sample-data/demo-discovery-transcript.txt and
  // its corresponding deterministic output are intentionally updated together.
  const normalized = text.trim().replace(/\r\n/g, '\n');
  const digest = createHash('sha256').update(normalized, 'utf8').digest('hex');
  if (digest !== '054eabe89f003e2bf7b310acc6cf47b126fa27763b76a4569c613cc47f66d1c4') {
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
