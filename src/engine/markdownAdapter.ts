import type { FormatAdapter } from './bookModel';
import type { KvbSemanticBlock } from '../types/keyv';
import { decodeText } from './textAdapters';

/** Conservative projection, not a general CommonMark renderer.
 * Unsupported syntax stays as literal text, including HTML and URLs.
 * The unchanged original is retained by prepareBook. */
export const markdownAdapter: FormatAdapter = {
  parse(bytes, title) {
    const lines = decodeText(bytes).split(/\r\n|\n|\r/);
    const blocks: KvbSemanticBlock[] = [];
    let fence: { marker: string; start: number; content: string[] } | undefined;
    const warnings = new Set<string>([
      'MD: hiển thị tiêu đề ATX, trích dẫn một dòng và khối mã có hàng rào; cú pháp Markdown khác giữ nguyên dạng chữ, không thực thi HTML hay mở URL.'
    ]);
    function add(type: KvbSemanticBlock['type'], text: string) {
      blocks.push({id:'md-'+(blocks.length+1),type,text});
    }
    for (const [i, line] of lines.entries()) {
      if (fence) {
        const closing = /^ {0,3}(`{3,}|~{3,})[ \t]*$/.exec(line);
        if (closing && closing[1][0]===fence.marker[0] && closing[1].length>=fence.marker.length) {
          // Retain all code whitespace; fence and language tag remain in source.
          add('code',fence.content.join('\n'));
          fence=undefined;
        } else fence.content.push(line);
        continue;
      }
      const open = /^(`{3,}|~{3,})(?:[ \t]*[\w.+-]+)?[ \t]*$/.exec(line);
      if (open) {
        fence={marker:open[1],start:i,content:[]};
        continue;
      }
      // Only unambiguous top-level forms; nested lists and escaped markers
      // are not silently flattened or interpreted.
      const heading = /^(#{1,6})[ \t]+(\S.*)$/.exec(line);
      const quote = /^>[ \t]+(\S.*)$/.exec(line);
      if (heading) add('subhead',heading[2]);
      else if (quote && !quote[1].startsWith('>')) add('quote',quote[1]);
      else add('p',line);
    }
    if (fence) {
      for (let i=fence.start;i<lines.length;i++) add('p',lines[i]);
      warnings.add('MD: khối mã chưa đóng, giữ toàn bộ dòng nguyên dạng.');
    }
    if (!blocks.some(b=>b.text?.trim())) throw new Error('MD không có nội dung chữ đọc được.');
    return {layout:'reflow',title,chapters:[{chapterIndex:1,title,blocks}],warnings:[...warnings]};
  },
};
