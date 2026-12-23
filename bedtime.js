// Bedtime mode: dims the screen and plays "Twinkle Twinkle Little Star" (public domain)
// as a soft music box made with Web Audio — no audio file, nothing to download.
(()=>{
  const {$,ac,stopTalk}=APP;
  const N={C:523.25,D:587.33,E:659.25,F:698.46,G:783.99,A:880};
  const PH=['CCGGAAG','FFEEDDC','GGFFEED','GGFFEED','CCGGAAG','FFEEDDC'];
  const BEAT=.62,LOOPS=4; // ~2 minutes, then silence; the dim stays until a tap
  let nodes=[];
  function play(){stop();try{const c=ac(),out=c.createGain();out.gain.value=.22;out.connect(c.destination);nodes.push(out);
    let t=c.currentTime+.3;
    for(let l=0;l<LOOPS;l++)for(const ph of PH)[...ph].forEach((k,i)=>{const f=N[k],len=i===6?2:1;
      [[f,1],[f*2,.25]].forEach(([fr,v])=>{const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=fr;
        g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+BEAT*len*1.6);
        o.connect(g);g.connect(out);o.start(t);o.stop(t+BEAT*len*1.7);nodes.push(o)});
      t+=BEAT*len});
  }catch(e){}}
  function stop(){nodes.forEach(n=>{try{n.stop?n.stop():n.disconnect()}catch(e){}});nodes=[]}
  function on(){stopTalk();$('night').classList.add('show');play()}
  function off(){$('night').classList.remove('show');stop()}
  $('bed').addEventListener('click',on);
  $('night').addEventListener('click',off);
  // the moon button shows in the evening, or once today's stars are done
  window.bedtimeButton=(full)=>{$('bed').hidden=!(full||new Date().getHours()>=18)};
  window.bedtimeButton($('ring').classList.contains('full'));
})();
