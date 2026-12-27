const test = require('node:test');
const assert = require('node:assert/strict');
const api = require('./loadTs.cjs')()('src/reader/editionLabels.ts');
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
  assert.equal(sameOpening('16. Trăng: Mây, một mùa hè dài', '16. Một mùa hè dài'), true);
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

test('Only repeated book titles get neutral spine labels, without renumbering',()=>{
  const items=[{title:'Mùa hè 2',chapterIndex:3},{title:'Lời dẫn',chapterIndex:4},{title:'Mùa hè 2',chapterIndex:9}];
  assert.deepEqual(api.editionCatalog(items,'Mùa hè tập 2').map(i=>i.title),['Phần 3','Lời dẫn','Phần 9']);
  assert.equal(items[0].title,'Mùa hè 2');
  assert.equal(api.editionCatalog(items,'Mùa hè tập 1'),items);
});

test('Section sign and printed chapter agree only with equal number and full caption',()=>{
  assert.ok(sameOpening('§VI. Mùa đông','CHƯƠNG VI. MÙA ĐÔNG'));
  assert.ok(sameOpening('Chương 12: Về nhà','§ 12. Về nhà'));
  assert.ok(!sameOpening('§VI. Mùa đông','Chương IV. Mùa đông'));
  assert.ok(!sameOpening('§VI. Mùa đông','Chương VI. Mùa đông năm ấy'));
});
