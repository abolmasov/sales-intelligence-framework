import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { getEnhancedTranscriptAnalysisService } from '../services/enhanced-transcript-analysis.service';

async function main(): Promise<void> {
  if (!['true', '1'].includes(process.env.MOCK_LLM || '')) {
    throw new Error('This demo only runs offline. Set MOCK_LLM=true.');
  }
  const path = resolve(process.argv[2] || 'sample-data/demo-discovery-transcript.txt');
  const transcriptText = await readFile(path, 'utf8');
  const result = await getEnhancedTranscriptAnalysisService().analyzeTranscript({ transcriptText });

  if (result.error) throw new Error(result.error);
  console.log(JSON.stringify(result.data, null, 2));
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
