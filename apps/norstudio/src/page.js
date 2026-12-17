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
/* Token dari norvault.septiandwirestu.com/foundation (light only, hitam putih). */
:root{
--n0:#FFFFFF;--n1:#F2F2F3;--n2:#E5E4E7;--n3:#D8D7DB;--n4:#BFBEC4;--n5:#A5A4AA;--n6:#8B8A91;--n7:#727077;--n8:#58565E;--n9:#3E3C44;--n10:#29282D;
--s1:#E7FAF5;--s6:#13CE96;--s9:#0B7556;
--w1:#FFFAEC;--w6:#FFCC3D;--w10:#735C1B;
--e6:#FF4949;--e8:#B53434;
--fluid:cubic-bezier(.22,1,.36,1);--fluid-io:cubic-bezier(.65,0,.35,1);
--fast:150ms;--base:240ms;--slow:400ms;
--elev4:0 2px 4px 0 rgb(40 41 61/4%),0 8px 16px 0 rgb(96 97 112/16%);
}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--n0);color:var(--n10);font:400 16px/24px Manrope,ui-sans-serif,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
button,input{font:inherit;color:inherit;margin:0}
button{cursor:pointer}
:focus-visible{outline:2px solid var(--n10);outline-offset:2px}
p{margin:0}
h1,h2{margin:0}
a{color:inherit}

/* Tipografi: Title 3 40/52, Subtitle 1 22/32, Body 16/24, Body Small 14/24, Label 12/18, Badge 10/16 */
.t-title{font-size:40px;line-height:52px;font-weight:700;letter-spacing:-.01em}
.t-sub{font-size:22px;line-height:32px;font-weight:600}
.t-body{font-size:16px;line-height:24px}
.t-sm{font-size:14px;line-height:24px}
.t-label{font-size:12px;line-height:18px;font-weight:600;letter-spacing:.04em;color:var(--n7)}
.muted{color:var(--n7)}

.app{display:flex;flex-wrap:wrap;min-height:100vh}
aside{position:sticky;top:0;height:100vh;overflow-y:auto;align-self:flex-start;flex:1 1 272px;max-width:304px;min-width:260px;padding:24px 16px;display:flex;flex-direction:column;gap:24px;border-right:1px solid var(--n2)}
main{flex:999 1 560px;min-width:0;padding:40px 40px 72px;display:flex;flex-direction:column;gap:28px}
main.rise>*{animation:rise var(--base) var(--fluid) both}
main.rise>*:nth-child(2){animation-delay:40ms}main.rise>*:nth-child(3){animation-delay:80ms}main.rise>*:nth-child(n+4){animation-delay:120ms}
@keyframes rise{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}

.brand{display:flex;align-items:center;gap:12px;padding:0 8px;font-size:18px;line-height:30px;font-weight:800;letter-spacing:-.01em}
.logo{width:32px;height:32px;border-radius:9999px;background:var(--n10);display:flex;align-items:center;justify-content:center}
.grp{display:flex;flex-direction:column;gap:2px}
.grp .t-label{padding:0 12px 8px}

/* Ikon: Solar Outline, 1.5 */
.ic{width:18px;height:18px;flex:none;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}

/* Fluid hover: satu highlight yang meluncur antar item. */
.fg{position:relative}
.fh,.fa,.sg{position:absolute;left:0;top:0;pointer-events:none;border-radius:9999px;will-change:transform,width,height}
.fh{background:rgb(0 0 0/5%);opacity:0;z-index:0;transition:transform 320ms var(--fluid),width 320ms var(--fluid),height 320ms var(--fluid),opacity var(--fast) var(--fluid)}
.fa{background:var(--n1);z-index:0;transition:transform 400ms var(--fluid),width 400ms var(--fluid),height 400ms var(--fluid),opacity var(--base) var(--fluid)}
.fg.cards .fh{border-radius:16px}

/* Menu item: pill 32px, label naik ke salinannya saat hover */
.mi{position:relative;z-index:1;display:flex;align-items:center;gap:8px;width:100%;height:32px;padding:0 12px;border:0;border-radius:9999px;background:transparent;color:var(--n9);text-align:left;font-size:14px;font-weight:500}
.mi.on{font-weight:600}
.tk{position:relative;display:block;height:24px;overflow:hidden;flex:1 1 auto;min-width:0}
.tk>span{display:flex;flex-direction:column;transition:transform var(--base) var(--fluid)}
.tk b{display:block;height:24px;line-height:24px;font-weight:inherit;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mi:hover .tk>span,.mi:focus-visible .tk>span{transform:translateY(-50%)}
.mi small{margin-left:auto;font-size:12px;line-height:18px;font-weight:500;color:var(--n7)}
.mi.soon{color:var(--n7);cursor:default}
.dot{width:8px;height:8px;border-radius:9999px;background:var(--n5);flex:none;transition:background var(--base) var(--fluid)}
.dot.on{background:var(--s6)}
.dot.dash{background:transparent;border:1.5px dashed var(--n4)}
.badge{min-width:20px;height:20px;padding:0 6px;border-radius:9999px;background:var(--w6);font-size:10px;line-height:16px;font-weight:700;display:inline-flex;align-items:center;justify-content:center;margin-left:auto}

/* Tombol: pill, overlay hitam untuk state (hover 40 / press 55 untuk fill) */
.btn{position:relative;isolation:isolate;overflow:clip;display:inline-flex;align-items:center;justify-content:center;gap:6px;flex:none;border:0;border-radius:9999px;font-weight:600;letter-spacing:.01em;white-space:nowrap;user-select:none;
transition:box-shadow var(--fast) var(--fluid),transform var(--fast) var(--fluid),background var(--fast) var(--fluid)}
.btn::before{content:"";position:absolute;inset:0;z-index:-1;border-radius:inherit;background:#000;opacity:0;transition:opacity var(--fast) var(--fluid)}
.btn:active:not(:disabled){transform:scale(.98)}
.btn.lg{height:48px;padding:0 20px;font-size:16px;line-height:24px}
.btn.md{height:36px;padding:0 16px;font-size:14px;line-height:24px}
.btn.sm{height:32px;padding:0 12px;font-size:14px;line-height:24px}
.btn.xs{height:24px;padding:0 10px;font-size:12px;line-height:18px}
.btn.fill{background:var(--n10);color:var(--n0)}
.btn.fill:hover:not(:disabled)::before{opacity:.4}
.btn.fill:hover:not(:disabled){box-shadow:var(--elev4)}
.btn.fill:active:not(:disabled)::before{opacity:.55}
.btn.fill:active:not(:disabled){box-shadow:none}
.btn.outline{border:1px solid var(--n4);background:transparent;color:var(--n10)}
.btn.outline::before{inset:-1px}
.btn.outline:hover:not(:disabled)::before,.btn.ghost:hover:not(:disabled)::before{opacity:.05}
.btn.outline:active:not(:disabled)::before,.btn.ghost:active:not(:disabled)::before{opacity:.2}
.btn.ghost{background:transparent;color:var(--n10)}
.btn:disabled{background:var(--n3);color:var(--n4);border-color:var(--n3);cursor:not-allowed}
.btn.outline:disabled{background:transparent;border-color:var(--n3);color:var(--n3)}

/* Pilihan role: pill, terpilih = hitam */
.pick{display:inline-flex;align-items:center;gap:8px;height:36px;padding:0 14px 0 10px;border-radius:9999px;border:1px solid var(--n4);background:transparent;color:var(--n10);font-size:14px;line-height:24px;font-weight:600;position:relative;isolation:isolate;overflow:clip;transition:background var(--base) var(--fluid),color var(--base) var(--fluid),border-color var(--base) var(--fluid),transform var(--fast) var(--fluid)}
.pick::before{content:"";position:absolute;inset:-1px;z-index:-1;border-radius:inherit;background:#000;opacity:0;transition:opacity var(--fast) var(--fluid)}
.pick:hover::before{opacity:.05}
.pick:active{transform:scale(.98)}
.pick .box{width:18px;height:18px;border-radius:9999px;border:1.5px solid var(--n4);display:inline-flex;align-items:center;justify-content:center;flex:none;transition:background var(--base) var(--fluid),border-color var(--base) var(--fluid)}
.pick .box svg{width:12px;height:12px;stroke:var(--n10);stroke-width:2.6;fill:none;stroke-linecap:round;stroke-linejoin:round;opacity:0;transform:scale(.6);transition:opacity var(--base) var(--fluid),transform var(--base) var(--fluid)}
.pick.on{background:var(--n10);border-color:var(--n10);color:var(--n0)}
.pick.on::before{background:#fff}
.pick.on:hover::before{opacity:.1}
.pick.on .box{background:var(--n0);border-color:var(--n0)}
.pick.on .box svg{opacity:1;transform:none}

/* Tabs: pill putih meluncur di track abu-abu; label non aktif 58% */
.seg{position:relative;display:inline-flex;align-items:center;gap:4px;padding:4px;border-radius:9999px;background:var(--n1);max-width:100%}
.sg{background:var(--n0);box-shadow:0 1px 2px 0 rgb(0 0 0/12%);z-index:0;transition:transform 500ms var(--fluid),width 500ms var(--fluid)}
.seg{overflow-x:auto}.seg button{position:relative;z-index:1;flex:none;height:32px;padding:0 14px;border:0;border-radius:9999px;background:transparent;font-size:14px;line-height:24px;font-weight:600;color:rgb(41 40 45/58%);transition:color var(--slow) var(--fluid)}
.seg button:hover,.seg button[aria-checked=true]{color:var(--n10)}

.card{padding:28px;border:1px solid var(--n2);border-radius:16px;display:flex;flex-direction:column;gap:20px}
.crumb{font-size:14px;line-height:24px;font-weight:600;color:var(--n7)}
.row{display:flex;flex-wrap:wrap;gap:12px;align-items:center}
.head{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:16px}
.status{display:inline-flex;align-items:center;gap:10px;height:32px;padding:0 14px;border-radius:9999px;border:1px solid var(--n2);background:var(--n1);font-size:14px;line-height:24px;font-weight:600;color:var(--n8);transition:background var(--base) var(--fluid),border-color var(--base) var(--fluid),color var(--base) var(--fluid)}
.status.on{background:var(--s1);border-color:var(--s6);color:var(--s9)}

/* Baris sumber */
.src{position:relative;z-index:1;display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px;padding:12px 16px;border-radius:16px}
.lnk{font-size:16px;line-height:24px;font-weight:600;text-decoration:none;display:inline-flex;align-items:center;gap:6px;background:linear-gradient(currentColor,currentColor) 0 100%/0 1px no-repeat;transition:background-size var(--base) var(--fluid)}
.src:hover .lnk,.lnk:focus-visible{background-size:100% 1px}
.host{font-size:12px;line-height:18px;color:var(--n7)}
.tag{height:24px;padding:0 10px;border-radius:9999px;border:1px solid var(--n3);font-size:12px;line-height:18px;font-weight:600;color:var(--n8);display:inline-flex;align-items:center}
.grow{flex:1 1 240px;min-width:0}
.ov{position:relative;z-index:1;display:flex;flex-wrap:wrap;align-items:center;gap:8px 20px;padding:12px 16px;border-radius:16px}
input[type=text],input[type=url],input[type=password]{height:48px;padding:0 20px;border:1px solid var(--n4);border-radius:9999px;background:var(--n0);width:100%;font-size:16px;transition:border-color var(--fast) var(--fluid)}
input:hover{border-color:var(--n7)}
input::placeholder{color:var(--n5)}
.warn{padding:24px 28px;border:1px solid var(--w6);background:var(--w1);border-radius:16px;display:flex;flex-wrap:wrap;align-items:center;gap:20px}
.warn .k{font-size:12px;line-height:18px;font-weight:700;color:var(--w10);letter-spacing:.04em}
.empty{padding:20px;border:1px dashed var(--n4);border-radius:16px;color:var(--n7);font-size:14px;line-height:24px}
.log{display:flex;gap:12px;padding:12px 0;border-top:1px solid var(--n2);font-size:14px;line-height:24px}
.log time{width:56px;flex:none;color:var(--n7)}
.err{color:var(--e8);font-size:14px;line-height:24px}
.think{display:flex;align-items:center;gap:12px;font-size:18px;line-height:30px;font-weight:600}
.spark svg{display:block;width:22px;height:22px;fill:none;stroke:var(--n10);stroke-width:1.6;stroke-linecap:round;animation:spin 2.4s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
.shim{background:linear-gradient(90deg,var(--n7) 0%,var(--n10) 45%,var(--n7) 90%) 0 0/220% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:shim 1.8s linear infinite}
@keyframes shim{from{background-position:120% 0}to{background-position:-100% 0}}
.dots{display:inline-flex;gap:4px}.dots i{width:5px;height:5px;border-radius:9999px;background:var(--n7);animation:blink 1.2s var(--fluid-io) infinite}.dots i:nth-child(2){animation-delay:.15s}.dots i:nth-child(3){animation-delay:.3s}
@keyframes blink{0%,80%,100%{opacity:.25}40%{opacity:1}}
.dot.live{animation:ring 1.6s ease-out infinite}
@keyframes ring{from{box-shadow:0 0 0 0 rgb(19 206 150/45%)}to{box-shadow:0 0 0 8px rgb(19 206 150/0)}}
.bw{position:relative;border:1px solid var(--n3);border-radius:16px;overflow:hidden;background:var(--n0)}
.bt{display:flex;gap:4px;padding:8px 8px 0;background:var(--n1);overflow-x:auto}
.tab{display:flex;flex:none;align-items:center;gap:8px;height:34px;max-width:220px;padding:0 12px;border-radius:12px 12px 0 0;text-decoration:none;font-size:13px;line-height:18px;font-weight:500;color:var(--n7);transition:background var(--base) var(--fluid),color var(--base) var(--fluid)}
.tab.on{background:var(--n0);color:var(--n10);font-weight:600}
.tab:hover:not(.on){background:rgb(0 0 0/5%)}
.fav{width:16px;height:16px;border-radius:9999px;background:var(--n10);color:#fff;font-size:9px;line-height:16px;text-align:center;font-weight:700;flex:none}
.tl{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ba{display:flex;align-items:center;gap:8px;margin:8px;height:36px;padding:0 14px;border-radius:9999px;background:var(--n1);font-size:13px;line-height:18px;color:var(--n8);min-width:0}
.ba .ic{width:16px;height:16px}
.url{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-decoration:none;color:inherit}.url:hover{text-decoration:underline}
.ld{position:absolute;left:0;top:0;height:2px;width:40%;background:var(--n10);animation:load 1.4s var(--fluid-io) infinite}
@keyframes load{from{transform:translateX(-100%)}to{transform:translateX(260%)}}
a.btn{text-decoration:none}
.gal{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}
.gi{position:relative;z-index:1;display:flex;flex-direction:column;gap:12px;padding:12px;border-radius:16px}
.gp{display:block;border:1px solid var(--n2);border-radius:12px;overflow:hidden;background:var(--n0);aspect-ratio:1}
.gp img{display:block;width:100%;height:100%;object-fit:contain}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{transition-duration:0ms!important;animation:none!important}}
@media (max-width:720px){main{padding:28px 20px 56px}.t-title{font-size:32px;line-height:44px}aside{position:static;height:auto;max-width:none;border-right:0;border-bottom:1px solid var(--n2)}}
</style>
</head>
<body>
<div class="app" id="app"></div>
<script>
const ROLES=[{k:'ad',n:'Art Director',d:'Mengumpulkan referensi arah visual kampanye dan merangkum polanya dengan kata-katanya sendiri.'},{k:'gb',n:'Graphic & Brand',d:'Mempelajari sistem identitas, logo, tipografi, dan kemasan, lalu membuat latihan panduan merek mini.'},{k:'il',n:'Illustrator',d:'Mempelajari gaya, komposisi, dan palet ilustrasi, lalu membuat ilustrasi latihan dalam kode (SVG).'}];
const DUR=[10,15,30,60,120,180,300];const dl=m=>m<60?m+' mnt':(m/60)+' jam';
const LS={thinking:'Sedang berpikir',browsing:'Membuka browser',reading:'Membaca halaman',analyzing:'Memproses data',writing:'Menulis catatan',idle:'Menunggu'};
let S=null,view='perm',mins=120,pick=new Set(ROLES.map(r=>r.k)),addRoles=new Set(),msg='',rise=false,refocus=null;
const $=s=>document.querySelector(s);
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hm=ts=>new Date(ts).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}).replace(':','.');
const host=u=>{try{return new URL(u).host.replace(/^www\./,'')}catch{return u}};
const rname=k=>(ROLES.find(r=>r.k===k)||{n:k}).n;
async function api(path,method='GET',body){const r=await fetch('/api/'+path,{method,headers:{'content-type':'application/json','x-ns':'1'},body:body?JSON.stringify(body):undefined});if(r.status===401){location.replace('/login');return}const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'Gagal');return j}
async function load(){S=await api('state');draw()}
const active=()=>S&&S.permission.until>Date.now();
const inSession=k=>active()&&S.permission.roles.includes(k);
const P={shield:'<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/>',user:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.8-3.5 3.7-5 7-5s6.2 1.5 7 5"/>',ext:'<path d="M7 17L17 7M9 7h8v8"/>',out:'<path d="M10 4H6a2 2 0 00-2 2v12a2 2 0 002 2h4M15 8l4 4-4 4M19 12H9"/>',logo:'<path d="M4 20V6l8 9 8-9v14"/>',lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',spin:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/>'};
const ic=(n,s)=>§B§<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"§D§s?§B§ style="width:§D§s}px;height:§D§s}px"§B§:''}>§D§P[n]}</svg>§B§;
const chk='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>';
const ticker=l=>§B§<span class="tk"><span><b>§D§esc(l)}</b><b aria-hidden="true">§D§esc(l)}</b></span></span>§B§;
const liveOf=k=>{const l=(S.live||[]).find(x=>x.role===k);return l&&inSession(k)&&l.state!=='idle'&&Date.now()-l.ts<120000?l:null};
function liveCard(k){const l=liveOf(k);
if(!l)return §B§<section class="card"><div class="head" style="align-items:center"><h2 class="t-sub">Live</h2><span class="status"><span class="dot"></span>Tidak ada aktivitas</span></div><div class="empty">§D§inSession(k)?'Sesi aktif. Menunggu role mulai bekerja.':'Role ini sedang tidak belajar. Indikator live muncul di sini saat sesi berjalan.'}</div></section>§B§;
const tabs=l.tabs||[],cur=tabs.find(t=>t.active)||tabs[0];
const br=tabs.length?§B§<div class="bw">§D§l.state==='browsing'||l.state==='reading'?'<i class="ld"></i>':''}<div class="bt">§D§tabs.map(t=>§B§<a class="tab §D§t===cur?'on':''}" href="§D§esc(t.url)}" target="_blank" rel="noopener noreferrer" title="§D§esc(t.url)}"><span class="fav">§D§esc((host(t.url)[0]||'•').toUpperCase())}</span><span class="tl">§D§esc(t.title||host(t.url))}</span></a>§B§).join('')}</div><div class="ba">§D§ic('lock')}<a class="url" href="§D§esc(cur.url)}" target="_blank" rel="noopener noreferrer">§D§esc(cur.url)}</a></div></div><p class="host">Daftar halaman yang sedang dibuka role. Ini bukan rekaman layar.</p>§B§:'';
return §B§<section class="card"><div class="head" style="align-items:center"><h2 class="t-sub">Live</h2><span class="status on"><span class="dot on live"></span>§D§esc(LS[l.state])}</span></div><div class="think"><span class="spark"><svg viewBox="0 0 24 24" aria-hidden="true">§D§P.spin}</svg></span><span class="shim">§D§esc(LS[l.state])}</span><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span></div>§D§l.text?§B§<p class="t-sm muted">§D§esc(l.text)}</p>§B§:''}§D§br}</section>§B§}
function galCard(k){const g=(S.gallery||[]).filter(x=>x.role===k);
return §B§<section class="card"><div><h2 class="t-sub">Galeri</h2><p class="t-sm muted" style="margin-top:4px">Gambar latihan buatan role, dibuat dalam kode (SVG). Hanya untuk dilihat dan diunduh.</p></div>§D§g.length?§B§<div class="fg cards gal" data-fg="gal">§D§g.slice(0,12).map(x=>§B§<div class="gi"><a class="gp" href="/api/gallery/§D§x.id}/svg" target="_blank" rel="noopener noreferrer" aria-label="Buka §D§esc(x.title)}"><img src="/api/gallery/§D§x.id}/svg" alt="§D§esc(x.title)}" loading="lazy"></a><div style="display:grid;gap:4px"><div style="font-weight:700;font-size:14px;line-height:24px">§D§esc(x.title)}</div>§D§x.note?§B§<div class="t-sm muted">§D§esc(x.note)}</div>§B§:''}<div class="row" style="justify-content:space-between;margin-top:4px"><span class="host">§D§hm(x.ts)}</span><a class="btn outline xs" href="/api/gallery/§D§x.id}/svg?dl=1" download>Unduh</a></div></div></div>§B§).join('')}</div>§B§:'<div class="empty">Belum ada gambar. Gambar latihan muncul di sini setelah putaran belajar berikutnya.</div>'}</section>§B§}
function srcRow(s,del){return §B§<div class="src"><div class="grow"><a class="lnk" href="§D§esc(s.url)}" target="_blank" rel="noopener noreferrer">§D§esc(s.title)}§D§ic('ext',14)}</a><div class="host">§D§esc(host(s.url))}</div></div><div class="row" style="gap:6px">§D§s.roles.map(r=>§B§<span class="tag">§D§esc(rname(r))}</span>§B§).join('')}</div>§D§del?§B§<button class="btn ghost sm" data-del="§D§esc(s.id)}">Hapus</button>§B§:''}</div>§B§}
function side(){const pend=S.approvals.filter(a=>a.status==='pending').length;return §B§<aside><div class="brand"><div class="logo"><svg class="ic" viewBox="0 0 24 24" style="stroke:#fff;width:18px;height:18px" aria-hidden="true">§D§P.logo}</svg></div>Norstudio</div>
<div class="grp"><div class="t-label">KONTROL</div><div class="fg" data-fg="nav1"><button class="mi §D§view==='perm'?'on':''}" data-v="perm">§D§ic('shield')}§D§ticker('Learning Permission')}§D§pend?§B§<span class="badge">§D§pend}</span>§B§:''}</button></div></div>
<div class="grp"><div class="t-label">RUANG KERJA (LIHAT SAJA)</div><div class="fg" data-fg="nav2">§D§ROLES.map(r=>§B§<button class="mi §D§view===r.k?'on':''}" data-v="§D§r.k}"><span class="dot §D§inSession(r.k)?'on':''}"></span>§D§ticker(r.n)}<small>§D§inSession(r.k)?'Bekerja':'Idle'}</small></button>§B§).join('')}<div class="mi soon" style="width:100%"><span class="dot dash"></span><span class="tk"><span><b>Creative Director</b></span></span><small>Ditunda</small></div></div></div>
<div style="margin-top:auto"><div class="fg" data-fg="nav3"><button class="mi" id="out">§D§ic('out')}§D§ticker('Keluar')}</button></div></div></aside>§B§}
function perm(){const a=active(),P_=S.permission;
const pend=S.approvals.filter(x=>x.status==='pending');
return §B§<div class="head"><div style="display:grid;gap:8px"><div class="crumb">Kontrol</div><h1 class="t-title">Learning Permission</h1><p class="t-body muted" style="max-width:640px">Atur kapan dan siapa saja yang boleh belajar. Ruang kerja tiap role hanya untuk dilihat.</p></div>
<span class="status §D§a?'on':''}"><span class="dot §D§a?'on':''}"></span>§D§a?'Aktif sampai '+hm(P_.until):'Tidak aktif'}</span></div>
<section class="card"><div><h2 class="t-sub">§D§a?'Sesi sedang berjalan':'Mulai sesi belajar'}</h2><p class="t-sm muted" style="margin-top:4px">§D§a?'Role yang ikut sesi ini: '+P_.roles.map(rname).join(', ')+'. Sesi berhenti sendiri saat waktunya habis.':'Pilih siapa yang boleh belajar di sesi ini, lalu pilih lama waktunya.'}</p></div>
§D§a?'':§B§<div style="display:grid;gap:10px"><div class="t-label">SIAPA YANG BOLEH BELAJAR</div><div class="row" style="gap:8px">§D§ROLES.map(r=>§B§<button class="pick §D§pick.has(r.k)?'on':''}" data-pick="§D§r.k}" aria-pressed="§D§pick.has(r.k)}"><span class="box">§D§chk}</span>§D§esc(r.n)}</button>§B§).join('')}</div></div>
<div style="display:grid;gap:10px"><div class="t-label">DURASI</div><div><div class="seg" role="radiogroup" aria-label="Durasi sesi"><i class="sg" aria-hidden="true"></i>§D§DUR.map(h=>§B§<button type="button" role="radio" aria-checked="§D§mins===h}" tabindex="§D§mins===h?0:-1}" data-h="§D§h}">§D§dl(h)}</button>§B§).join('')}</div></div></div>§B§}
<div class="row">§D§a?'<button class="btn outline lg" id="stop">Hentikan sekarang</button>':§B§<button class="btn fill lg" id="start" §D§pick.size?'':'disabled'}>Allow start learning</button><span class="t-sm muted">§D§pick.size?pick.size+' role dipilih, '+dl(mins)+'.':'Pilih minimal satu role.'}</span>§B§}</div>§D§msg?§B§<div class="err" role="alert">§D§esc(msg)}</div>§B§:''}</section>
§D§pend.map(x=>§B§<section class="warn"><div class="grow" style="display:grid;gap:4px"><div class="k">MINTA IZIN, DARI §D§esc(rname(x.role).toUpperCase())}</div><div style="font-size:18px;line-height:30px;font-weight:700">§D§esc(x.text)}</div><div class="t-sm" style="color:var(--n9)">§D§esc(x.why)}</div></div><div class="row" style="gap:8px"><button class="btn outline md" data-ap="§D§x.id}:decline">Tolak</button><button class="btn fill md" data-ap="§D§x.id}:approve">Setujui</button></div></section>§B§).join('')}
<section class="card"><h2 class="t-sub">Sedang apa para role</h2><div class="fg cards" data-fg="ov">§D§ROLES.map(r=>{const l=S.activity.find(x=>x.role===r.k),lv=liveOf(r.k);return §B§<div class="ov"><div style="flex:0 0 160px;display:flex;align-items:center;gap:10px;font-weight:700;font-size:14px;line-height:24px"><span class="dot §D§inSession(r.k)?'on':''} §D§lv?'live':''}"></span>§D§esc(r.n)}</div><div class="grow t-sm muted">§D§lv?'<span class="shim">'+esc(LS[lv.state])+'</span> '+esc(lv.text||''):l?esc(l.text)+' ('+hm(l.ts)+')':(inSession(r.k)?'Sesi aktif. Menunggu putaran pertama.':'Idle.')}</div><button class="btn outline sm" data-v="§D§r.k}">Lihat ruang</button></div>§B§}).join('')}</div></section>
<section class="card"><div><h2 class="t-sub">Sumber belajar</h2><p class="t-sm muted" style="margin-top:4px">Link terbuka di tab baru. Behance tidak bisa dibaca otomatis oleh role, jadi daftar Behance dipakai sebagai pintu masuk untukmu. Tempel link proyek yang menarik di sini kalau mau role menganalisisnya.</p></div>
<div class="fg cards" data-fg="src">§D§S.sources.length?S.sources.map(s=>srcRow(s,true)).join(''):'<div class="empty">Belum ada sumber.</div>'}</div>
<form id="addsrc" style="display:grid;gap:14px;padding-top:20px;border-top:1px solid var(--n2)"><div class="t-label">TAMBAH SUMBER</div>
<div class="row"><div class="grow"><input type="url" id="surl" placeholder="https://..." required aria-label="Link sumber"></div><div class="grow"><input type="text" id="stitle" placeholder="Nama (boleh kosong)" aria-label="Nama sumber"></div></div>
<div class="row" style="gap:8px">§D§ROLES.map(r=>§B§<button type="button" class="pick §D§addRoles.has(r.k)?'on':''}" data-addr="§D§r.k}" aria-pressed="§D§addRoles.has(r.k)}"><span class="box">§D§chk}</span>§D§esc(r.n)}</button>§B§).join('')}</div>
<div class="row"><button class="btn fill md" type="submit">Tambah sumber</button><span class="t-sm muted">Pilih role yang akan memakainya. Kosong berarti semua role.</span></div></form></section>§B§}
function role(k){const r=ROLES.find(x=>x.k===k),act=S.activity.filter(x=>x.role===k),nts=S.notes.filter(x=>x.role===k),srcs=S.sources.filter(s=>s.roles.includes(k));
return §B§<div class="head"><div style="display:grid;gap:8px"><div class="crumb">Ruang kerja / §D§esc(r.n)}</div><h1 class="t-title">§D§esc(r.n)}</h1><p class="t-body muted" style="max-width:640px">§D§esc(r.d)}</p></div><button class="btn outline md" data-v="perm">Atur di Learning Permission</button></div>
§D§liveCard(k)}
§D§galCard(k)}
<section class="card"><div class="head" style="align-items:center"><h2 class="t-sub">Sedang dikerjakan</h2><span class="status §D§inSession(k)?'on':''}"><span class="dot §D§inSession(k)?'on':''}"></span>§D§inSession(k)?'Aktif sampai '+hm(S.permission.until):'Idle'}</span></div>
§D§act.length?§B§<div>§D§act.slice(0,12).map(x=>§B§<div class="log"><time>§D§hm(x.ts)}</time><span>§D§esc(x.text)}</span></div>§B§).join('')}</div>§B§:'<div class="empty">Belum ada aktivitas. Aktivitas muncul di sini setelah sesi belajar berjalan.</div>'}</section>
<section class="card"><h2 class="t-sub">Catatan belajar</h2>§D§nts.length?nts.slice(0,10).map(n=>§B§<div style="display:grid;gap:4px;padding-bottom:16px;border-bottom:1px solid var(--n2)"><div style="font-weight:700">§D§esc(n.title)}</div><div class="t-sm muted">§D§esc(n.body)}</div><div class="host">§D§hm(n.ts)}</div></div>§B§).join(''):'<div class="empty">Belum ada catatan.</div>'}</section>
<section class="card"><h2 class="t-sub">Sumber untuk §D§esc(r.n)}</h2><div class="fg cards" data-fg="rsrc">§D§srcs.length?srcs.map(s=>srcRow(s,false)).join(''):'<div class="empty">Belum ada sumber untuk role ini.</div>'}</div></section>§B§}

/* Fluid motion */
const last={};
function place(el,t){const pr=el.parentElement.getBoundingClientRect(),r=t.getBoundingClientRect();el.style.transform='translate('+(r.left-pr.left-el.parentElement.clientLeft)+'px,'+(r.top-pr.top-el.parentElement.clientTop)+'px)';el.style.width=r.width+'px';el.style.height=r.height+'px'}
function glide(el,t,key){const p=last[key];if(p){el.style.transition='none';el.style.transform=p.tf;el.style.width=p.w;el.style.height=p.h;el.getBoundingClientRect();el.style.transition=''}place(el,t);last[key]={tf:el.style.transform,w:el.style.width,h:el.style.height}}
function fluidGroup(c,sel){
const h=document.createElement('span');h.className='fh';h.setAttribute('aria-hidden','true');c.prepend(h);let shown=false;
const show=t=>{if(!shown){h.style.transition='none';place(h,t);h.getBoundingClientRect();h.style.transition=''}place(h,t);h.style.opacity=1;shown=true};
const hide=()=>{h.style.opacity=0;shown=false};
c.querySelectorAll(sel).forEach(i=>{i.addEventListener('pointerenter',()=>show(i));i.addEventListener('focus',()=>{if(i.matches(':focus-visible'))show(i)})});
c.addEventListener('pointerleave',hide);c.addEventListener('focusout',e=>{if(!c.contains(e.relatedTarget))hide()})}
function motion(){
document.querySelectorAll('.fg').forEach(c=>{const k=c.dataset.fg;
if(k==='nav1'||k==='nav2'||k==='nav3'){fluidGroup(c,'.mi:not(.soon)');}
else fluidGroup(c,'.src,.ov,.gi')});
/* pill aktif di sidebar meluncur antar menu */
const nav=document.querySelector('aside');if(nav){let on=nav.querySelector('.mi.on');
let a=nav.querySelector('.fa');if(!a){a=document.createElement('span');a.className='fa';a.setAttribute('aria-hidden','true')}
if(on){nav.prepend(a);glide(a,on,'active');a.style.opacity=1}}
const sg=document.querySelector('.sg');if(sg){const b=document.querySelector('.seg [aria-checked=true]');if(b)glide(sg,b,'seg')}}
function draw(){if(!S)return;const m=$('#app>main');$('#app').innerHTML=side()+'<main'+(rise?' class="rise"':'')+'>'+(view==='perm'?perm():role(view))+'</main>';rise=false;bind();motion();if(refocus){const e=document.querySelector(refocus);if(e)e.focus();refocus=null}}
function bind(){
document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{if(view!==b.dataset.v)rise=true;view=b.dataset.v;msg='';draw();scrollTo(0,0)});
document.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{const k=b.dataset.pick;pick.has(k)?pick.delete(k):pick.add(k);refocus='[data-pick="'+k+'"]';draw()});
document.querySelectorAll('[data-h]').forEach(b=>{b.onclick=()=>{mins=+b.dataset.h;refocus='[data-h="'+mins+'"]';draw()};
b.onkeydown=e=>{const i=DUR.indexOf(mins);const n={ArrowRight:DUR[(i+1)%DUR.length],ArrowDown:DUR[(i+1)%DUR.length],ArrowLeft:DUR[(i+DUR.length-1)%DUR.length],ArrowUp:DUR[(i+DUR.length-1)%DUR.length],Home:DUR[0],End:DUR[DUR.length-1]}[e.key];if(n){e.preventDefault();mins=n;refocus='[data-h="'+n+'"]';draw()}}});
document.querySelectorAll('[data-addr]').forEach(b=>b.onclick=()=>{const k=b.dataset.addr;addRoles.has(k)?addRoles.delete(k):addRoles.add(k);const u=$('#surl').value,t=$('#stitle').value;refocus='[data-addr="'+k+'"]';draw();$('#surl').value=u;$('#stitle').value=t});
const st=$('#start');if(st)st.onclick=async()=>{try{msg='';S=await api('permission/start','POST',{minutes:mins,roles:[...pick]});draw()}catch(e){msg=e.message;draw()}};
const sp=$('#stop');if(sp)sp.onclick=async()=>{S=await api('permission/stop','POST',{});draw()};
document.querySelectorAll('[data-ap]').forEach(b=>b.onclick=async()=>{const[i,a]=b.dataset.ap.split(':');S=await api('approvals/'+i+'/'+a,'POST',{});draw()});
document.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{if(!confirm('Hapus sumber ini?'))return;S=await api('sources/'+encodeURIComponent(b.dataset.del),'DELETE');draw()});
const f=$('#addsrc');if(f)f.onsubmit=async e=>{e.preventDefault();try{msg='';S=await api('sources','POST',{url:$('#surl').value.trim(),title:$('#stitle').value.trim(),roles:[...(addRoles.size?addRoles:ROLES.map(r=>r.k))]});addRoles=new Set();draw()}catch(er){msg=er.message;draw()}};
const o=$('#out');if(o)o.onclick=async()=>{await api('logout','POST',{});location.replace('/login')}}
addEventListener('pageshow',e=>{if(e.persisted)load().catch(()=>{})});let tick=0,wasActive=false;
setInterval(async()=>{if(!S||document.visibilityState!=='visible'||document.activeElement?.matches('input'))return;tick++;const a=active();if(a!==wasActive){wasActive=a;draw()}if(!(a||tick%8===0))return;try{const n=await api('state');if(n&&JSON.stringify(n)!==JSON.stringify(S)){S=n;draw()}}catch{}},4000);
load().then(()=>{wasActive=active()});
</script>
</body>
</html>
`);
export const LOGIN = fix(String.raw`<!doctype html>
<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Masuk, Norstudio</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;600;700;800&display=swap">
<style>*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#fff;color:#29282D;font:400 16px/24px Manrope,system-ui,sans-serif}
form{width:min(400px,92vw);padding:28px;border:1px solid #E5E4E7;border-radius:16px;display:grid;gap:16px}
h1{margin:0;font-size:28px;line-height:38px;font-weight:700;letter-spacing:-.01em}p{margin:0;color:#727077;font-size:14px;line-height:24px}
.pw{position:relative}
input{height:48px;padding:0 52px 0 20px;border:1px solid #BFBEC4;border-radius:9999px;font:inherit;width:100%;transition:border-color 150ms cubic-bezier(.22,1,.36,1)}input:hover{border-color:#727077}
.eye{position:absolute;right:6px;top:6px;width:36px;height:36px;padding:0;border:0;border-radius:9999px;background:transparent;color:#58565E;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;transition:background 150ms cubic-bezier(.22,1,.36,1),color 150ms cubic-bezier(.22,1,.36,1)}
.eye:hover{background:rgb(0 0 0/5%);color:#29282D}.eye:active{background:rgb(0 0 0/10%)}
.eye svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
.eye .off{display:none}.eye[aria-pressed=true] .on{display:none}.eye[aria-pressed=true] .off{display:block}
.go{position:relative;isolation:isolate;overflow:clip;height:48px;border:0;border-radius:9999px;background:#29282D;color:#fff;font:600 16px/24px Manrope,sans-serif;letter-spacing:.01em;cursor:pointer;transition:box-shadow 150ms cubic-bezier(.22,1,.36,1),transform 150ms cubic-bezier(.22,1,.36,1)}
.go::before{content:"";position:absolute;inset:0;z-index:-1;background:#000;opacity:0;transition:opacity 150ms cubic-bezier(.22,1,.36,1)}
.go:hover::before{opacity:.4}.go:hover{box-shadow:0 2px 4px 0 rgb(40 41 61/4%),0 8px 16px 0 rgb(96 97 112/16%)}.go:active{transform:scale(.98);box-shadow:none}.go:active::before{opacity:.55}
:focus-visible{outline:2px solid #29282D;outline-offset:2px}.e{color:#B53434;font-size:14px;line-height:24px;min-height:24px}
@media (prefers-reduced-motion:reduce){*,*::before{transition-duration:0ms!important}}</style></head>
<body><form id="f"><h1>Norstudio</h1><p>Halaman ini hanya untuk pemilik. Masukkan kode akses.</p>
<div class="pw"><input type="password" id="p" placeholder="Kode akses" autocomplete="current-password" required aria-label="Kode akses" autofocus>
<button type="button" class="eye" id="t" aria-pressed="false" aria-label="Tampilkan kode akses"><svg class="on" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg><svg class="off" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M4 4l16 16"/></svg></button></div>
<div class="e" id="e" role="alert"></div><button class="go" type="submit">Masuk</button></form>
<script>t.onclick=()=>{const s=p.type==='password';p.type=s?'text':'password';t.setAttribute('aria-pressed',s);t.setAttribute('aria-label',s?'Sembunyikan kode akses':'Tampilkan kode akses');p.focus()};
f.onsubmit=async e=>{e.preventDefault();const r=await fetch('/api/login',{method:'POST',headers:{'content-type':'application/json','x-ns':'1'},body:JSON.stringify({passcode:p.value})});if(r.ok)location.replace('/');else{document.getElementById('e').textContent=r.status===429?'Terlalu banyak percobaan. Coba lagi nanti.':'Kode akses salah.'}};
addEventListener('pageshow',()=>{fetch('/api/state').then(r=>{if(r.ok)location.replace('/')}).catch(()=>{})});</script></body></html>
`);
