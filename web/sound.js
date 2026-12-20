/* Each sound is synthesized locally, only after an explicit user gesture. */
const sound = (() => {
  const names = ['Silence', 'Ocean', 'Rain', 'Wind', 'Harmony'];
  let ctx, master, active, volume = .4;
  function enable() {
    try {
      if (!ctx) {
        ctx = new (window.AudioContext||window.webkitAudioContext)();
        master = ctx.createGain();
        master.gain.value = volume;
        master.connect(ctx.destination);
      }
      if(ctx.state === 'suspended') ctx.resume().catch(()=>{});
      return true;
    } catch { return false; }
  }
  function set(value) {
    volume = value/100;
    if(ctx) master.gain.setTargetAtTime(volume,ctx.currentTime,.07);
  }
  function stop() {
    if(!active)return;
    const {gain,nodes}=active;
    active=null;
    gain.gain.cancelScheduledValues(ctx.currentTime);
    gain.gain.setTargetAtTime(0,ctx.currentTime,.084);
    nodes.forEach(n=>{try{n.stop(ctx.currentTime+.52)}catch{}});
    setTimeout(()=>gain.disconnect(),730);
  }
  function play(id) {
    stop();
    if(id===0)return true;
    if(!enable())return false;
    const gain=ctx.createGain(),nodes=[];
    active={gain,nodes};
    gain.gain.value=0;
    gain.connect(master);
    gain.gain.setTargetAtTime(1,ctx.currentTime,.32);
    function wave(hz,amp,target) {
      const o=ctx.createOscillator(),a=ctx.createGain();
      o.frequency.value=hz;
      a.gain.value=amp;
      o.connect(a);a.connect(target);
      o.start();nodes.push(o);
    }
    function breeze(type,hz,q,amp,mod,freq,depth) {
      const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),a=ctx.createGain();
      const buf=ctx.createBuffer(2,Math.floor(ctx.sampleRate*6.37),ctx.sampleRate);
      for(let j=0;j<2;j++) {
        const s=buf.getChannelData(j);
        for(let i=0;i<s.length;i++)s[i]=2*Math.random()-1;
      }
      src.buffer=buf;src.loop=true;
      filter.type=type;filter.Q.value=q;filter.frequency.value=hz;
      a.gain.value=amp;
      src.connect(filter);filter.connect(a);a.connect(gain);
      wave(freq,depth,a.gain);
      wave(freq*.98,mod,filter.frequency);
      src.start();nodes.push(src);
    }
    if(id===1) {
      breeze('lowpass',310,.22,.98,140,.093,.5);
      breeze('bandpass',980,.53,.26,630,.092,.18);
      breeze('bandpass',2570,.65,.065,380,.142,.046);
    } else if(id===2) {
      breeze('lowpass',1060,.18,.55,75,.22,.025);
      breeze('bandpass',3700,.56,.14,450,.134,.02);
      const drops=ctx.createBuffer(2,ctx.sampleRate*9,ctx.sampleRate);
      for(let j=0;j<2;j++){
        const d=drops.getChannelData(j);
        for(let n=0;n<955;n++){
          const start=Math.floor(Math.random()*(d.length-2500));
          const f=1250*Math.random()+370, v=.05+Math.random()*.065;
          for(let k=0;k<2000;k++){
            const t=k/ctx.sampleRate;
            d[start+k]+=Math.sin(6.283*f*t*(1+t*3))*Math.exp(-240*t)*Math.sin(Math.min(1,1250*t)*1.57)*v;
          }
        }
      }
      const src=ctx.createBufferSource();src.buffer=drops;src.loop=true;src.connect(gain);src.start();nodes.push(src);
    } else if(id===3) {
      breeze('lowpass',265,.16,1.08,70,.078,.35);
      breeze('bandpass',530,1.75,.48,212,.054,.21);
      breeze('bandpass',1450,.56,.12,620,.231,.069);
    } else {
      [130.81,131.04,196,196.27,261.63,293.66,392,523.25].forEach((freq,i)=>{
        const bus=ctx.createGain();bus.gain.value=.56;bus.connect(gain);
        wave(.031+i*.0037,.38,bus.gain);
        wave(freq,.085/(1+i*.36),bus);
      });
    }
    return true;
  }
  function bell() {
    if(!enable())return false;
    const t=ctx.currentTime;
    [392,393.05,788,1065,1570,2104].forEach((frequency,i)=>{
      const o=ctx.createOscillator(),g=ctx.createGain();
      o.frequency.value=frequency;
      g.gain.setValueAtTime(0,t);
      g.gain.linearRampToValueAtTime(.17/(1+i*.9),t+.02);
      g.gain.exponentialRampToValueAtTime(.00001,t+6/(1+.24*i));
      o.connect(g);g.connect(master);o.start(t);o.stop(t+6);
    });
    return true;
  }
  return {names,set,enable,stop,play,bell};
})();
