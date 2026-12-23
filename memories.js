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
function openMemo(){const v=!!memo;$('memo').className='show '+(v?'view':'ask');$('mhint').textContent='';
  if(v){$('mimg').src=memoURL;const [y,m,d]=memo.at.split('-').map(Number);$('mdate').textContent=`${y}년 ${m}월 ${d}일 ⭐`}}
const closeMemo=()=>{$('memo').className=''};
async function saveMemo(input){const f=input.files[0];input.value='';if(!f)return;$('mhint').textContent='사진을 담는 중…';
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
