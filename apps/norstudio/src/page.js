// Dibuat otomatis oleh scripts/build-page.mjs. Jangan diedit langsung.
const fix = (s) => s.replaceAll("§B§", "`").replaceAll("§D§", "${");
export const INDEX = fix(String.raw`<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>Norstudio</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap">
<style>
:root{--n0:#fff;--n1:#F2F2F3;--n2:#E5E4E7;--n3:#D8D7DB;--n4:#BFBEC4;--n5:#A5A4AA;--n7:#727077;--n8:#58565E;--n9:#3E3C44;--n10:#29282D;--ok:#13CE96;--okbg:#E7FAF3;--oktx:#0A7A5A;--warn:#FFCC3D;--warnbg:#FFF8E1;--warntx:#8A6A00;--err:#FF4949;--fluid:cubic-bezier(.22,1,.36,1)}
*{box-sizing:border-box}
body{margin:0;background:var(--n0);color:var(--n10);font:400 16px/24px Manrope,ui-sans-serif,system-ui,sans-serif}
button,input{font:inherit;color:inherit}
button{cursor:pointer;transition:background 240ms var(--fluid),box-shadow 240ms var(--fluid),border-color 240ms var(--fluid),opacity 240ms var(--fluid)}
button:focus-visible,input:focus-visible,a:focus-visible{outline:2px solid var(--n10);outline-offset:2px}
button:disabled{opacity:.4;cursor:not-allowed}
a{color:inherit}
.app{display:flex;flex-wrap:wrap;min-height:100vh}
aside{flex:1 1 248px;max-width:288px;min-width:230px;padding:28px 20px;display:flex;flex-direction:column;gap:28px;border-right:1px solid var(--n2)}
main{flex:999 1 560px;min-width:0;padding:36px 40px 72px;display:flex;flex-direction:column;gap:28px}
.brand{display:flex;align-items:center;gap:12px;padding:0 8px;font-size:18px;font-weight:800;letter-spacing:-.01em}
.logo{width:32px;height:32px;border-radius:10px;background:var(--n10);display:flex;align-items:center;justify-content:center}
.lbl{font-size:12px;font-weight:600;color:var(--n7);padding:0 12px 8px;letter-spacing:.04em}
nav{display:flex;flex-direction:column;gap:4px}
.nav{display:flex;align-items:center;gap:12px;width:100%;min-height:44px;padding:0 12px;border:0;border-radius:12px;background:transparent;color:var(--n8);text-align:left;font-size:14px;font-weight:600}
.nav:hover,.ghost:hover{background:var(--n1)}
.nav.on{background:var(--n1);color:var(--n10);font-weight:700}
.nav small{margin-left:auto;font-size:11px;font-weight:600;color:var(--n7)}
.dot{width:8px;height:8px;border-radius:9999px;background:var(--n5);flex:none}
.dot.on{background:var(--ok)}
.badge{min-width:20px;height:20px;padding:0 6px;border-radius:9999px;background:var(--warn);font-size:11px;font-weight:700;display:inline-flex;align-items:center;justify-content:center;margin-left:auto}
.card{padding:28px;border:1px solid var(--n2);border-radius:12px;display:flex;flex-direction:column;gap:20px}
h1{margin:0;font-size:40px;line-height:52px;font-weight:700;letter-spacing:-.02em}
h2{margin:0;font-size:22px;line-height:32px;font-weight:700}
p{margin:0}
.muted{color:var(--n7)}
.crumb{font-size:13px;font-weight:600;color:var(--n7)}
.row{display:flex;flex-wrap:wrap;gap:12px;align-items:center}
.head{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:16px}
.pillstat{display:inline-flex;align-items:center;gap:10px;height:40px;padding:0 16px;border-radius:9999px;border:1px solid var(--n2);background:var(--n1);font-size:14px;font-weight:700;color:var(--n8)}
.pillstat.on{background:var(--okbg);border-color:var(--ok);color:var(--oktx)}
.chip{height:44px;padding:0 20px;border-radius:9999px;border:1px solid var(--n3);background:transparent;font-size:14px;font-weight:600;color:var(--n9)}
.chip:hover{border-color:var(--n7)}
.chip.on{background:var(--n10);border-color:var(--n10);color:#fff}
.btn{height:48px;padding:0 24px;border-radius:12px;border:0;background:var(--n10);color:#fff;font-size:16px;font-weight:600;letter-spacing:.01em}
.btn:hover:not(:disabled){box-shadow:0 2px 4px 0 rgb(40 41 61/4%),0 8px 16px 0 rgb(96 97 112/16%)}
.btn.sm{height:40px;padding:0 16px;font-size:14px}
.ghost{height:44px;padding:0 20px;border-radius:12px;border:1px solid var(--n4);background:transparent;font-size:14px;font-weight:600}
.ghost.sm{height:34px;padding:0 12px;font-size:13px;border-color:var(--n3)}
.roles{display:flex;flex-wrap:wrap;gap:10px}
.rolebox{display:flex;align-items:center;gap:10px;min-height:48px;padding:0 16px;border:1px solid var(--n3);border-radius:12px;background:transparent;font-size:14px;font-weight:600;color:var(--n9)}
.rolebox:hover{border-color:var(--n7)}
.rolebox.on{border-color:var(--n10);background:var(--n1);color:var(--n10)}
.tick{width:18px;height:18px;border-radius:6px;border:1.5px solid var(--n4);display:inline-flex;align-items:center;justify-content:center;flex:none}
.rolebox.on .tick{background:var(--n10);border-color:var(--n10)}
.tick svg{display:none}.rolebox.on .tick svg{display:block}
.src{display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px;padding:14px 0;border-top:1px solid var(--n2)}
.src a{font-size:15px;font-weight:600;text-decoration:none;display:inline-flex;align-items:center;gap:6px}
.src a:hover{text-decoration:underline}
.src .host{font-size:13px;color:var(--n7)}
.tag{height:24px;padding:0 10px;border-radius:9999px;border:1px solid var(--n3);font-size:12px;font-weight:600;color:var(--n8);display:inline-flex;align-items:center}
.grow{flex:1 1 240px;min-width:0}
input[type=text],input[type=url],input[type=password]{height:48px;padding:0 14px;border:1px solid var(--n4);border-radius:12px;background:#fff;width:100%}
.warn{padding:24px 28px;border:1px solid var(--warn);background:var(--warnbg);border-radius:12px;display:flex;flex-wrap:wrap;align-items:center;gap:20px}
.warn .k{font-size:12px;font-weight:700;color:var(--warntx);letter-spacing:.04em}
.empty{padding:20px;border:1px dashed var(--n4);border-radius:12px;color:var(--n7);font-size:14px;line-height:22px}
.ov{display:flex;flex-wrap:wrap;align-items:center;gap:10px 20px;padding:16px 0;border-top:1px solid var(--n2)}
.log{display:flex;gap:12px;padding:12px 0;border-top:1px solid var(--n2);font-size:14px;line-height:22px}
.log time{width:56px;flex:none;color:var(--n7)}
.err{color:#C22;font-size:14px}
@media (prefers-reduced-motion:reduce){button{transition:none}}
</style>
</head>
<body>
<div class="app" id="app"></div>
<script>
const ROLES=[{k:'ad',n:'Art Director',d:'Mengumpulkan referensi arah visual kampanye dan merangkum polanya dengan kata-katanya sendiri.'},{k:'gb',n:'Graphic & Brand',d:'Mempelajari sistem identitas, logo, tipografi, dan kemasan, lalu membuat latihan panduan merek mini.'},{k:'il',n:'Illustrator',d:'Mempelajari gaya, komposisi, dan palet ilustrasi, lalu membuat ilustrasi latihan dalam kode (SVG).'}];
const DUR=[1,2,3,5];
let S=null,view='perm',hours=2,pick=new Set(ROLES.map(r=>r.k)),addRoles=new Set(),msg='';
const $=s=>document.querySelector(s);
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hm=ts=>new Date(ts).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}).replace(':','.');
const host=u=>{try{return new URL(u).host.replace(/^www\./,'')}catch{return u}};
const rname=k=>(ROLES.find(r=>r.k===k)||{n:k}).n;
async function api(path,method='GET',body){const r=await fetch('/api/'+path,{method,headers:{'content-type':'application/json','x-ns':'1'},body:body?JSON.stringify(body):undefined});if(r.status===401){location.href='/login';return}const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'Gagal');return j}
async function load(){S=await api('state');draw()}
const active=()=>S&&S.permission.until>Date.now();
const inSession=k=>active()&&S.permission.roles.includes(k);
const tick='<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>';
const ext='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg>';
function srcRow(s,del){return §B§<div class="src"><div class="grow"><a href="§D§esc(s.url)}" target="_blank" rel="noopener noreferrer">§D§esc(s.title)} §D§ext}</a><div class="host">§D§esc(host(s.url))}</div></div><div class="row" style="gap:6px">§D§s.roles.map(r=>§B§<span class="tag">§D§esc(rname(r))}</span>§B§).join('')}</div>§D§del?§B§<button class="ghost sm" data-del="§D§esc(s.id)}">Hapus</button>§B§:''}</div>§B§}
function side(){const pend=S.approvals.filter(a=>a.status==='pending').length;return §B§<aside><div class="brand"><div class="logo"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V6l8 9 8-9v14"/></svg></div>Norstudio</div>
<nav><div class="lbl">KONTROL</div><button class="nav §D§view==='perm'?'on':''}" data-v="perm"><span class="dot §D§active()?'on':''}"></span>Learning Permission§D§pend?§B§<span class="badge">§D§pend}</span>§B§:''}</button></nav>
<nav><div class="lbl">RUANG KERJA (LIHAT SAJA)</div>§D§ROLES.map(r=>§B§<button class="nav §D§view===r.k?'on':''}" data-v="§D§r.k}"><span class="dot §D§inSession(r.k)?'on':''}"></span>§D§esc(r.n)}<small>§D§inSession(r.k)?'Bekerja':'Idle'}</small></button>§B§).join('')}<div class="nav" style="color:var(--n7);cursor:default"><span class="dot" style="background:transparent;border:1.5px dashed var(--n4)"></span>Creative Director<small>Ditunda</small></div></nav>
<div style="margin-top:auto"><button class="ghost sm" id="out">Keluar</button></div></aside>§B§}
function perm(){const a=active(),P=S.permission;
const pend=S.approvals.filter(x=>x.status==='pending');
return §B§<div class="head"><div style="display:grid;gap:8px"><div class="crumb">Kontrol</div><h1>Learning Permission</h1><p class="muted" style="max-width:640px;font-size:16px;line-height:26px">Atur kapan dan siapa saja yang boleh belajar. Ruang kerja tiap role hanya untuk dilihat.</p></div>
<span class="pillstat §D§a?'on':''}"><span class="dot §D§a?'on':''}"></span>§D§a?'Aktif sampai '+hm(P.until):'Tidak aktif'}</span></div>
<section class="card"><div><h2>§D§a?'Sesi sedang berjalan':'Mulai sesi belajar'}</h2><p class="muted" style="font-size:15px;margin-top:6px">§D§a?'Role yang ikut sesi ini: '+P.roles.map(rname).join(', ')+'. Sesi berhenti sendiri saat waktunya habis.':'Pilih siapa yang boleh belajar di sesi ini, lalu pilih lama waktunya.'}</p></div>
§D§a?'':§B§<div><div class="lbl" style="padding-left:0">SIAPA YANG BOLEH BELAJAR</div><div class="roles">§D§ROLES.map(r=>§B§<button class="rolebox §D§pick.has(r.k)?'on':''}" data-pick="§D§r.k}"><span class="tick">§D§tick}</span>§D§esc(r.n)}</button>§B§).join('')}</div></div>
<div><div class="lbl" style="padding-left:0">DURASI</div><div class="roles">§D§DUR.map(h=>§B§<button class="chip §D§hours===h?'on':''}" data-h="§D§h}">§D§h} jam</button>§B§).join('')}</div></div>§B§}
<div class="row">§D§a?'<button class="ghost" id="stop" style="height:48px;font-size:16px">Hentikan sekarang</button>':§B§<button class="btn" id="start" §D§pick.size?'':'disabled'}>Allow start learning</button><span class="muted" style="font-size:14px">§D§pick.size?pick.size+' role dipilih, '+hours+' jam.':'Pilih minimal satu role.'}</span>§B§}</div>§D§msg?§B§<div class="err">§D§esc(msg)}</div>§B§:''}</section>
§D§pend.map(x=>§B§<section class="warn"><div class="grow" style="display:grid;gap:6px"><div class="k">MINTA IZIN, DARI §D§esc(rname(x.role).toUpperCase())}</div><div style="font-size:17px;line-height:26px;font-weight:700">§D§esc(x.text)}</div><div style="font-size:14px;line-height:22px;color:var(--n9)">§D§esc(x.why)}</div></div><div class="row" style="gap:10px"><button class="ghost" data-ap="§D§x.id}:decline">Tolak</button><button class="btn sm" data-ap="§D§x.id}:approve">Setujui</button></div></section>§B§).join('')}
<section class="card"><h2>Sedang apa para role</h2><div>§D§ROLES.map(r=>{const l=S.activity.find(x=>x.role===r.k);return §B§<div class="ov"><div style="flex:0 0 160px;display:flex;align-items:center;gap:10px;font-weight:700;font-size:15px"><span class="dot §D§inSession(r.k)?'on':''}"></span>§D§esc(r.n)}</div><div class="grow muted" style="font-size:14px">§D§l?esc(l.text)+' ('+hm(l.ts)+')':(inSession(r.k)?'Sesi aktif. Menunggu putaran pertama.':'Idle.')}</div><button class="ghost sm" data-v="§D§r.k}">Lihat ruang</button></div>§B§}).join('')}</div></section>
<section class="card"><div><h2>Sumber belajar</h2><p class="muted" style="font-size:15px;margin-top:6px">Link terbuka di tab baru. Behance tidak bisa dibaca otomatis oleh role, jadi daftar Behance dipakai sebagai pintu masuk untukmu. Tempel link proyek yang menarik di sini kalau mau role menganalisisnya.</p></div>
<div>§D§S.sources.length?S.sources.map(s=>srcRow(s,true)).join(''):'<div class="empty">Belum ada sumber.</div>'}</div>
<form id="addsrc" style="display:grid;gap:14px;padding-top:6px;border-top:1px solid var(--n2)"><div class="lbl" style="padding:14px 0 0">TAMBAH SUMBER</div>
<div class="row"><div class="grow"><input type="url" id="surl" placeholder="https://..." required aria-label="Link sumber"></div><div class="grow"><input type="text" id="stitle" placeholder="Nama (boleh kosong)" aria-label="Nama sumber"></div></div>
<div class="roles">§D§ROLES.map(r=>§B§<button type="button" class="rolebox §D§addRoles.has(r.k)?'on':''}" data-addr="§D§r.k}"><span class="tick">§D§tick}</span>§D§esc(r.n)}</button>§B§).join('')}</div>
<div class="row"><button class="btn sm" type="submit">Tambah sumber</button><span class="muted" style="font-size:13px">Pilih role yang akan memakainya. Kosong berarti semua role.</span></div></form></section>§B§}
function role(k){const r=ROLES.find(x=>x.k===k),act=S.activity.filter(x=>x.role===k),nts=S.notes.filter(x=>x.role===k),srcs=S.sources.filter(s=>s.roles.includes(k));
return §B§<div class="head"><div style="display:grid;gap:8px"><div class="crumb">Ruang kerja / §D§esc(r.n)}</div><h1>§D§esc(r.n)}</h1><p class="muted" style="max-width:640px;font-size:16px;line-height:26px">§D§esc(r.d)}</p></div><button class="ghost" data-v="perm">Atur di Learning Permission</button></div>
<section class="card"><div class="head" style="align-items:center"><h2>Sedang dikerjakan</h2><span class="pillstat §D§inSession(k)?'on':''}" style="height:32px;font-size:13px"><span class="dot §D§inSession(k)?'on':''}"></span>§D§inSession(k)?'Aktif sampai '+hm(S.permission.until):'Idle'}</span></div>
§D§act.length?§B§<div>§D§act.slice(0,12).map(x=>§B§<div class="log"><time>§D§hm(x.ts)}</time><span>§D§esc(x.text)}</span></div>§B§).join('')}</div>§B§:'<div class="empty">Belum ada aktivitas. Aktivitas muncul di sini setelah sesi belajar berjalan.</div>'}</section>
<section class="card"><h2>Catatan belajar</h2>§D§nts.length?nts.slice(0,10).map(n=>§B§<div style="display:grid;gap:6px;padding-bottom:16px;border-bottom:1px solid var(--n2)"><div style="font-weight:700">§D§esc(n.title)}</div><div class="muted" style="font-size:14px;line-height:22px">§D§esc(n.body)}</div><div class="muted" style="font-size:12px">§D§hm(n.ts)}</div></div>§B§).join(''):'<div class="empty">Belum ada catatan.</div>'}</section>
<section class="card"><h2>Sumber untuk §D§esc(r.n)}</h2><div>§D§srcs.length?srcs.map(s=>srcRow(s,false)).join(''):'<div class="empty">Belum ada sumber untuk role ini.</div>'}</div></section>§B§}
function draw(){if(!S)return;$('#app').innerHTML=side()+'<main>'+(view==='perm'?perm():role(view))+'</main>';bind()}
function bind(){
document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{view=b.dataset.v;msg='';draw();scrollTo(0,0)});
document.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{const k=b.dataset.pick;pick.has(k)?pick.delete(k):pick.add(k);draw()});
document.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{hours=+b.dataset.h;draw()});
document.querySelectorAll('[data-addr]').forEach(b=>b.onclick=()=>{const k=b.dataset.addr;addRoles.has(k)?addRoles.delete(k):addRoles.add(k);const u=$('#surl').value,t=$('#stitle').value;draw();$('#surl').value=u;$('#stitle').value=t});
const st=$('#start');if(st)st.onclick=async()=>{try{msg='';S=await api('permission/start','POST',{hours,roles:[...pick]});draw()}catch(e){msg=e.message;draw()}};
const sp=$('#stop');if(sp)sp.onclick=async()=>{S=await api('permission/stop','POST',{});draw()};
document.querySelectorAll('[data-ap]').forEach(b=>b.onclick=async()=>{const[i,a]=b.dataset.ap.split(':');S=await api('approvals/'+i+'/'+a,'POST',{});draw()});
document.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{if(!confirm('Hapus sumber ini?'))return;S=await api('sources/'+encodeURIComponent(b.dataset.del),'DELETE');draw()});
const f=$('#addsrc');if(f)f.onsubmit=async e=>{e.preventDefault();try{msg='';S=await api('sources','POST',{url:$('#surl').value.trim(),title:$('#stitle').value.trim(),roles:[...(addRoles.size?addRoles:ROLES.map(r=>r.k))]});addRoles=new Set();draw()}catch(er){msg=er.message;draw()}};
const o=$('#out');if(o)o.onclick=async()=>{await api('logout','POST',{});location.href='/login'}}
load();setInterval(()=>{if(document.visibilityState==='visible'&&!document.activeElement?.matches('input'))load().catch(()=>{})},30000);
</script>
</body>
</html>
`);
export const LOGIN = fix(String.raw`<!doctype html>
<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Masuk, Norstudio</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;600;700;800&display=swap">
<style>*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#fff;color:#29282D;font:400 16px/24px Manrope,system-ui,sans-serif}
form{width:min(380px,92vw);padding:28px;border:1px solid #E5E4E7;border-radius:12px;display:grid;gap:16px}
h1{margin:0;font-size:24px;line-height:32px}p{margin:0;color:#727077;font-size:14px}
input{height:48px;padding:0 14px;border:1px solid #BFBEC4;border-radius:12px;font:inherit;width:100%}
button{height:48px;border:0;border-radius:12px;background:#29282D;color:#fff;font:600 16px Manrope,sans-serif;cursor:pointer;transition:box-shadow 240ms cubic-bezier(.22,1,.36,1)}
button:hover{box-shadow:0 2px 4px 0 rgb(40 41 61/4%),0 8px 16px 0 rgb(96 97 112/16%)}
:focus-visible{outline:2px solid #29282D;outline-offset:2px}.e{color:#C22;font-size:14px;min-height:20px}</style></head>
<body><form id="f"><h1>Norstudio</h1><p>Halaman ini hanya untuk pemilik. Masukkan kode akses.</p>
<input type="password" id="p" placeholder="Kode akses" autocomplete="current-password" required aria-label="Kode akses" autofocus>
<div class="e" id="e" role="alert"></div><button type="submit">Masuk</button></form>
<script>f.onsubmit=async e=>{e.preventDefault();const r=await fetch('/api/login',{method:'POST',headers:{'content-type':'application/json','x-ns':'1'},body:JSON.stringify({passcode:p.value})});if(r.ok)location.href='/';else{document.getElementById('e').textContent=r.status===429?'Terlalu banyak percobaan. Coba lagi nanti.':'Kode akses salah.'}}</script></body></html>
`);
