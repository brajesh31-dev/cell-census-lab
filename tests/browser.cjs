const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../site'),prefix='/cell-census-lab/';
const files=new Set(fs.readdirSync(root,{recursive:true}).filter(x=>fs.statSync(path.join(root,x)).isFile()));
const mime={'.html':'text/html','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.txt':'text/plain','.xml':'application/xml'};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,'http://localhost');
  let name=u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):'';
  if(u.pathname===prefix)name='index.html';
  const ok=files.has(name);if(!ok)name='404.html';
  res.writeHead(ok?200:404,{'Content-Type':mime[path.extname(name)]||'text/plain'});
  res.end(fs.readFileSync(path.join(root,name)));
});
async function text(page,id,value){assert.equal(await page.locator('#'+id).textContent(),String(value),id);}
async function receipt(page,objects,holes,euler,area,perimeter,k){for(const [id,v] of Object.entries({objects,holes,euler,area,perimeter}))await text(page,id,v);await text(page,'receipt',k+' foreground / '+(12-k)+' background');assert.equal(await page.locator('#connectivity').inputValue(),String(k));assert.equal(await page.locator('.cell[aria-pressed=true]').count(),area)}
async function journey(browser,url,width,motion){
 const ctx=await browser.newContext({viewport:{width,height:900},hasTouch:width<=390,reducedMotion:motion});
 const page=await ctx.newPage(),errors=[],outside=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!r.url().startsWith(url))outside.push(r.url());});
 for(const name of ['', 'guide.html','sources.html','privacy.html']){assert.equal((await page.goto(url+name)).status(),200);assert.equal(await page.locator('h1').count(),1);assert.equal(await page.locator('img').evaluateAll(a=>a.every(e=>e.complete&&e.naturalWidth>0)),true);}
 await page.goto(url+'lab.html');await page.locator('.cell').first().waitFor();assert.equal(await page.locator('.cell').count(),25);await receipt(page,1,1,0,8,16,4);assert.equal(await page.locator('.cell').nth(12).innerText(),'H1');
 let gap=page.locator('.cell').nth(17);await gap.focus();await page.keyboard.press('Space');await receipt(page,1,0,1,7,16,4);assert.equal(await page.locator('.cell').nth(12).innerText(),'E');assert.equal(await gap.getAttribute('aria-pressed'),'false');assert.equal(await gap.evaluate(e=>document.activeElement===e),true);
 await page.locator('#undo').click();await receipt(page,1,1,0,8,16,4);assert.equal(await gap.getAttribute('aria-pressed'),'true');
 await page.locator('#preset').selectOption({value:'diagonal'});if(width<=390)await page.locator('#load').tap();else await page.locator('#load').click();await receipt(page,5,0,5,5,20,4);assert.equal(await page.locator('.cell').nth(12).innerText(),'O3');
 await page.locator('#connectivity').selectOption({value:'8'});await receipt(page,1,0,1,5,20,8);assert.equal(await page.locator('.cell').nth(12).innerText(),'O1');await page.locator('#undo').click();await receipt(page,5,0,5,5,20,4);
 await page.locator('#preset').selectOption({value:'empty'});await page.locator('#load').click();await receipt(page,0,0,0,0,0,4);await page.locator('.cell').first().click();await receipt(page,1,0,1,1,4,4);
 await page.locator('#reset').click();await receipt(page,1,1,0,8,16,4);await text(page,'history',0);assert.equal(await page.locator('#undo').isDisabled(),true);assert.equal(await page.locator('#preset').inputValue(),'ring');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.equal((await page.goto(url+'unknown')).status(),404);assert.match(await page.locator('h1').innerText(),/missing/);assert.deepEqual(errors,[]);assert.deepEqual(outside,[]);await ctx.close();
}
(async()=>{
  assert.ok(process.env.CHROMIUM_PATH,'Use an existing Chrome executable.');
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port+prefix;
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:['--no-sandbox']});
  try{for(const width of [1280,768,390,320])for(const motion of ['no-preference','reduce']){
    await journey(browser,url,width,motion);console.log('Passed',width,motion);
  }}finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
