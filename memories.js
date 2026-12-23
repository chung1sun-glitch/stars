// Memory photo: one per month, kept only in this browser (IndexedDB), never uploaded.
// Schema: DB 'byeoljari' v1 > store 'memories' {ym:'YYYY-MM', blob:JPEG Blob, at:'YYYY-MM-DD'}
(()=>{const {$,chime,confetti,holdBtn,renderGifts}=APP;let memo=null,memoURL='';
const mdb=new Promise((ok,no)=>{try{const r=indexedDB.open('byeoljari',1);r.onupgradeneeded=()=>r.result.createObjectStore('memories',{keyPath:'ym'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}catch(e){no(e)}});
mdb.catch(()=>{});
const mtx=(mode,fn)=>mdb.then(db=>new Promise((ok,no)=>{const t=db.transaction('memories',mode),q=fn(t.objectStore('memories'));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>no(t.error)}));
async function loadMemo(){let m=null;try{m=await mtx('readonly',x=>x.get(APP.today().slice(0,7)))||null}catch(e){}
  if(memoURL)URL.revokeObjectURL(memoURL);memo=m;memoURL=m?URL.createObjectURL(m.blob):'';APP.setMemo(memo,memoURL);renderGifts()}
// canvas re-encode: max 800px, JPEG 0.7; also drops EXIF/GPS
const shrink=file=>new Promise((ok,no)=>{const img=new Image(),u=URL.createObjectURL(file);
  img.onload=()=>{const k=Math.min(1,800/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(img.naturalWidth*k);c.height=Math.round(img.naturalHeight*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?ok(b):no(new Error('encode')),'image/jpeg',.7)};
  img.onerror=()=>{URL.revokeObjectURL(u);no(new Error('decode'))};img.src=u});
const ASK='별자리에 남길 사진 1장을<br>찍어 볼까요? 📸';
// rec/url: a past month from the album (view only); ask: text for the 'take a photo' screen
function openMemo(rec,ask,url){const r=rec||memo,v=!!r;$('memo').className='show '+(v?'view':'ask')+(rec?' past':'');$('mhint').textContent='';
  $('memo').querySelector('.ask p').innerHTML=ask||ASK;
  if(v){$('mimg').src=url||memoURL;const [y,m,d]=r.at.split('-').map(Number);$('mdate').textContent=`${y}년 ${m}월 ${d}일 ⭐`}}
// in-page camera (works on iPad and computers); the file picker is only a fallback
let stream=null;
const camOff=()=>{if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;$('mvid').srcObject=null};
const closeMemo=()=>{camOff();const back=$('memo').classList.contains('past');$('memo').className='';if(back)$('album').classList.add('show')};

// album: one polaroid slot per month of the year
let aYear=0,aURLs=[],years=[];
const freeURLs=()=>{aURLs.forEach(u=>URL.revokeObjectURL(u));aURLs=[]};
async function openAlbum(y){let all=[];try{all=await mtx('readonly',x=>x.getAll())}catch(e){}
  const now=+APP.today().slice(0,4);years=[...new Set(all.map(r=>+r.ym.slice(0,4)).concat(now))].sort();aYear=y||now;freeURLs();
  $('ayear').textContent=`${aYear}년 추억 앨범`;$('aprev').disabled=aYear<=years[0];$('anext').disabled=aYear>=years[years.length-1];
  const by=Object.fromEntries(all.filter(r=>r.ym.startsWith(aYear+'-')).map(r=>[+r.ym.slice(5),r]));
  $('agrid').innerHTML=[...Array(12)].map((_,i)=>{const r=by[i+1];if(!r)return `<div class="aslot empty"><span class="ph">☆</span><b>${i+1}월</b></div>`;
    const u=URL.createObjectURL(r.blob);aURLs.push(u);return `<button type="button" class="aslot" data-m="${i+1}"><img src="${u}" alt="${i+1}월 추억 사진"><b>${i+1}월</b></button>`}).join('');
  $('agrid').onclick=e=>{const b=e.target.closest('.aslot[data-m]');if(!b)return;const r=by[+b.dataset.m];$('album').classList.remove('show');openMemo(r,'',b.querySelector('img').src)};
  $('album').classList.add('show')}
$('albumbtn').addEventListener('click',()=>openAlbum());
$('aprev').addEventListener('click',()=>openAlbum(aYear-1));
$('anext').addEventListener('click',()=>openAlbum(aYear+1));
$('aclose').addEventListener('click',()=>{$('album').classList.remove('show');freeURLs()});
$('mshoot').addEventListener('click',async()=>{
  if(!navigator.mediaDevices?.getUserMedia)return $('mcam').click();
  try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:1280},height:{ideal:1280}},audio:false});
    $('mvid').srcObject=stream;$('memo').className='show cam';$('mhint').textContent='';await $('mvid').play().catch(()=>{})}
  catch(e){camOff();$('mhint').textContent='카메라를 켤 수 없어요. 카메라 허용을 확인하거나 앨범에서 골라 주세요.'}});
$('msnap').addEventListener('click',()=>{const v=$('mvid');if(!v.videoWidth)return;
  // square crop, mirrored like the preview the child saw
  const sz=Math.min(v.videoWidth,v.videoHeight),c=document.createElement('canvas');c.width=c.height=sz;const g=c.getContext('2d');
  g.translate(sz,0);g.scale(-1,1);g.drawImage(v,(v.videoWidth-sz)/2,(v.videoHeight-sz)/2,sz,sz,0,0,sz,sz);
  const f=$('mflash');f.classList.remove('go');void f.offsetWidth;f.classList.add('go');
  c.toBlob(b=>{camOff();if(b)saveFile(b);else $('mhint').textContent='사진을 저장하지 못했어요. 다시 해 볼까요?'},'image/jpeg',.92)});
async function saveMemo(input){const f=input.files[0];input.value='';if(f)saveFile(f)}
async function saveFile(f){$('mhint').textContent='사진을 담는 중…';
  try{const blob=await shrink(f);await mtx('readwrite',x=>x.put({ym:APP.today().slice(0,7),blob,at:APP.today()}));navigator.storage?.persist?.().catch(()=>{});
    await loadMemo();openMemo();chime(true);confetti()}
  catch(e){$('mhint').textContent='사진을 저장하지 못했어요. 다시 해 볼까요?'}}
['mcam','mlib'].forEach(id=>$(id).addEventListener('change',e=>saveMemo(e.target)));
const mhint=()=>{const h=$('mhint');h.textContent='엄마 아빠가 꾹 눌러요';h.classList.remove('pop');void h.offsetWidth;h.classList.add('pop')};
holdBtn($('mre'),()=>{$('memo').className='show ask';$('mhint').textContent=''},mhint);
holdBtn($('mdel'),async()=>{try{await mtx('readwrite',x=>x.delete(APP.today().slice(0,7)))}catch(e){}await loadMemo();closeMemo()},mhint);
$('mclose').addEventListener('click',closeMemo);
$('memo').addEventListener('click',e=>{if(e.target===$('memo'))closeMemo()});
loadMemo();
window.openMemo=openMemo;window.loadMemo=loadMemo;
})();
