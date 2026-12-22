// usage: node render.mjs [shard] [shards] [--stills]
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {spawn} from 'node:child_process';import {chromium} from 'playwright-core';
const [shard=0,shards=1]=process.argv.slice(2).filter(a=>!a.startsWith('--')).map(Number),stills=process.argv.includes('--stills');
const W=+(process.env.W||1920),H=+(process.env.H||1080),root=process.cwd();
const types={'.js':'text/javascript','.html':'text/html','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{const f=path.join(root,path.normalize(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(0);
const tl=JSON.parse(fs.readFileSync('out/timeline.json'));
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:W,height:H}});p.on('pageerror',e=>{console.error(e);process.exit(1)});p.on('console',m=>m.type()==='error'&&console.error(m.text()));
await p.goto(`http://localhost:${srv.address().port}/src/index.html`);await p.waitForFunction('window.ready',null,{timeout:60000});
for(let i=0;i<tl.shots.length;i++){if(i%shards!==shard)continue;const s=tl.shots[i],dur=s.frames/tl.fps,name=`out/shot_${String(i).padStart(3,'0')}`;
 if(stills){const w=s.words[Math.floor(s.words.length*.7)];await p.evaluate(a=>window.renderFrame(...a),[s.id,(w[1]+w[2])/2,dur,s.words]);await p.screenshot({path:name+'.jpg',type:'jpeg',quality:92});continue;}
 const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',String(tl.fps),'-i','-','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p',name+'.tmp.mp4'],{stdio:['pipe','inherit','inherit']});
 const t0=Date.now();
 for(let f=0;f<s.frames;f++){await p.evaluate(a=>window.renderFrame(...a),[s.id,f/tl.fps,dur,s.words]);const img=await p.screenshot({type:'jpeg',quality:92});if(!ff.stdin.write(img))await new Promise(r=>ff.stdin.once('drain',r));}
 ff.stdin.end();const code=await new Promise(r=>ff.on('close',r));if(code)process.exit(1);fs.renameSync(name+'.tmp.mp4',name+'.mp4');console.log(s.id,s.frames,'frames',(s.frames/(Date.now()-t0)*1000).toFixed(1),'fps');}
await b.close();srv.close();
