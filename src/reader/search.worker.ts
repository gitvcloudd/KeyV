import { searchBatch, type SearchBatch } from './searchModel';

self.onmessage = async (event: MessageEvent<SearchBatch>) => {
  try { self.postMessage(await searchBatch(event.data)); }
  catch { self.postMessage(null); }
};
