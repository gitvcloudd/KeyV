import { KvbSemanticBlock } from '../types/keyv';

export function parseTextIntoKvbBlocks(rawText: string, fileName: string): KvbSemanticBlock[] {
    const trimmed = rawText.trim();
    if (!trimmed) {
      return [
        { type: 'subhead', text: 'Chương 1 — Nội dung khởi tạo' },
        { type: 'p', text: `Tệp "${fileName}" đã được lưu nguyên vẹn vào kho IndexedDB v2.` }
      ];
    }
    const lines = trimmed.split(/\r?\n/).filter((ln) => ln.trim().length > 0);
    if (fileName.endsWith('.jsonl') || (lines[0] && lines[0].trim().startsWith('{"type"'))) {
      const parsed: KvbSemanticBlock[] = [];
      for (const ln of lines.slice(0, 40)) {
        try {
          const obj = JSON.parse(ln);
          if (obj && typeof obj.type === 'string') parsed.push(obj as KvbSemanticBlock);
        } catch {
          // skip malformed line
        }
      }
      if (parsed.length > 0) return parsed;
    }
    return lines.slice(0, 24).map((ln, idx) => {
      if (idx === 0 && (ln.startsWith('#') || /^chương\s+\d+/i.test(ln))) {
        return { type: 'subhead', text: ln.replace(/^#+\s*/, '') };
      }
      if (ln.startsWith('>')) return { type: 'quote', text: ln.replace(/^>\s*/, '') };
      return { type: 'p', text: ln };
    });
  }

