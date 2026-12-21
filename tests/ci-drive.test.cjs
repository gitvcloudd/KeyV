const {test}=require('node:test');
const assert=require('node:assert/strict');
const {endpoint,responseUrl,context,post,receipt,chunks,CHUNK}=require('../scripts/ci-drive.cjs');
const env={GITHUB_RUN_ID:'123',GITHUB_RUN_ATTEMPT:'1',GITHUB_SHA:'a'.repeat(40),
  KEYV_DRIVE_URL:'https://script.google.com/macros/s/abc-123/exec',KEYV_DRIVE_TOKEN:'test-secret',
  KEYV_EVIDENCE_PREFIX:'quick'};
test('Drive sender restricts endpoint, redirect, run and prefix',()=>{
  assert.equal(context(env).run,'123-1');
  for(const url of ['http://script.google.com/macros/s/abc/exec','https://evil.example/macros/s/abc/exec',
    'https://script.google.com/macros/s/abc/dev','https://script.google.com/macros/s/abc/exec?x=1'])
    assert.throws(()=>endpoint(url));
  assert.throws(()=>responseUrl('https://evil.example'));
  assert.throws(()=>context({...env,KEYV_EVIDENCE_PREFIX:'../../other'}));
});
test('Drive sender redirects with GET only, never sends token across origins',async()=>{
  const calls=[];
  const body=Buffer.from('test');
  const ctx=context(env);
  const f=async(url,opts)=>{
    calls.push([String(url),opts]);
    return calls.length===1?{status:302,headers:new Headers({location:'https://script.googleusercontent.com/macros/echo?key=abc'})}:
      {ok:true,json:async()=>({ok:true,name:'probe.txt',size:4,id:'id-1'})};
  };
  const result=await post(ctx,'probe.txt',body,ctx.token,f);
  assert.equal(JSON.parse(calls[0][1].body).token,'test-secret');
  assert.equal(calls[1][1].method,'GET');
  assert.equal(calls[1][1].body,undefined);
  assert.equal(receipt(result,'probe.txt',body).bytes,4);
  assert.throws(()=>receipt({...result,size:3},'probe.txt',body));
  assert.throws(()=>receipt({ok:false},'probe.txt',body));
  await assert.rejects(post(ctx,'probe.txt',body,ctx.token,async()=>({status:307,ok:false})));
});
test('Drive archives split into bounded reconstructible chunks',()=>{
  const bytes=Buffer.alloc(CHUNK+17,0x9c);
  const parts=chunks(bytes);
  assert.deepEqual(parts.map(p=>p.length),[CHUNK,17]);
  assert.deepEqual(Buffer.concat(parts),bytes);
});
test('Oversized evidence preserves diagnostics and explicitly reports partial coverage',()=>{
  const {pack}=require('../scripts/ci-drive.cjs'), fs=require('node:fs');
  const tmp=fs.mkdtempSync(require('node:path').join(require('node:os').tmpdir(),'keyv-pack-'));
  try{
    const root=tmp+'/reports',archive=tmp+'/archive.tar.gz';
    fs.mkdirSync(root);
    fs.writeFileSync(root+'/error.md','failed');
    fs.writeFileSync(root+'/trace.zip',require('node:crypto').randomBytes(30000));
    fs.symlinkSync(root+'/trace.zip',root+'/side.json');
    assert.equal(pack([root],archive).partial,false);
    const result=pack([root],archive,10000);
    assert.equal(result.partial,true);
    assert.equal(result.selectedCount,1);
    assert.match(require('node:child_process').execFileSync('tar',['-tzf',archive]).toString(),/error.md/);
  }finally{fs.rmSync(tmp,{recursive:true,force:true});}
});
