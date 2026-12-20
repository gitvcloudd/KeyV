import type { KvbSemanticBlock } from '../types/keyv';
import { kvbAdapter, textAdapter } from '../engine/textAdapters';

/** Legacy flat-block API. The ingest path uses the chapter-aware model. */
export function parseTextIntoKvbBlocks(rawText: string, fileName: string): KvbSemanticBlock[] {
  const adapter = /\.(jsonl|kvb)$/i.test(fileName) ? kvbAdapter : textAdapter;
  const model = adapter.parse(new TextEncoder().encode(rawText), fileName);
  if (model.chapters.length !== 1) throw new Error('Dùng bộ nhập KVB có cấu trúc chương.');
  return model.chapters[0].blocks;
}
