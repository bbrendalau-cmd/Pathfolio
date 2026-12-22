const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const env=path.join(__dirname,'.env');
if(fs.existsSync(env))process.loadEnvFile(env);
const handlers={'/api/board':require('./accounts'),'/api/status':require('./api/status'),'/api/avatar':require('./api/avatar'),'/api/persona':require('./api/persona')};
const port=Number(process.env.PORT||4173),host=process.env.HOST||'127.0.0.1';
const types={'.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.html':'text/html','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.ttf':'font/ttf','.wasm':'application/wasm'};
http.createServer(async(req,res)=>{
 const name=req.url.split('?')[0];
 res.status=n=>{res.statusCode=n;return res};
 res.json=x=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(x))};
 res.setHeader('X-Content-Type-Options','nosniff');
 if(name==='/api/status')return handlers[name](req,res);
 if(handlers[name]){
  if(req.method!=='POST'||!req.headers['content-type']?.startsWith('application/json'))return res.status(400).json({error:'Expected JSON via POST.'});
  if(req.headers['sec-fetch-site']==='cross-site')return res.status(403).json({error:'Use the Pathfolio website.'});
  try{
   let chunks=[],size=0;
   for await(const chunk of req){size+=chunk.length;if(size>(name==='/api/board'?8500000:4300000))return res.status(413).json({error:'Image too large.'});chunks.push(chunk)}
   req.body=JSON.parse(Buffer.concat(chunks));req.headers['x-forwarded-for']=req.socket.remoteAddress;
   await handlers[name](req,res);
  }catch(e){console.error('Request rejected',e.code||e.name);if(!res.headersSent)res.status(400).json({error:'Could not process that request.'})}return
 }
 const file=name==='/'?'index.html':name.slice(1);
 if(!/^(index\.html|design\.css|studio\.css|journey\.css|import\/(?:reader|profile|dialog|art|linkedin|lib\/(?:fflate|pdf(?:\.worker)?\.min))\.mjs|(?:profile-link|avatar3d|avatar-prompt|persona-prompt|persona|skill-match|portfolio-template|castle)\.js|(?:fonts|mp|img)\/[A-Za-z0-9_./-]+)$/.test(file)||file.includes('..')||!types[path.extname(file)])return res.status(404).end();
 const stream=fs.createReadStream(path.join(__dirname,file));stream.on('error',()=>res.status(404).end());
 res.setHeader('Content-Type',types[path.extname(file)]);stream.pipe(res)
}).listen(port,host,()=>{
 const url='http://'+host+':'+port;
 console.log('Pathfolio at '+url);
 if(process.platform==='darwin' && process.env.PATHFOLIO_OPEN_BROWSER==='1' && host==='127.0.0.1'){
  require('node:child_process').execFile('/usr/bin/open',[url],{env:{PATH:'/usr/bin:/bin'}},err=>{
   if(err)console.log('Open the link above in your browser.');
  });
 }
});
