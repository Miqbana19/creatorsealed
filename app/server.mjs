import http from 'node:http';import crypto from 'node:crypto';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url));const html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
// Demo model of the Hinkal flow: a creator publishes a private address, fans tip into a
// shielded balance (sender/recipient/amount hidden), and the creator hands an accountant
// a scoped, read-only viewing code (Hinkal nullifying/viewing key model: can view, cannot spend).
let creator={handle:'@musangcreates',privateAddress:'hinkal:bnb:demo-'+sha('creatorsealed-demo').slice(0,40),tips:[],viewCodes:[]};
const total=()=>creator.tips.reduce((s,t)=>s+t.amount,0);
const pub=()=>({handle:creator.handle,privateAddress:creator.privateAddress,chain:'BNB Chain (56)',tipCount:creator.tips.length,commitments:creator.tips.map(t=>({commitment:t.commitment,at:t.at}))});
const send=(r,c,o)=>{r.writeHead(c,{'content-type':'application/json'});r.end(JSON.stringify(o))};
const body=q=>new Promise(res=>{let d='';q.on('data',c=>d+=c);q.on('end',()=>{try{res(JSON.parse(d||'{}'))}catch{res({})}})});
export const handler=async(q,r)=>{const u=new URL(q.url,'http://x');
 if(u.pathname==='/'){r.writeHead(200,{'content-type':'text/html'});return r.end(html)}
 if(u.pathname==='/api/health')return send(r,200,{ok:true,app:'CreatorSealed',track:'Hinkal'});
 if(u.pathname==='/api/creator'&&q.method==='GET')return send(r,200,pub());
 if(u.pathname==='/api/tip'&&q.method==='POST'){const b=await body(q);const amount=Number(b.amount);
  if(!(amount>0))return send(r,400,{error:'amount>0'});
  const salt=crypto.randomBytes(16).toString('hex');
  const commitment=sha(amount+':'+salt+':'+creator.handle);
  creator.tips.push({amount,salt,commitment,at:new Date().toISOString()});
  return send(r,200,{commitment,tipCount:creator.tips.length,note:'Sealed. Public sees the commitment only — not sender, not amount.'})}
 if(u.pathname==='/api/viewing-code'&&q.method==='POST'){const code=crypto.randomBytes(8).toString('hex');
  creator.viewCodes.push({hash:sha(code),expires:Date.now()+10*60e3,used:false});
  return send(r,200,{viewingCode:code,expiresInMinutes:10,scope:'total + tip count + commitments',canSpend:false})}
 if(u.pathname==='/api/view'&&q.method==='POST'){const b=await body(q);const h=sha(b.code||'');
  const v=creator.viewCodes.find(x=>x.hash===h);
  if(!v||v.used||Date.now()>v.expires)return send(r,403,{error:'invalid, used, or expired viewing code'});
  v.used=true;
  return send(r,200,{handle:creator.handle,totalTips:total(),tipCount:creator.tips.length,canSpend:false,
   verified:creator.tips.every(t=>sha(t.amount+':'+t.salt+':'+creator.handle)===t.commitment),
   commitments:creator.tips.map(t=>t.commitment)})}
 send(r,404,{error:'not found'})};
if(process.argv[1]===fileURLToPath(import.meta.url))http.createServer(handler).listen(process.env.PORT||3000);
