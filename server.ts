import http from 'node:http'
import fs from 'node:fs'
import {z} from 'zod'
import {read,write,key,clear} from './db.ts'
import {advance,date,defaults,add,problems} from './engine.ts'
const port=Number(process.env.PORT||4317),host='127.0.0.1:'+port
const fresh=()=>({version:1,zone:'Asia/Kolkata',days:[],profiles:{},names:{LeetCode:'',Codeforces:''},notes:{},mistakes:{},versions:[],contests:[],practice:{},chat:[]})
const topic=z.int().min(0).max(9),text=z.string().max(10000),platform=z.enum(['LeetCode','Codeforces'])
const config=z.object({platform,kind:z.enum(['Problems','Rating']),target:z.int().min(1).max(10000),minutes:z.int().min(30).max(720),off:z.array(z.int().min(0).max(6)).max(6),lang:z.enum(['Python','JavaScript']),level:z.int().min(0).max(2),deadline:z.iso.date(),skip:z.array(topic).max(9),focus:z.int().min(-1).max(9),repeat:z.int().optional(),breaks:z.array(z.iso.date()),resources:z.array(z.never()),order:z.array(topic),preferred:z.array(text)})
let lock=Promise.resolve()
async function action(b){
 let s=read('user')||fresh(),today=date(s.zone)
 advance(s,today)
 if(b.op==='setup'){if(b.key!==undefined)key(z.string().trim().max(500).parse(b.key));for(let p of Object.keys(s.names)){let name=z.string().regex(/^[\w.-]{0,40}$/).parse(b.names[p]);if(name!==s.names[p])delete s.profiles[p];s.names[p]=name}}
 if(b.op==='plan'||b.op==='undo'){
 let c=config.parse(b.op==='undo'?s.versions.at(-1)?.before:b.config)
 if(b.op==='plan'&&(c.deadline<today||c.deadline>add(today,1095)))throw Error()
 s.versions.push({date:today,before:s.config,after:c});s.config=c;advance(s,today)
 }
 if(b.op==='tick'){
 const i=s.days.at(-1).items.find(x=>x.id===b.id)
 Object.assign(i,{done:z.boolean().parse(b.done),spent:z.int().min(0).max(1440).parse(b.spent),feedback:z.enum(['Unaided','Assisted','Hard','Synced','']).parse(b.feedback)})
 }
 if(b.op==='reset'){clear();key('');s=fresh()}
 write('user',s)
 return {...s,today:date(s.zone),hasKey:!!key()}
}
http.createServer(async(req,res)=>{
 const fail=(n=400)=>{res.writeHead(n);res.end('Request failed')}
 if(req.headers.host!==host)return fail(403)
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; frame-src https://www.youtube-nocookie.com; frame-ancestors 'none'; object-src 'none'; base-uri 'none'")
 try{
 if(req.url==='/api'){
 if(req.method!=='POST'||req.headers.origin!=='http://'+host||req.headers['content-type']!=='application/json')return fail(403)
 let raw='';req.setEncoding('utf8');for await(const part of req){raw+=part;if(raw.length>8000000)return fail(413)}
 let task=lock.then(()=>action(JSON.parse(raw)));lock=task.then(()=>{},()=>{})
 let result=await task;res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(result));return
 }
 let path=req.url==='/'?'/index.html':req.url
 if(!/^\/(assets\/)?[\w.-]+\.(js|css|html|woff2|svg)$/.test(path)||!fs.existsSync('dist'+path))return fail(404)
 res.setHeader('Content-Type',({js:'text/javascript',css:'text/css',html:'text/html',woff2:'font/woff2',svg:'image/svg+xml'})[path.split('.').pop()])
 fs.createReadStream('dist'+path).pipe(res)
 }catch{fail()}
}).listen(port,'127.0.0.1',()=>console.log('Traverse at http://'+host))
