const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const ts = require('typescript');
const source = readFileSync(require.resolve('../src/reader/editionLabels.ts'), 'utf8');
const api = {};
new Function('exports', ts.transpileModule(source, {
  compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020}
}).outputText)(api);
const {sectionLabel, editionLabel, displayedToc, sameOpening} = api;

test('Progress follows printed numbers, not the spine ordinal', () => {
  assert.equal(sectionLabel('1. Mùa hè'), 'Chương 1');
  assert.equal(sectionLabel('Chương 2400: Ban mai'), 'Chương 2400');
  assert.equal(sectionLabel('Lời mở đầu'), 'Lời mở đầu');
  assert.equal(sectionLabel('Quyển IV: Trở lại'), 'Quyển IV');
});

test('Repair only space entities in labels', () => {
  assert.equal(editionLabel('Chương 32&#160;:&#xA0;Mây'), 'Chương 32: Mây');
  assert.equal(editionLabel('&lt;img&gt;'), '&lt;img&gt;');
  assert.equal(sameOpening('16. Trăng: Đêm dài', '16. Đêm dài'), true);
  assert.equal(sameOpening('16. Trăng: Đêm dài', '17. Đêm dài'), false);
});

test('Old supplemental headings merge only at a matching opening, preserving descendants', () => {
  const label = 'Chương 9&#160;: Mưa';
  const row = (blockId, offset = 0, children = []) => ({
    label:'Chương 9 : Mưa',target:{chapterIndex:14,anchor:{blockId,offset}},children
  });
  const root = {label,target:{chapterIndex:14},children:[]};
  const source = [root];
  const extra = [{...root, children:[row('b1')]}];
  assert.deepEqual(displayedToc(source,extra),source);
  assert.equal(extra[0].children.length,1);
  const other = [row('b1',2),row('b2')];
  const result = displayedToc(source,[{...root,children:[row('b1',0,other)]}]);
  assert.deepEqual(result[1].children[0].children,other);
  assert.equal(displayedToc([row('b2')],extra).length,2);
  assert.equal(displayedToc([{...root,target:undefined}],extra).length,2);
});
