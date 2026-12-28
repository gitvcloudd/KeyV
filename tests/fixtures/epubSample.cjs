const {zip}=require('./epubZip.cjs');
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p1sAAAAASUVORK5CYII=','base64');
function sample({coverPng=png,version='3.0',fixed=false,encrypted=false,oversizedToc=false,fonts=false,frontMatter=false,structured=false,metadata=false,svg=null}={}) {
  const nav=version.startsWith('3')?
    {name:'OPS/nav.xhtml',text:'<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><body><nav epub:type="toc"><ol><li><a href="ch1.xhtml">Mở đầu</a><ol><li><a href="ch2.xhtml#second">Tiếp theo</a><ol><li><a href="ch2.xhtml#inside">Điểm giữa đoạn</a></li><li><a href="ch2.xhtml#missing">Mục mất đích</a></li></ol></li></ol></li></ol></nav></body></html>'}:
    {name:'OPS/toc.ncx',text:'<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/"><navMap><navPoint id="n1"><navLabel><text>Mở đầu</text></navLabel><content src="ch1.xhtml"/><navPoint id="n2"><navLabel><text>Tiếp theo</text></navLabel><content src="ch2.xhtml#second"/><navPoint id="n3"><navLabel><text>Điểm giữa đoạn</text></navLabel><content src="ch2.xhtml#inside"/></navPoint><navPoint id="n4"><navLabel><text>Mục mất đích</text></navLabel><content src="ch2.xhtml#missing"/></navPoint></navPoint></navPoint></navMap></ncx>'};
  if(oversizedToc && version.startsWith('3')) nav.text='<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><body><nav epub:type="toc"><ol>'+Array.from({length:4097},(_,i)=>'<li><a href="ch1.xhtml">Mục '+i+'</a></li>').join('')+'</ol></nav></body></html>';
  const items=[
    {name:'mimetype',text:'application/epub+zip',method:0},
    {name:'META-INF/container.xml',text:'<container xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OPS/book.opf" media-type="application/oebps-package+xml"/></rootfiles></container>'},
    {name:'OPS/book.opf',text:`<package xmlns="http://www.idpf.org/2007/opf" xmlns:dc="http://purl.org/dc/elements/1.1/" version="${version}"><metadata><dc:title>Sách EPUB kiểm thử</dc:title><dc:creator>Tác giả thử</dc:creator>${fixed?'<meta property="rendition:layout">pre-paginated</meta>':''}<meta name="cover" content="pic"/></metadata><manifest><item id="one" href="ch1.xhtml" media-type="application/xhtml+xml"/><item id="two" href="ch2.xhtml" media-type="application/xhtml+xml"/><item id="pic" href="img.png" media-type="image/png"/><item id="css" href="style.css" media-type="text/css"/>${fonts?'<item id="font" href="font.woff2" media-type="font/woff2"/><item id="badfont" href="broken.woff2" media-type="font/woff2"/>':''}<item id="nav" href="${nav.name.slice(4)}" media-type="${version.startsWith('3')?'application/xhtml+xml':'application/x-dtbncx+xml'}" ${version.startsWith('3')?'properties="nav"':''}/></manifest><spine ${version.startsWith('2')?'toc="nav"':''}><itemref idref="one"/><itemref idref="two"/></spine></package>`},
    nav,
    {name:'OPS/ch1.xhtml',text:'<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><head><title>Chương một</title><link rel="stylesheet" type="text/css" href="style.css"/><style>.sample {font-style:italic}</style></head><body><h1>Chương gốc</h1><p>Tiếng Việt á <strong>đậm</strong> <em>nghiêng</em> <a epub:type="noteref" href="ch2.xhtml#note">[1]</a>.</p><p><span class="sample">Đậm CSS</span> <span class="sample" style="font-weight:normal;font-style:normal">Thường CSS</span> <u>Gạch chân</u> <s>Gạch ngang</s> H<sub>2</sub>O, x<sup>3</sup>.</p>'+Array.from({length:8},(_,i)=>'<p>Đọc phần đầu '+i+' '+('Văn bản thử nghiệm. '.repeat(16))+'</p>').join('')+'<p><a href="ch2.xhtml#ordinary">Đến đoạn liên kết</a> <a href="ch2.xhtml#nonexistent">Đích hỏng</a> <a href="https://keyv-test.invalid/link">Ngoài sách</a></p><figure><img src="img.png" alt="Minh họa"/><figcaption>Ảnh thử</figcaption></figure><p>Dòng một<br/>Dòng hai</p><table><tr><td>Ô A</td><td>Ô B</td></tr></table></body></html>'},
    {name:'OPS/ch2.xhtml',text:'<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><body><h1 id="second">Chương hai</h1><p>Đoạn cuối còn đủ. <span class="sample">Không lan CSS</span></p>'+Array.from({length:25},(_,i)=>'<p>Trước điểm '+i+' '+('Văn bản nguồn dài. '.repeat(20))+'</p>').join('')+'<p>Vị trí <span id="ordinary">Đích liên kết riêng</span> <a href="ch1.xhtml">Về phần đầu</a>.</p><p>Tiền tố <span id="inside">Đích giữa đoạn</span> và phần sau.</p>'+Array.from({length:12},(_,i)=>'<p>Sau điểm '+i+' '+('Văn bản nguồn dài. '.repeat(20))+'</p>').join('')+'<aside id="note" epub:type="footnote"><p>Nội dung chú thích nguyên gốc.</p></aside></body></html>'},
    {name:'OPS/img.png',text:coverPng},
    {name:'OPS/style.css',text:'@import url(https://keyv-test.invalid/import.css); @font-face {font-family:bad;src:url(https://keyv-test.invalid/font.woff2)} .sample {font-weight:700; background-image:url(https://keyv-test.invalid/pic.png)}'},
  ];
  // Reproduce an actual EPUB2 export with a legacy named XHTML entity.
  if(version.startsWith('2')) {
    for(const item of items) item.flags=0x816;
    const ch=items.find(i=>i.name==='OPS/ch1.xhtml');
    ch.text='<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.1//EN" "http://www.w3.org/TR/xhtml11/DTD/xhtml11.dtd">'+
      ch.text.replace('<h1>Chương gốc</h1>','<h1>Chương gốc</h1><p>Khoảng&nbsp;trắng cũ</p>');
  }
  if(svg) {
    const img='<image width="100" height="100" xlink:href="'+(svg==='external'?'https://keyv-test.invalid/image.png':'img.png')+'"/>';
    const wrapper='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="100%" height="100%" viewBox="0 0 100 100"><title>Minh họa</title>'+img+(svg==='complex'?'<path d="M0 0L10 10"/>':'')+'</svg>';
    const ch=items.find(i=>i.name==='OPS/ch1.xhtml');
    ch.text=ch.text.replace('<img src="img.png" alt="Minh họa"/>',wrapper);
  }
  if(fonts) {
    const fs=require('node:fs'), path=require('node:path');
    const root=path.resolve(__dirname,'../../node_modules/@fontsource/literata');
    items.push({name:'OPS/font.woff2',text:fs.readFileSync(path.join(root,'files/literata-latin-400-normal.woff2'))},
      {name:'OPS/broken.woff2',text:'not a font'},{name:'OPS/OFL-Literata.txt',text:fs.readFileSync(path.join(root,'LICENSE'))});
  }
  if(encrypted) items.push({name:'META-INF/encryption.xml',text:'<encryption/>'});
  if(frontMatter) {
    const page=body=>'<html xmlns="http://www.w3.org/1999/xhtml"><body>'+body+'</body></html>';
    items.find(x=>x.name==='OPS/ch1.xhtml').text=page('<p><img src="img.png" alt="Cover"/></p>');
    items.find(x=>x.name==='OPS/ch2.xhtml').text=page('<p id="second"><strong>TIẾP THEO</strong></p>'+
      '<p id="inside">Ngày đầu tiên của mùa xuân, con đường rợp bóng cây và nắng vàng.</p>');
  }
  if(structured) {
    const page=body=>'<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops">'+body+'</html>';
    nav.text=page('<body><nav epub:type="toc"><ol><li><a href="ch1.xhtml">Tên sách</a></li></ol></nav></body>');
    items.find(x=>x.name==='OPS/ch1.xhtml').text=page('<body epub:type="titlepage"><h1>Sách EPUB kiểm thử</h1><p>Tác giả thử</p></body>');
    items.find(x=>x.name==='OPS/ch2.xhtml').text=page('<body epub:type="chapter"><div style="background-color:#3465ab"><h1 style="color:white">Mở đầu</h1></div><h2>Lời dẫn</h2>'+
      '<p><span style="float:left;font-size:5em">N</span>gày đầu tiên của mùa xuân, con đường rợp bóng cây và nắng vàng.</p><p><br/></p><p>* * *</p>'+
      '<p>Chữ vẫn đầy đủ.<br/>Dòng tiếp theo.</p><h2>Khép lại</h2><p>Đoạn kết.</p></body>');
  }
  if(metadata) {
    items.find(x=>x.name==='OPS/ch1.xhtml').text='<html xmlns="http://www.w3.org/1999/xhtml"><body>'+
      '<p><strong>THÔNG TIN EBOOK</strong></p><p><img src="img.png"/></p>'+
      '<p>Tên sách</p><p><strong>Mùa xuân</strong></p><p> </p><p>Tác giả</p><p><strong>Người viết</strong></p>'+
      '<p>Dịch giả</p><p><strong>Người dịch</strong></p><p>—★—</p></body></html>';
  }
  return zip(items);
}
module.exports={sample};
