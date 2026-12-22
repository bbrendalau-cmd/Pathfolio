const assert=require('node:assert/strict');
const api='../api/';
async function request(name,data,code){
 let result; const req={method:'POST',headers:{},body:{...data,code}};
 const res={status(n){this.n=n;return this},setHeader(){},json(v){result={n:this.n,v}}};
 await require(api+name)(req,res);
 return result
}
(async()=>{
 delete process.env.OPENAI_API_KEY;
 assert.equal((await request('avatar',{})).n,503);
 process.env.OPENAI_API_KEY='test';process.env.ACCESS_CODE='testing';
 assert.equal((await request('avatar',{})).n,401);
 assert.equal((await request('persona',{})).n,401);
 assert.equal((await request('avatar',{},'testing')).n,400);
 global.fetch=async(url,req)=>{
 const b=JSON.parse(req.body);
 if(url.endsWith('/responses')){
 assert.match(b.input,/cutting hair/);assert.match(b.model,/^gpt-6/);
 return {ok:true,json:async()=>({output:[{content:[{type:'output_text',text:JSON.stringify({items:[{icon:'scissors'}],notes:[]})}]}]})}
 }
 assert.equal(url,'https://api.openai.com/v1/images/edits');assert.match(b.prompt,/hairdressing scissors/);assert.match(b.prompt,/crochet/);
 assert.equal(b.images.length,2);
 const template=require('node:fs').readFileSync(require('node:path').join(__dirname,'../img/avatar-template.png'));
 assert.ok(b.images[1].image_url==='data:image/png;base64,'+template.toString('base64'));
 assert.equal(template.readUInt32BE(16),1144);assert.equal(b.background,'opaque');
 assert.match(b.prompt,/image 2/);assert.match(b.images[1].image_url,/^data:image\/png;base64,/);return {ok:true,json:async()=>({data:[{b64_json:'YWJj'}]})}
 };
 for(let i=0;i<10;i++){
  const result=await request('avatar',{photo:'data:image/jpeg;base64,YWJj',options:{holds:['scissors','yarn']}},'testing');
  assert.equal(result.n,200);
  assert.deepEqual(result.v,{image:'data:image/webp;base64,YWJj'});
 }
 assert.equal((await request('persona',{skills:'cutting hair'},'testing')).v.items[0].icon,'scissors');
 console.log('Passed simulated API request, response, access and missing-key tests.');
})();
