// يحوّل طلبات الصفحة إلى المحرك العامل داخل المتصفح نفسه. لا يخرج أي طلب إلى خادم
(()=>{const BASE=window.BASE,raw=window.fetch.bind(window),wait=new Map,blobs=new Map;let n=0,port
 const url=BASE+'/engine.js?v='+window.VER
 if(window.SharedWorker){const w=new SharedWorker(url,{name:'aseer360-'+window.VER,extendedLifetime:true});w.onerror=e=>console.error('engine',e.message);port=w.port;port.start()}else{port=new Worker(url)}
 port.addEventListener('message',({data:m})=>wait.get(m.id)?.(m))
 const call=(p,o={})=>new Promise((ok,no)=>{const id=++n,H=Object.fromEntries(Object.entries(o.headers||{}).map(([k,v])=>[k.toLowerCase(),v])),stream=p.startsWith('/api/stream');let status,type,ctl,done=false
  const stop=()=>{if(done)return;done=true;wait.delete(id);port.postMessage({abort:id});try{ctl?.error(new DOMException('aborted','AbortError'))}catch{}}
  o.signal?.addEventListener('abort',stop)
  wait.set(id,m=>{if(m.status){status=m.status;type=m.type;if(stream&&status===200){const e=new TextEncoder;ok(new Response(new ReadableStream({start(c){ctl=c},cancel:stop}),{status}));wait.set(id,x=>{if(x.chunk)try{ctl.enqueue(e.encode(x.chunk))}catch{}})}return}
   if(m.end){done=true;wait.delete(id);ok({status,type,body:m.chunk})}})
  port.postMessage({id,url:p,method:o.method||'GET',headers:H,body:o.body,stream})})
 async function fix(t){for(const f of new Set(t.match(/\/u\/[0-9a-f]{40}\.\w+/g)||[]))if(!blobs.has(f)){const r=await call(f);if(r.status===200)blobs.set(f,URL.createObjectURL(new Blob([r.body],{type:r.type})))}
  return t.replace(/\/u\/[0-9a-f]{40}\.\w+/g,f=>blobs.get(f)||f).replaceAll('"/photos/','"'+BASE+'/photos/')}
 window.fetch=async(p,o)=>{if(typeof p==='string'&&p.startsWith('/api/')){const r=await call(p,o);return r instanceof Response?r:new Response(await fix(String(r.body??'')),{status:r.status,headers:{'Content-Type':r.type}})}return raw(typeof p==='string'&&p[0]==='/'?BASE+p:p,o)}
})()
