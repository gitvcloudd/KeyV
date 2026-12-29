const {test,expect}=require('@playwright/test');
const {durableReady,stored}=require('./reader-fixture.cjs');
const {zip}=require('../fixtures/epubZip.cjs');
const {createHash}=require('node:crypto');
test.use({viewport:{width:360,height:740},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
const file=(name,items)=>({name,mimeType:'application/octet-stream',buffer:zip(items)});
const id=f=>'local-'+createHash('sha256').update(f.buffer).digest('hex');
const w='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const r='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const p='http://schemas.openxmlformats.org/package/2006/relationships';
function doc(name,extra=''){
  return file(name,[
    {name:'[Content_Types].xml',text:'<Types><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'},
    {name:'_rels/.rels',text:`<Relationships xmlns="${p}"><Relationship Id="doc" Type="${r}/officeDocument" Target="word/document.xml"/></Relationships>`},
    {name:'word/document.xml',text:`<w:document xmlns:w="${w}" xmlns:v="urn:schemas-microsoft-com:vml"><w:body>
      <w:p><w:r><w:t>Đầu</w:t><w:pict><v:shape><v:textbox><w:txbxContent><w:p><w:r><w:t>Trong hộp</w:t></w:r></w:p></w:txbxContent></v:textbox></v:shape></w:pict><w:t>Cuối</w:t>${extra}</w:r></w:p>
      <w:tbl><w:tr><w:tc><w:tcPr><w:gridSpan w:val="2"/></w:tcPr><w:p><w:r><w:t>Ô gộp</w:t></w:r></w:p></w:tc></w:tr></w:tbl></w:body></w:document>`},
  ]);
}
async function open(page,files){
  await durableReady(page);
  await expect.poll(()=>stored(page,'assets_settings','user_prefs')).not.toBeNull();
  await page.getByRole('button',{name:'Nguồn & Tệp',exact:true}).tap();
  await page.locator('input[type=file][accept*=".epub"]').first().setInputFiles(files);
  const lines=page.locator('.drop-hub .source-line');
  await expect(lines).toHaveCount(files.length);
  return lines;
}
test('F2: Word reflow requires opt-in, preserves text boxes, rejects fields and keeps pending choices',async({page})=>{
  const ok=doc('good.docx'),bad=doc('bad.docx','<w:fldChar w:fldCharType="begin"/><w:instrText>INCLUDETEXT</w:instrText>');
  const rows=await open(page,[ok,bad]);
  const choice=page.getByRole('button',{name:'Nhập bản đọc đơn giản'});
  await expect(choice).toHaveCount(2);
  expect(await stored(page,'books',id(ok))).toBeNull();
  await choice.first().tap();
  await expect(rows.filter({hasText:ok.name})).toContainText('Đã nhập nội dung');
  const ch=await stored(page,'chapters',id(ok)+':1');
  expect(ch.blocks.slice(0,3).map(b=>b.runs[0].text)).toEqual(['Đầu','Trong hộp','Cuối']);
  expect(ch.blocks[3].rows).toEqual([['Ô gộp']]);
  expect((await stored(page,'assets_settings',['keyv:source:1',id(ok)])).value.wordReflow).toBe(true);
  await choice.tap();
  await expect(rows).toContainText('trường Word chứa chữ không rõ nghĩa');
  expect(await stored(page,'books',id(bad))).toBeNull();
});
function epub(name,body,img=''){
  const type=typeof img==='string'?'svg+xml':'png';
  return file(name,[
    {name:'mimetype',text:'application/epub+zip',method:0},
    {name:'META-INF/container.xml',text:'<container><rootfiles><rootfile full-path="book.opf" media-type="application/oebps-package+xml"/></rootfiles></container>'},
    {name:'book.opf',text:`<package version="3.0"><metadata><title>Kiểm tra</title></metadata><manifest><item id="c" href="c.xhtml" media-type="application/xhtml+xml"/><item id="pic" href="figure" media-type="image/${type}"/></manifest><spine><itemref idref="c"/></spine></package>`},
    {name:'c.xhtml',text:`<html xmlns="http://www.w3.org/1999/xhtml"><body>${body}</body></html>`},
    {name:'figure',text:img}
  ]);
}
test('F2: local map becomes raster, external references and ambiguous anchors stay rejected',async({page})=>{
  const svg=inside=>`<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32">${inside}</svg>`;
  const figure='<img src="figure" alt="map"/>';
  const files=[
    epub('map.epub','<p><a href="#a">Mở</a></p><p><a id="a">Đích</a></p><p><a id="a"/>Sau</p>'+figure,svg('<rect width="32" height="32" fill="#925511"/>')),
    epub('remote.epub',figure,svg('<image href="https://keyv-test.invalid/leak"/>')),
    epub('duplicate.epub','<p id="x">a</p><p id="x">b</p>'),
    epub('active.epub',figure,svg('<rect onload="alert(1)"/>'))
  ];
  const rows=await open(page,files);
  await expect(rows.nth(0)).toContainText('Đã nhập nội dung');
  const ch=await stored(page,'chapters',id(files[0])+':1');
  expect(ch.blocks.at(-1).src).toMatch(/^data:image\/png;base64,/);
  expect(ch.blocks[0].runs[0].link.anchor.blockId).toBe(ch.blocks[1].id);
  for(const f of files.slice(1))expect(await stored(page,'books',id(f))).toBeNull();
  await expect(rows.nth(2)).toContainText('ID trùng');
});
test('F2: tolerate single trailing byte only for a complete PNG with verified chunks',async({page})=>{
  const bytes=await page.evaluate(()=>{const c=document.createElement('canvas');return c.toDataURL().split(',')[1]});
  const img=Buffer.concat([Buffer.from(bytes,'base64'),Buffer.from([217])]);
  const damaged=Buffer.from(img);
  damaged[29]^=1;
  const files=[img,damaged,Buffer.concat([img,Buffer.from([0])])].map((data,i)=>epub(i+'.epub','<img src="figure"/>',data));
  const rows=await open(page,files);
  await expect(rows.nth(0)).toContainText('Đã nhập nội dung');
  for(const f of files.slice(1))expect(await stored(page,'books',id(f))).toBeNull();
});
