
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
// theme
$('#themeBtn')?.addEventListener('click',()=>{const d=document.documentElement.classList.toggle('dark');localStorage.qkTheme=d?'dark':'light'});
// font prefs
function applyFonts(){const f=store.get('qkFonts',{ar:34,ur:21,showUr:true,showEn:true});document.documentElement.style.setProperty('--ar-size',f.ar+'px');document.documentElement.style.setProperty('--ur-size',f.ur+'px');document.body.classList.toggle('hide-ur',!f.showUr);document.body.classList.toggle('hide-en',f.showEn===false)}
applyFonts();
$$('[data-font]').forEach(b=>b.addEventListener('click',()=>{const f=store.get('qkFonts',{ar:34,ur:21,showUr:true,showEn:true});const[k,d]=b.dataset.font.split(':');f[k]=Math.min(60,Math.max(16,f[k]+ +d));store.set('qkFonts',f);applyFonts()}));
$('#toggleUr')?.addEventListener('click',()=>{const f=store.get('qkFonts',{ar:34,ur:21,showUr:true,showEn:true});f.showUr=!f.showUr;store.set('qkFonts',f);applyFonts()});
$('#toggleEn')?.addEventListener('click',()=>{const f=store.get('qkFonts',{ar:34,ur:21,showUr:true,showEn:true});f.showEn=f.showEn===false?true:false;store.set('qkFonts',f);applyFonts()});
// last read + recent
const page=document.body.dataset;
if(page.surah){const pos={surah:+page.surah,slug:page.slug,name:page.name,ayah:1,ts:Date.now()};store.set('qkLast',pos);
 let rec=store.get('qkRecent',[]).filter(r=>r.surah!=pos.surah);rec.unshift(pos);store.set('qkRecent',rec.slice(0,10));
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){pos.ayah=+e.target.dataset.ayah;store.set('qkLast',pos)}}),{threshold:.4});
 $$('.ayah').forEach(a=>io.observe(a));
 if(location.hash){document.querySelector(location.hash)?.scrollIntoView()}}
// bookmarks
function bookmarks(){return store.get('qkBookmarks',[])}
$$('.ayah').forEach(a=>{
 const s=+a.dataset.surah,n=+a.dataset.ayah;
 const bm=a.querySelector('.bm-ayah');
 const sync=()=>{if(bm)bm.textContent=bookmarks().some(b=>b.s==s&&b.n==n)?'🔖 Saved':'🔖 Bookmark'};sync();
 bm?.addEventListener('click',()=>{let list=bookmarks();if(list.some(b=>b.s==s&&b.n==n))list=list.filter(b=>!(b.s==s&&b.n==n));else list.unshift({s,n,slug:page.slug,name:page.name,ar:a.querySelector('.ar').innerText,ur:a.querySelector('.ur')?.innerText||''});store.set('qkBookmarks',list);sync()});
 a.querySelector('.copy-ayah')?.addEventListener('click',async e=>{const txt=a.querySelector('.ar').innerText+'\n'+(a.querySelector('.ur')?.innerText||'')+'\n'+(a.querySelector('.en')?.innerText||'')+`\n— Quran ${s}:${n} (Kanz-ul-Iman)`;try{await navigator.clipboard.writeText(txt);e.target.textContent='Copied ✓'}catch(err){}});
 a.querySelector('.share-ayah')?.addEventListener('click',async()=>{const url=location.origin+location.pathname+'#ayah-'+n;const txt=`Quran ${s}:${n}\n`+(a.querySelector('.ur')?.innerText||'');if(navigator.share)try{await navigator.share({title:'Quran Majeed',text:txt,url})}catch(e){}else{try{await navigator.clipboard.writeText(txt+'\n'+url);alert('Link copy ho gaya')}catch(e){}}});
});
// audio player (per-ayah, Islamic Network CDN, Mishary Rashid Alafasy)
const CDN=g=>`https://cdn.islamic.network/quran/audio/128/ar.alafasy/${g}.mp3`;
const audio=new Audio();audio.preload='none';
let queue=[],qi=0,repeat=false;
const player=$('#player');
function playAt(i){if(i<0||i>=queue.length)return;qi=i;const item=queue[i];audio.src=CDN(item.g);audio.playbackRate=+($('#pSpeed')?.value||1);
 $('#pTitle').textContent=item.label;player.hidden=false;
 $$('.ayah.playing').forEach(x=>x.classList.remove('playing'));
 const el=document.querySelector(`.ayah[data-global="${item.g}"]`);if(el){el.classList.add('playing');el.scrollIntoView({block:'center',behavior:'smooth'})}
 audio.play().catch(()=>{$('#pTitle').textContent='Audio load nahi hua — internet check karen'});
 $('#pPlay').textContent='⏸'}
function setQueue(items,start){queue=items;playAt(start)}
$$('.play-ayah').forEach(b=>b.addEventListener('click',()=>{
 const all=$$('.play-ayah').map(x=>({g:+x.dataset.global,label:x.dataset.label}));
 setQueue(all,all.findIndex(x=>x.g==+b.dataset.global))}));
$('#playSurah')?.addEventListener('click',()=>{const all=$$('.play-ayah').map(x=>({g:+x.dataset.global,label:x.dataset.label}));if(all.length)setQueue(all,0)});
$('#pPlay')?.addEventListener('click',()=>{if(audio.paused){audio.play();$('#pPlay').textContent='⏸'}else{audio.pause();$('#pPlay').textContent='▶'}});
$('#pNext')?.addEventListener('click',()=>playAt(qi+1));
$('#pPrev')?.addEventListener('click',()=>playAt(qi-1));
$('#pRepeat')?.addEventListener('click',e=>{repeat=!repeat;e.target.classList.toggle('on',repeat)});
$('#pSpeed')?.addEventListener('change',e=>audio.playbackRate=+e.target.value);
$('#pVol')?.addEventListener('input',e=>audio.volume=e.target.value/100);
$('#pSeek')?.addEventListener('input',e=>{if(audio.duration)audio.currentTime=audio.duration*e.target.value/100});
audio.addEventListener('timeupdate',()=>{if(audio.duration)$('#pSeek').value=audio.currentTime/audio.duration*100});
audio.addEventListener('ended',()=>{if(repeat)playAt(qi);else if(qi+1<queue.length)playAt(qi+1);else $('#pPlay').textContent='▶'});
audio.addEventListener('error',()=>{$('#pTitle').textContent='Audio load nahi hua — internet check karen'});
$('#pClose')?.addEventListener('click',()=>{audio.pause();player.hidden=true});
// homepage widgets
const last=store.get('qkLast',null);
if(last&&$('#continueBtn')){$('#continueBtn').href=`surah/${last.slug}/#ayah-${last.ayah}`;$('#continueBtn').textContent=`▶ Continue: Surah ${last.name} Ayat ${last.ayah}`;$('#continueWrap').hidden=false}
const rec=store.get('qkRecent',[]);
if(rec.length&&$('#recentList')){$('#recentList').innerHTML=rec.map(r=>`<div class="card"><h3><a href="surah/${r.slug}/">Surah ${r.name}</a></h3><p>Ayat ${r.ayah} tak parha</p></div>`).join('');$('#recentSec').hidden=false}
const bms=bookmarks();
if(bms.length&&$('#bmHome')){$('#bmHome').innerHTML=bms.slice(0,6).map(b=>`<div class="card"><h3><a href="surah/${b.slug}/#ayah-${b.n}">Surah ${b.name} ${b.s}:${b.n}</a></h3><p dir="rtl" lang="ur">${b.ur}</p></div>`).join('');$('#bmSec').hidden=false}
if($('#bmList')){const render=()=>{const list=bookmarks();$('#bmList').innerHTML=list.length?list.map((b,i)=>`<div class="result"><p class="ar" dir="rtl" lang="ar">${b.ar}</p><p class="ur" dir="rtl" lang="ur">${b.ur}</p><p><a href="../surah/${b.slug}/#ayah-${b.n}">Surah ${b.name} ${b.s}:${b.n} kholen</a> · <button data-del="${i}">Remove</button></p></div>`).join(''):'<p>Abhi koi bookmark save nahi. Kisi Ayat par 🔖 dabayen.</p>';
 $$('#bmList [data-del]').forEach(btn=>btn.addEventListener('click',()=>{const l=bookmarks();l.splice(+btn.dataset.del,1);store.set('qkBookmarks',l);render()}))};render()}
// hijri
if($('#hijri')){try{$('#hijri').textContent=new Intl.DateTimeFormat('en-u-ca-islamic',{day:'numeric',month:'long',year:'numeric'}).format(new Date())+' (chand ki ruet se farq ho sakta hai)'}catch(e){}}
// ayat of day
if($('#ayatDay')){fetch((window.QK_PRE||'')+'data/ayat-day.json').then(r=>r.json()).then(list=>{const d=new Date();const idx=Math.floor((d-new Date(d.getFullYear(),0,0))/864e5)%list.length;const a=list[idx];
 $('#ayatDay').innerHTML=`<p class="ar" dir="rtl" lang="ar">${a.ar}</p><p class="ur" dir="rtl" lang="ur">${a.ur}</p><p class="en">${a.en||''}</p><p><a href="surah/${a.slug}/#ayah-${a.n}">Surah ${a.name} ${a.s}:${a.n}</a></p>`}).catch(()=>{})}
// qibla (optional, user tap par)
$('#qiblaBtn')?.addEventListener('click',()=>{const out=$('#qiblaOut');out.textContent='Location mangi ja rahi hai…';
 navigator.geolocation?.getCurrentPosition(p=>{const la=p.coords.latitude*Math.PI/180,lo=p.coords.longitude*Math.PI/180;
 const kla=21.4225*Math.PI/180,klo=39.8262*Math.PI/180;const y=Math.sin(klo-lo),x=Math.cos(la)*Math.tan(kla)-Math.sin(la)*Math.cos(klo-lo);
 let brg=(Math.atan2(y,x)*180/Math.PI+360)%360;out.textContent=`Qibla direction: ${brg.toFixed(1)}° (North se clockwise). Compass app se is simt munh karen.`},
 ()=>out.textContent='Location permission nahi mili.',{timeout:10000})});
// surah filter
$('#surahFilter')?.addEventListener('input',e=>{const q=e.target.value.toLowerCase();$$('#surahGrid .card').forEach(c=>c.style.display=c.dataset.search.includes(q)?'':'none')});
// search page
if($('#searchInput')){let index=null;const out=$('#searchResults'),inp=$('#searchInput');
 const load=async()=>{if(!index){out.innerHTML='<p>Quran data load ho raha hai…</p>';index=await(await fetch('../data/search-index.json')).json()}return index};
 const run=async()=>{const q=inp.value.trim();if(q.length<2){out.innerHTML='';return}const data=await load();
  const ref=q.match(/^(\d{1,3})[:\s](\d{1,3})$/);let hits=[];
  if(ref)hits=data.ayahs.filter(a=>a.s==+ref[1]&&a.n==+ref[2]);
  else{const ql=q.toLowerCase();hits=data.ayahs.filter(a=>a.ur.includes(q)||a.ar.includes(q)||(a.en||'').toLowerCase().includes(ql)||a.name.toLowerCase().includes(ql)).slice(0,50)}
  out.innerHTML=hits.length?hits.map(a=>`<div class="result"><p class="ar" dir="rtl" lang="ar">${a.ar}</p><p class="ur" dir="rtl" lang="ur">${a.ur}</p><p class="en">${a.en||''}</p><p><a href="../surah/${a.slug}/#ayah-${a.n}">Surah ${a.name} ${a.s}:${a.n}</a> · Para ${a.juz}</p></div>`).join(''):'<p>Koi result nahi mila.</p>'};
 let t;inp.addEventListener('input',()=>{clearTimeout(t);t=setTimeout(run,300)});
 $('#searchClear')?.addEventListener('click',()=>{inp.value='';out.innerHTML='';inp.focus()});
 const q0=new URLSearchParams(location.search).get('q');if(q0){inp.value=q0;run()}}
if('serviceWorker' in navigator){navigator.serviceWorker.register((window.QK_PRE||'')+'sw.js').catch(()=>{})}

// modern UI: scroll reveal + reading progress (UI only, Quran text untouched)
(function(){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const bar=document.createElement('div');bar.id='readProgress';document.body.appendChild(bar);
 let ticking=false;
 addEventListener('scroll',()=>{if(ticking)return;ticking=true;requestAnimationFrame(()=>{
   const h=document.documentElement;const max=h.scrollHeight-innerHeight;
   bar.style.transform='scaleX('+(max>0?Math.min(1,scrollY/max):0)+')';ticking=false})},{passive:true});
 if(reduced||!('IntersectionObserver' in window))return;
 const targets=$$('.card,.result,h2.sec,.controls,.prevnext');
 targets.forEach((el,i)=>{el.classList.add('reveal');el.style.transitionDelay=(i%6)*60+'ms'});
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.08,rootMargin:'0px 0px -30px 0px'});
 targets.forEach(el=>io.observe(el));
 // safety: kuch bhi hidden na rahe
 setTimeout(()=>$$('.reveal:not(.in)').forEach(el=>{const r=el.getBoundingClientRect();if(r.top<innerHeight)el.classList.add('in')}),2500);
})();
