const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
// Run with node tests/v21-security.cjs. Uses mock data only; no network calls.
const html=fs.readFileSync(__dirname+'/../index.html','utf8');
assert.ok(html.includes("new URLSearchParams(location.search).get('supabase') === 'staging'"));
assert.ok(html.includes("url: 'https://famjmkysztovezlnvxkh.supabase.co'"));
assert.ok(html.includes("All normal visits use production."));
const ids=new Map();
function element(id){
 if(ids.has(id))return ids.get(id);
 let hidden=['loginPage','adminPage','subjectPage'].includes(id);
 const e={value:'',textContent:'',innerHTML:'',style:{},dataset:{},files:[],disabled:false,children:[],classList:{add(c){if(c==='hidden')hidden=true},remove(c){if(c==='hidden')hidden=false},contains(c){return c==='hidden'&&hidden},toggle(){}},setAttribute(){},removeAttribute(){},append(x){this.children.push(x)},replaceChildren(){this.children=[];this.innerHTML='';this.textContent=''},querySelectorAll(){return []},querySelector(){return element('time')},addEventListener(){},focus(){}};
 ids.set(id,e);return e;
}
const alerts=[],admin={id:'admin',app_metadata:{role:'admin'}},student={id:'student',app_metadata:{}};
let session=null,mode='admin',logoutFails=false,authCallback,write=0,uploads=0,rows=[{id:'p1',title:'<b>title</b>',content:'content',category:'فيزياء',published:true,created_at:new Date().toISOString(),image_url:'[]'}];
const client={auth:{getSession:async()=>({data:{session},error:null}),getUser:async()=>({data:{user:session?.user},error:null}),signInWithPassword:async()=>{if(mode==='fail')return {error:new Error('bad')};session={user:mode==='admin'?admin:student,access_token:'mock'};return {data:{user:session.user,session}}},signOut:async()=>{if(logoutFails)return {error:new Error('fail')};session=null;authCallback?.('SIGNED_OUT',null);return {}},onAuthStateChange(fn){authCallback=fn}},storage:{from:()=>({getPublicUrl:name=>({data:{publicUrl:'https://example.invalid/'+name}})})},channel:()=>({on(){return this},subscribe(){return this}}),from(table){
 let op='select',filters=[],payload,single=false;
 const q={select(){return q},eq(k,v){filters.push(x=>x[k]===v);return q},gte(){return q},order(){return q},single(){single=true;return q},maybeSingle(){single=true;return q},insert(v){op='insert';payload=v;return q},update(v){op='update';payload=v;return q},delete(){op='delete';return q},then(resolve,reject){return Promise.resolve().then(()=>{
 if(table==='site_visits')return {data:null,count:5,error:null};
 let matched=rows.filter(x=>filters.every(f=>f(x)));
 if(op==='insert'){write++;rows.push({id:'new',created_at:new Date().toISOString(),...payload});return {data:null,error:null}}
 if(op==='update'){write++;matched.forEach(x=>Object.assign(x,payload))}
 if(op==='delete'){write++;matched.forEach(x=>rows.splice(rows.indexOf(x),1))}
 return {data:single?(matched[0]||null):matched,error:null};
 }).then(resolve,reject)}};return q;
}};
const ctx=vm.createContext({console:{error(){}},URL,URLSearchParams,Uint8Array,Set,Map,Date,Intl,location:{protocol:'https:'},localStorage:{getItem(){return null},setItem(){}},document:{getElementById:element,querySelector:s=>element(s.replace('#','')),createElement:()=>element(Math.random()),addEventListener(){},body:element('body'),hidden:false},window:{supabase:{createClient:()=>client},scrollTo(){},addEventListener(){}},tus:{Upload:class{constructor(f,o){this.o=o}start(){uploads++;this.o.onProgress(1,1);this.o.onSuccess()}}},alert:x=>alerts.push(x),confirm:()=>true,prompt:(m,v)=>m.includes('العنوان')?'edited':v,setInterval(){},setTimeout,clearTimeout});
const run=code=>vm.runInContext(code,ctx);
for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g)){new vm.Script(m[1]);run(m[1])}
const wait=()=>new Promise(r=>setTimeout(r,10));
(async()=>{
 await wait();
 assert.ok(element('updates').children.length);
 assert.equal(run("escapeText('<b>')"),'&lt;b&gt;');
 assert.equal(run("safeImageUrl('javascript:abc')"),null);
 assert.equal(run("safeImageUrl('https://example.invalid/x')"),'https://example.invalid/x');
 assert.equal(run("postImages(JSON.stringify(['https://example.invalid/x','data:bad'])).length"),1);
 assert.equal(run("postImages('https://example.invalid/x').length"),1);
 console.log('PASS: syntax, public load, escaping, image URL filtering, legacy links');
 await run('showLogin()');mode='fail';element('password').value='pass';await run('login()');assert.equal(element('password').value,'');assert.ok(element('adminPage').classList.contains('hidden'));
 mode='student';await run('login()');await wait();assert.ok(element('adminPage').classList.contains('hidden'));
 mode='admin';await run('login()');assert.ok(!element('adminPage').classList.contains('hidden'));assert.equal(element('totalVisits').textContent,5);
 console.log('PASS: failed and non-admin sign-in, admin sign-in and statistics');
 assert.equal(run("imageSelectionError([{type:'image/svg+xml',size:1,name:'bad'}])").includes('غير مدعوم'),true);
 assert.equal(run("imageSelectionError([{type:'image/png',size:26*1024*1024,name:'large'}])").includes('25'),true);
 const file=(bytes)=>({name:'x.png',type:'image/png',size:bytes.length,slice(){return {arrayBuffer:async()=>Uint8Array.from(bytes).buffer}}});
 element('title').value='new';element('details').value='new content';element('category').value='فيزياء';element('imageFile').files=[file([1,2,3])];
 await run('addPost()');assert.equal(write,0);assert.equal(uploads,0);
 element('imageFile').files=[file([137,80,78,71,13,10,26,10,1])];await run('addPost()');assert.equal(write,1);assert.equal(uploads,1);
 console.log('PASS: disallowed type / oversized / invalid signature blocked; valid image upload and publication');
 await run("editPost('p1')");assert.equal(rows[0].title,'edited');
 await run("togglePost('p1',true)");assert.equal(rows[0].published,false);
 await run("togglePost('p1',false)");assert.equal(rows[0].published,true);
 await run("deletePost('p1')");assert.equal(rows.length,1);
 await run("deletePost('missing')");assert.ok(alerts.at(-1).includes('غير موجود'));
 console.log('PASS: edit, hide, show, delete, missing row rejection');
 logoutFails=true;await run('logout()');assert.ok(!element('adminPage').classList.contains('hidden'));assert.ok(alerts.at(-1).includes('تعذر تسجيل الخروج'));
 logoutFails=false;await run('logout()');await wait();assert.ok(element('adminPage').classList.contains('hidden'));assert.equal(element('manage').innerHTML,'');
 session={user:admin,access_token:'mock'};await run('showLogin()');assert.ok(!element('adminPage').classList.contains('hidden'));
 session=null;authCallback('SIGNED_OUT',null);await wait();assert.ok(element('adminPage').classList.contains('hidden'));
 await assert.rejects(run("requireAdmin()"));
 console.log('PASS: logout failure, clearing admin, restoring and expiring session');
})().catch(e=>{console.error(e);process.exitCode=1});
