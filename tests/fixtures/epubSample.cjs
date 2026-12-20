const {zip}=require('./epubZip.cjs');
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p1sAAAAASUVORK5CYII=','base64');
function sample({version='3.0',fixed=false,encrypted=false,oversizedToc=false}={}) {
  const nav=version.startsWith('3')?
    {name:'OPS/nav.xhtml',text:'<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><body><nav epub:type="toc"><ol><li><a href="ch1.xhtml">Mở đầu</a><ol><li><a href="ch2.xhtml#second">Tiếp theo</a><ol><li><a href="ch2.xhtml#inside">Điểm giữa đoạn</a></li><li><a href="ch2.xhtml#missing">Mục mất đích</a></li></ol></li></ol></li></ol></nav></body></html>'}:
    {name:'OPS/toc.ncx',text:'<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/"><navMap><navPoint id="n1"><navLabel><text>Mở đầu</text></navLabel><content src="ch1.xhtml"/><navPoint id="n2"><navLabel><text>Tiếp theo</text></navLabel><content src="ch2.xhtml#second"/><navPoint id="n3"><navLabel><text>Điểm giữa đoạn</text></navLabel><content src="ch2.xhtml#inside"/></navPoint><navPoint id="n4"><navLabel><text>Mục mất đích</text></navLabel><content src="ch2.xhtml#missing"/></navPoint></navPoint></navPoint></navMap></ncx>'};
  if(oversizedToc && version.startsWith('3')) nav.text='<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><body><nav epub:type="toc"><ol>'+Array.from({length:4097},(_,i)=>'<li><a href="ch1.xhtml">Mục '+i+'</a></li>').join('')+'</ol></nav></body></html>';
  const items=[
    {name:'mimetype',text:'application/epub+zip',method:0},
    {name:'META-INF/container.xml',text:'<container xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OPS/book.opf" media-type="application/oebps-package+xml"/></rootfiles></container>'},
    {name:'OPS/book.opf',text:`<package xmlns="http://www.idpf.org/2007/opf" xmlns:dc="http://purl.org/dc/elements/1.1/" version="${version}"><metadata><dc:title>Sách EPUB kiểm thử</dc:title><dc:creator>Tác giả thử</dc:creator>${fixed?'<meta property="rendition:layout">pre-paginated</meta>':''}<meta name="cover" content="pic"/></metadata><manifest><item id="one" href="ch1.xhtml" media-type="application/xhtml+xml"/><item id="two" href="ch2.xhtml" media-type="application/xhtml+xml"/><item id="pic" href="img.png" media-type="image/png"/><item id="nav" href="${nav.name.slice(4)}" media-type="${version.startsWith('3')?'application/xhtml+xml':'application/x-dtbncx+xml'}" ${version.startsWith('3')?'properties="nav"':''}/></manifest><spine ${version.startsWith('2')?'toc="nav"':''}><itemref idref="one"/><itemref idref="two"/></spine></package>`},
    nav,
    {name:'OPS/ch1.xhtml',text:'<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><head><title>Chương một</title></head><body><h1>Chương gốc</h1><p>Tiếng Việt á <strong>đậm</strong> <em>nghiêng</em> <a epub:type="noteref" href="ch2.xhtml#note">[1]</a>.</p><figure><img src="img.png" alt="Minh họa"/><figcaption>Ảnh thử</figcaption></figure><p>Dòng một<br/>Dòng hai</p><table><tr><td>Ô A</td><td>Ô B</td></tr></table></body></html>'},
    {name:'OPS/ch2.xhtml',text:'<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><body><h1 id="second">Chương hai</h1><p>Đoạn cuối còn đủ.</p>'+Array.from({length:25},(_,i)=>'<p>Trước điểm '+i+' '+('Văn bản nguồn dài. '.repeat(20))+'</p>').join('')+'<p>Tiền tố <span id="inside">Đích giữa đoạn</span> và phần sau.</p>'+Array.from({length:12},(_,i)=>'<p>Sau điểm '+i+' '+('Văn bản nguồn dài. '.repeat(20))+'</p>').join('')+'<aside id="note" epub:type="footnote"><p>Nội dung chú thích nguyên gốc.</p></aside></body></html>'},
    {name:'OPS/img.png',text:png},
  ];
  if(encrypted) items.push({name:'META-INF/encryption.xml',text:'<encryption/>'});
  return zip(items);
}
module.exports={sample};
