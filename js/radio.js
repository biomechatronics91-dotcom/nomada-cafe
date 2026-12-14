/* Radio Nómada, radio café: música original generada en vivo con Web Audio. Sin archivos ni licencias de terceros. */
(function(){
'use strict';
var $=function(s){return document.querySelector(s)};
var root=$('#radio');if(!root)return;
var AC=window.AudioContext||window.webkitAudioContext;
if(!AC){root.remove();return}

var STATIONS=[
 {id:'deep',name:'Noche profunda',genre:'Melodic deep · progressive · 123 bpm',img:'media/v-hero-granos.webp',songs:['Respiración nocturna','Tueste a medianoche','Pulso de la sierra','Grano oscuro','Neblina 4 a.m.','Luz de brasa','Altura 1,600','Segunda molienda']},
 {id:'olla',name:'Café de olla',genre:'Lo-fi para la mañana',img:'media/granos-mano-s.webp',songs:['Vapor y canela','Primera taza','Molienda lenta','Piloncillo','Sobremesa','Tierra mojada']},
 {id:'jazz',name:'Jazz de sobremesa',genre:'Jazz suave de cafetería',img:'media/taza-s.webp',songs:['Espresso doble','Barra de madera','Crema y humo','Tueste oscuro','Última mesa','Medianoche en Xalapa']},
 {id:'bossa',name:'Bossa en la terraza',genre:'Bossa nova tranquila',img:'media/vertido-s.webp',songs:['Taza al sol','Brisa de Coatepec','Grano de oro','Tarde lenta','Pergamino','Café con lluvia']},
 {id:'marimba',name:'Marimba de la sierra',genre:'Marimba y ritmo de son',img:'media/cosecha-agricultor-s.webp',songs:['Cereza roja','Camino a Coatepec','Baile del secadero','Neblina alegre','Sol de Pluma','Cafetal en fiesta']}
];

/* Canción favorita del canal tech house: pega aquí el enlace oficial (YouTube, Spotify o SoundCloud) */
var SEL={title:'RASH DEEP · Night Breathe (Original Mix)',url:''};
/* Pistas propias (opcional): musica/playlist.js define window.NOMADA_PLAYLIST = [{st:'deep',artist,title,src}] */
(function(){var sc=document.createElement('script');sc.src='musica/playlist.js';sc.onerror=function(){sc.remove()};document.head.appendChild(sc)})();
var aud=new Audio(),pi=0,usingTrack=false;aud.preload='none';
var ORIG=[{st:'deep',artist:'Nómada Café',title:'Noche profunda · mezcla continua',src:'media/radio/noche-profunda-mix.mp3',live:true,cues:[[0,'Pulso de la sierra'],[218.5,'Grano oscuro'],[437.1,'Tueste a medianoche'],[655.6,'Neblina 4 a.m.']]}],trackFail=false;
function PL(){if(trackFail)return [];var l=ORIG.concat(window.NOMADA_PLAYLIST||[]);return l.filter(function(x){return x.st===STATIONS[st].id})}
aud.addEventListener('error',function(){if(!usingTrack||!playing)return;usingTrack=false;trackFail=true;startStation();showNow()});
aud.addEventListener('ended',function(){var l=PL();if(!l.length)return;pi=(pi+1)%l.length;playTrack()});
var curTr=null;function cueName(){if(!curTr||!curTr.cues)return '';var n=curTr.cues[0][1];curTr.cues.forEach(function(c){if(aud.currentTime>=c[0])n=c[1]});return n}
aud.addEventListener('timeupdate',function(){if(usingTrack&&curTr&&curTr.live){var n='En vivo · '+cueName();if(now.textContent!==n)now.textContent=n}});
function playTrack(){var l=PL();if(!l.length){usingTrack=false;return false}var tr=l[pi%l.length];curTr=tr;usingTrack=true;aud.loop=!!tr.live&&l.length===1;aud.src=tr.src;if(tr.live){aud.addEventListener('loadedmetadata',function f(){aud.removeEventListener('loadedmetadata',f);if(isFinite(aud.duration))aud.currentTime=(Date.now()/1000)%aud.duration},{once:true})}aud.volume=vol;aud.play().catch(function(){});now.textContent=tr.artist+' · '+tr.title;if('mediaSession' in navigator){try{navigator.mediaSession.metadata=new MediaMetadata({title:tr.title,artist:tr.artist,album:'Radio Nómada · '+STATIONS[st].name})}catch(e){}}return true}
var ctx=null,dly,dlySend,master,bus,busLP,comp,analyser,rev,revSend,noiseBuf,crackle=null,wind=null,timer=null,birdT=null;
var st=0,playing=false,step=0,nextT=0,bar=0,song=0,songBars=0,seed=1,vol=.7;
try{var sv=JSON.parse(localStorage.getItem('nomada-radio')||'{}');if(sv.id){STATIONS.forEach(function(x,i){if(x.id===sv.id)st=i})}if(sv.vol!=null)vol=sv.vol}catch(e){}
function save(){try{localStorage.setItem('nomada-radio',JSON.stringify({id:STATIONS[st].id,vol:vol,amb:amb}))}catch(e){}}
function rnd(){seed=(seed*16807)%2147483647;return (seed-1)/2147483646}
function mf(m){return 440*Math.pow(2,(m-69)/12)}

function init(){
  ctx=new AC();
  master=ctx.createGain();master.gain.value=0;
  comp=ctx.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=3;
  analyser=ctx.createAnalyser();analyser.fftSize=256;analyser.smoothingTimeConstant=.82;
  master.connect(comp);bus=ctx.createGain();busLP=ctx.createBiquadFilter();busLP.type='lowpass';busLP.frequency.value=20000;busLP.Q.value=.9;bus.connect(busLP);busLP.connect(master);var lim=ctx.createDynamicsCompressor();lim.threshold.value=-4;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=.001;lim.release.value=.08;var trim=ctx.createGain();trim.gain.value=.72;comp.connect(lim);lim.connect(trim);trim.connect(analyser);analyser.connect(ctx.destination);
  var len=ctx.sampleRate*3.2,ir=ctx.createBuffer(2,len,ctx.sampleRate);
  for(var c=0;c<2;c++){var d=ir.getChannelData(c);for(var i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6)}
  rev=ctx.createConvolver();rev.buffer=ir;revSend=ctx.createGain();revSend.gain.value=.32;revSend.connect(rev);rev.connect(bus);
  dly=ctx.createDelay(1);dly.delayTime.value=60/123*.75;var fb=ctx.createGain();fb.gain.value=.38;var dlp=ctx.createBiquadFilter();dlp.type='lowpass';dlp.frequency.value=2600;dly.connect(dlp);dlp.connect(fb);fb.connect(dly);dlp.connect(bus);dlySend=ctx.createGain();dlySend.gain.value=.3;dlySend.connect(dly);
  noiseBuf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);var n=noiseBuf.getChannelData(0);for(var j=0;j<n.length;j++)n[j]=Math.random()*2-1;
}
function out(g,wet){g.connect(bus);if(wet)g.connect(revSend)}
function env(g,t,a,peak,dec){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+dec)}

/* instruments */
function ep(m,t,v){var f=mf(m),g=ctx.createGain(),lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1900;
  [[1,'sine',1],[2,'sine',.28],[1,'triangle',.18],[3.01,'sine',.05]].forEach(function(p){var o=ctx.createOscillator(),og=ctx.createGain();o.type=p[1];o.frequency.value=f*p[0];o.detune.value=(Math.random()-.5)*8;og.gain.value=p[2];o.connect(og);og.connect(lp);o.start(t);o.stop(t+2.6)});
  lp.connect(g);env(g,t,.012,v,2.2);out(g,true)}
function marimba(m,t,v){var f=mf(m),g=ctx.createGain();
  [[1,1,.9],[3.93,.22,.18],[9.2,.05,.06]].forEach(function(p){var o=ctx.createOscillator(),og=ctx.createGain();o.type='sine';o.frequency.value=f*p[0];og.gain.value=p[1];o.connect(og);og.connect(g);o.start(t);o.stop(t+p[2]+.9)});
  env(g,t,.003,v,.85);out(g,true)}
function pad(ms,t,dur,v){var g=ctx.createGain(),lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=650;lp.Q.value=.6;
  var l=ctx.createOscillator(),lg=ctx.createGain();l.frequency.value=.08;lg.gain.value=260;l.connect(lg);lg.connect(lp.frequency);l.start(t);l.stop(t+dur+3);
  ms.forEach(function(m){[-7,7].forEach(function(dt){var o=ctx.createOscillator();o.type='sawtooth';o.frequency.value=mf(m);o.detune.value=dt;o.connect(lp);o.start(t);o.stop(t+dur+3)})});
  lp.connect(g);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+2.2);g.gain.setValueAtTime(v,t+dur);g.gain.exponentialRampToValueAtTime(0.0001,t+dur+2.8);out(g,true)}
function bass(m,t,d,v){var o=ctx.createOscillator(),g=ctx.createGain(),lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=420;o.type='triangle';o.frequency.value=mf(m);o.connect(lp);lp.connect(g);env(g,t,.01,v,d);o.start(t);o.stop(t+d+.1);out(g,false)}
function pluck(m,t,v,cut){var o=ctx.createOscillator(),o2=ctx.createOscillator(),f=ctx.createBiquadFilter(),g=ctx.createGain();o.type='sawtooth';o2.type='square';o.frequency.value=mf(m);o2.frequency.value=mf(m)*1.003;f.type='lowpass';f.Q.value=6;f.frequency.setValueAtTime(cut,t);f.frequency.exponentialRampToValueAtTime(300,t+.25);o.connect(f);o2.connect(f);f.connect(g);env(g,t,.004,v,.3);o.start(t);o2.start(t);o.stop(t+.4);o2.stop(t+.4);g.connect(bus);g.connect(dlySend);g.connect(revSend)}
function sub(m,t,d,v){var o=ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter();o.type='sawtooth';o.frequency.value=mf(m);f.type='lowpass';f.frequency.setValueAtTime(520,t);f.frequency.exponentialRampToValueAtTime(140,t+d);o.connect(f);f.connect(g);env(g,t,.008,v,d);o.start(t);o.stop(t+d+.05);out(g,false)}
function kick(t,v){var o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(42,t+.13);o.connect(g);env(g,t,.003,v,.34);o.start(t);o.stop(t+.4);out(g,false)}
function noise(t,type,freq,q,v,d,wet){var s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noiseBuf;s.playbackRate.value=.8+Math.random()*.4;f.type=type;f.frequency.value=freq;f.Q.value=q;s.connect(f);f.connect(g);env(g,t,.002,v,d);s.start(t,Math.random()*1.5);s.stop(t+d+.05);out(g,wet)}
function snare(t,v){noise(t,'bandpass',1700,.7,v,.19,true);var o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=185;o.connect(g);env(g,t,.002,v*.5,.08);o.start(t);o.stop(t+.12);out(g,false)}
function hat(t,v){noise(t,'highpass',7200,.5,v,.045,false)}
function shaker(t,v){noise(t,'bandpass',5600,1.2,v,.07,false)}

/* tech house kit: kick directo al master con sidechain sobre el bus */
function pumpAt(t,depth){var g=bus.gain;g.cancelScheduledValues(t);g.setValueAtTime(1,t);g.setTargetAtTime(1-depth,t,.004);g.setTargetAtTime(1,t+.04,.075)}
function tkick(t,v){var o=ctx.createOscillator(),g=ctx.createGain(),o2=ctx.createOscillator(),g2=ctx.createGain(),ws=ctx.createWaveShaper(),cu=new Float32Array(256);
  for(var i=0;i<256;i++){var x=i/128-1;cu[i]=Math.tanh(x*2.2)}ws.curve=cu;
  o.type='sine';o.frequency.setValueAtTime(175,t);o.frequency.exponentialRampToValueAtTime(52,t+.075);o.frequency.exponentialRampToValueAtTime(44,t+.4);
  o.connect(ws);ws.connect(g);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.002);g.gain.setValueAtTime(v,t+.06);g.gain.exponentialRampToValueAtTime(0.0001,t+.42);o.start(t);o.stop(t+.46);g.connect(master);
  o2.type='triangle';o2.frequency.setValueAtTime(1400,t);o2.frequency.exponentialRampToValueAtTime(200,t+.012);o2.connect(g2);env(g2,t,.001,v*.35,.018);o2.start(t);o2.stop(t+.04);g2.connect(master);
  pumpAt(t,.62)}
function clap(t,v){[0,.011,.023].forEach(function(d,i){noise(t+d,'bandpass',1250,1.1,v*(i===2?1:.7),i===2?.2:.012,i===2)});noise(t,'highpass',3200,.5,v*.25,.06,false)}
function ohat(t,v){noise(t,'highpass',8200,.7,v,.17,false);noise(t,'bandpass',11000,2,v*.5,.12,false)}
function chat(t,v){noise(t,'highpass',9500,.8,v,.028,false)}
function rim(t,v){var o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';o.frequency.value=820;o.connect(g);env(g,t,.001,v,.035);o.start(t);o.stop(t+.06);out(g,true);noise(t,'bandpass',2600,3,v*.5,.02,false)}
function tom(t,f,v){var o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(f*1.4,t);o.frequency.exponentialRampToValueAtTime(f,t+.03);o.connect(g);env(g,t,.002,v,.22);o.start(t);o.stop(t+.3);out(g,true)}
function tbass(m,t,d,v,cut){var f=mf(m),g=ctx.createGain(),lp=ctx.createBiquadFilter(),a=ctx.createOscillator(),b=ctx.createOscillator(),sb=ctx.createOscillator(),sg=ctx.createGain();
  a.type='sawtooth';b.type='square';a.frequency.value=f;b.frequency.value=f;b.detune.value=9;sb.type='sine';sb.frequency.value=f;sg.gain.value=.9;
  lp.type='lowpass';lp.Q.value=7;lp.frequency.setValueAtTime(cut,t);lp.frequency.exponentialRampToValueAtTime(110,t+d*.9);
  a.connect(lp);b.connect(lp);lp.connect(g);sb.connect(sg);sg.connect(g);env(g,t,.004,v,d);[a,b,sb].forEach(function(o){o.start(t);o.stop(t+d+.05)});out(g,false)}
function stab(ms,t,v,cut){var g=ctx.createGain(),lp=ctx.createBiquadFilter();lp.type='lowpass';lp.Q.value=3;lp.frequency.setValueAtTime(cut,t);lp.frequency.exponentialRampToValueAtTime(cut*.35,t+.22);
  ms.forEach(function(m){[-9,9].forEach(function(dt){var o=ctx.createOscillator();o.type='sawtooth';o.frequency.value=mf(m);o.detune.value=dt;o.connect(lp);o.start(t);o.stop(t+.4)})});
  lp.connect(g);env(g,t,.003,v,.26);g.connect(bus);g.connect(dlySend);g.connect(revSend)}
function sweep(t,dur,v,up){var s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noiseBuf;s.loop=true;f.type='bandpass';f.Q.value=1.5;
  f.frequency.setValueAtTime(up?400:7000,t);f.frequency.exponentialRampToValueAtTime(up?9000:300,t+dur);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,up?t+dur*.95:t+.02);g.gain.exponentialRampToValueAtTime(0.0001,up?t+dur+.05:t+dur);
  s.connect(f);f.connect(g);g.connect(bus);g.connect(revSend);s.start(t);s.stop(t+dur+.1)}

function rbass(m,t,d,v,cut){var f=mf(m),g=ctx.createGain(),lp=ctx.createBiquadFilter(),a=ctx.createOscillator(),sb=ctx.createOscillator(),sg=ctx.createGain(),ag=ctx.createGain();
  a.type='sawtooth';a.frequency.value=f;ag.gain.value=.55;sb.type='sine';sb.frequency.value=f;sg.gain.value=1;
  lp.type='lowpass';lp.Q.value=4;lp.frequency.setValueAtTime(cut,t);lp.frequency.exponentialRampToValueAtTime(90,t+d);
  a.connect(ag);ag.connect(lp);lp.connect(g);sb.connect(sg);sg.connect(g);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.003);g.gain.setValueAtTime(v,t+d*.6);g.gain.exponentialRampToValueAtTime(0.0001,t+d);
  a.start(t);sb.start(t);a.stop(t+d+.02);sb.stop(t+d+.02);out(g,false)}
function spad(ms,t,dur,v,cut){var g=ctx.createGain(),lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=cut;lp.Q.value=.7;
  var l=ctx.createOscillator(),lg=ctx.createGain();l.frequency.value=.11;lg.gain.value=cut*.35;l.connect(lg);lg.connect(lp.frequency);l.start(t);l.stop(t+dur+3);
  ms.forEach(function(m){[-14,0,13].forEach(function(dt){var o=ctx.createOscillator();o.type='sawtooth';o.frequency.value=mf(m);o.detune.value=dt+(Math.random()-.5)*4;o.connect(lp);o.start(t);o.stop(t+dur+3)})});
  lp.connect(g);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+1.2);g.gain.setValueAtTime(v,t+dur);g.gain.exponentialRampToValueAtTime(0.0001,t+dur+2.4);g.connect(bus);g.connect(revSend)}
function vowel(m,t,d,v,o1,o2){var a=ctx.createOscillator(),f1=ctx.createBiquadFilter(),f2=ctx.createBiquadFilter(),g=ctx.createGain(),vib=ctx.createOscillator(),vg=ctx.createGain();
  a.type='sawtooth';a.frequency.value=mf(m);vib.frequency.value=5.2;vg.gain.value=6;vib.connect(vg);vg.connect(a.detune);
  f1.type='bandpass';f1.frequency.value=o1;f1.Q.value=7;f2.type='bandpass';f2.frequency.value=o2;f2.Q.value=9;a.connect(f1);a.connect(f2);f1.connect(g);f2.connect(g);
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.06);g.gain.setValueAtTime(v,t+d*.7);g.gain.exponentialRampToValueAtTime(0.0001,t+d);
  a.start(t);vib.start(t);a.stop(t+d+.05);vib.stop(t+d+.05);g.connect(bus);g.connect(dlySend);g.connect(revSend)}
function lead(m,t,v,cut,d){var o=ctx.createOscillator(),o2=ctx.createOscillator(),f=ctx.createBiquadFilter(),g=ctx.createGain();o.type='sawtooth';o2.type='sawtooth';o.frequency.value=mf(m);o2.frequency.value=mf(m);o2.detune.value=11;f.type='lowpass';f.Q.value=5;f.frequency.setValueAtTime(cut,t);f.frequency.exponentialRampToValueAtTime(Math.max(250,cut*.25),t+d);o.connect(f);o2.connect(f);f.connect(g);env(g,t,.004,v,d);o.start(t);o2.start(t);o.stop(t+d+.05);o2.stop(t+d+.05);g.connect(bus);g.connect(dlySend);g.connect(revSend)}
function ride(t,v){noise(t,'highpass',6500,.6,v,.35,true);var o=ctx.createOscillator(),g=ctx.createGain();o.type='square';o.frequency.value=5130;o.connect(g);env(g,t,.001,v*.08,.25);o.start(t);o.stop(t+.3);out(g,false)}
function chirp(t){var n=2+Math.floor(Math.random()*4),base=2400+Math.random()*1600;for(var i=0;i<n;i++){var o=ctx.createOscillator(),g=ctx.createGain(),tt=t+i*(.09+Math.random()*.05);o.type='sine';o.frequency.setValueAtTime(base,tt);o.frequency.exponentialRampToValueAtTime(base*(1.25+Math.random()*.4),tt+.06);o.connect(g);env(g,tt,.004,.035,.07);o.start(tt);o.stop(tt+.1);out(g,true)}}

function loopNoise(type,freq,v,lfoRate,lfoDepth){var s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noiseBuf;s.loop=true;f.type=type;f.frequency.value=freq;g.gain.value=v;s.connect(f);f.connect(g);g.connect(bus);
  if(lfoRate){var l=ctx.createOscillator(),lg=ctx.createGain();l.frequency.value=lfoRate;lg.gain.value=lfoDepth;l.connect(lg);lg.connect(f.frequency);l.start()}
  s.start();return {stop:function(){try{g.gain.setTargetAtTime(0,ctx.currentTime,.4);s.stop(ctx.currentTime+2)}catch(e){}}}}
function vinyl(){var b=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),d=b.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()<.0009?(Math.random()*2-1)*.9:(Math.random()*2-1)*.012;
  var s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=b;s.loop=true;f.type='highpass';f.frequency.value=1200;g.gain.value=.22;s.connect(f);f.connect(g);g.connect(bus);s.start();return {stop:function(){try{s.stop()}catch(e){}}}}

/* songs: progressions as midi chords */
var LOFI=[[[53,57,60,64],[52,55,59,62],[50,53,57,60],[48,52,55,59]],[[50,53,57,60],[55,59,62,65],[48,52,55,59],[57,60,64,67]],[[57,60,64,67],[53,57,60,64],[48,52,55,59],[55,59,62,66]]];
var MAR=[[[57,60,64],[53,57,60],[48,52,55],[55,59,62]],[[48,52,55],[55,59,62],[57,60,64],[53,57,60]],[[50,53,57],[55,59,62],[48,52,55],[57,61,64]]];
var DEEP_OLD=[[[57,60,64,67,71],[53,57,60,64,67],[50,53,57,60,64],[52,55,59,62]],[[57,60,64,67],[55,59,62,66],[53,57,60,64],[52,56,59,62]],[[50,53,57,60,64],[57,60,64,67],[53,57,60,64,67],[55,59,62,65]]];
var DEEP=[[[55,58,62,69],[55,58,62,69],[51,55,58,62],[56,60,63,67]],[[55,58,62,65],[51,55,58,65],[48,51,55,62],[50,54,57,62]],[[55,58,62,69],[56,60,63,70],[55,58,62,67],[50,54,57,60]]];
var JAZZ=[[[50,53,57,60,64],[43,53,55,59,62],[48,52,55,59,62],[45,49,55,58,61]],[[52,55,59,62],[45,49,55,58],[50,53,57,60],[43,53,55,59]],[[53,57,60,64],[52,55,58,62],[50,53,57,60],[43,47,53,57]]];
var BOSSA=[[[48,52,55,59,62],[50,53,57,60,64],[52,55,59,62],[45,49,52,55]],[[50,53,57,60],[43,47,53,57],[48,52,55,59],[48,52,55,58]],[[53,57,60,64],[53,56,60,63],[52,55,59,62],[45,48,52,55]]];
var key=0,prog=LOFI[0];
function newSong(){song=(song+1)%STATIONS[st].songs.length;bar=0;var s=STATIONS[st];
  prog={olla:LOFI,marimba:MAR,jazz:JAZZ,bossa:BOSSA,deep:DEEP}[s.id][Math.floor(rnd()*3)];key=s.id==='deep'?[0,0,-2,1,2][Math.floor(rnd()*5)]:[0,-2,2,-3,1][Math.floor(rnd()*5)];
  songBars=(s.id==='deep'?64:16)+Math.floor(rnd()*3)*4;showNow()}
function stepDur(){var id=STATIONS[st].id;return id==='olla'?60/78/4:id==='marimba'?60/96/3:id==='jazz'?60/104/4:id==='deep'?60/123/4:60/132/4}
function stepsPerBar(){return STATIONS[st].id==='marimba'?12:16}

function schedule(t){
  var id=STATIONS[st].id,spb=stepsPerBar(),s=step%spb,ch=prog[bar%prog.length].map(function(m){return m+key});
  if(id==='olla'){
    var sw=(s%2)?stepDur()*.16:0,tt=t+sw;
    if(s===0)ch.forEach(function(m,i){ep(m,tt+i*.018,.09)});
    if(s===8&&rnd()<.5)ch.slice(1).forEach(function(m,i){ep(m,tt+i*.02,.06)});
    if(s===0||s===10)bass(ch[0]-12,tt,.5,.32);
    if(s===0||s===7||(s===10&&rnd()<.6))kick(tt,.55);
    if(s===4||s===12)snare(tt,.16);
    if(s%2===0&&rnd()<.9)hat(tt,s%4===0?.05:.03);
    if(rnd()<.11&&s%2===0){var sc=[0,2,4,7,9],nn=ch[0]+12+sc[Math.floor(rnd()*5)];ep(nn+12,tt,.05)}
  }else if(id==='marimba'){
    var pat=[0,1,2,1,2,3,0,2,1,3,2,1],tones=[ch[0],ch[1],ch[2],ch[0]+12],m=tones[pat[s]]+12;
    if(rnd()<.92)marimba(m,t,s%3===0?.22:.14);
    if(s===0||s===6)marimba(ch[0]-12,t,.26);
    if(s===9&&rnd()<.5)marimba(ch[1]-12,t,.16);
    shaker(t,s%3===0?.05:.025);
    if(s===0)kick(t,.3);
    if(rnd()<.07)marimba(tones[2]+24,t+stepDur()*.5,.08);
  }else if(id==='deep'){
    /* melodic deep / progressive: bajo rodante en semicorcheas, bombo largo, pads anchos, arpegio con delay, voces formantes */
    var hb=Math.floor(bar/2),pc=prog[hb%prog.length].map(function(m){return m+key}),sec=Math.floor(bar/8)%8,b8=bar%8,brk=(sec===4),full=(sec===3||sec===5||sec===6),drop=(sec===5),sd=stepDur();
    var root=pc[0]%12+31;if(root>38)root-=12;
    if(s===0&&b8===0){busLP.frequency.cancelScheduledValues(t);busLP.frequency.setValueAtTime(sec===0?1400:20000,t);if(sec===0)busLP.frequency.exponentialRampToValueAtTime(20000,t+sd*16*8);
      if(brk){busLP.frequency.setValueAtTime(20000,t);busLP.frequency.exponentialRampToValueAtTime(2200,t+sd*16*4)}
      if(drop){sweep(t,2.2,.12,false)}}
    if(brk&&b8===4&&s===0){busLP.frequency.cancelScheduledValues(t);busLP.frequency.setValueAtTime(2200,t);busLP.frequency.exponentialRampToValueAtTime(18000,t+sd*16*4)}
    var kickOn=!brk&&!(b8===7&&s>=14&&sec!==7)&&!(sec===7&&b8>=6);
    if(s%4===0&&kickOn)tkick(t,.55);
    /* bajo rodante: G G C B | G G C C (raíz, raíz, cuarta, tercera mayor como nota de paso) */
    var bp=(bar%2===0)?[null,0,5,4]:[null,0,5,5];if(b8===7&&s>=12)bp=[null,7,5,3];
    var bon=(sec>=1||b8>=4)&&!(sec===7&&b8>=4);
    if(brk){if(s===0&&b8%2===0)rbass(root,t,sd*30,.3,220)}
    else if(bon&&bp[s%4]!==null){var bc=(sec===0?260:420)+(full?420:180)*(.5+.5*Math.sin((bar*16+s)/64*Math.PI));rbass(root+bp[s%4]+(rnd()<.06?-1:0),t,sd*.85,.27,bc)}
    if((s===4||s===12)&&sec>=1&&!brk)clap(t,.24);
    if(s%4===2&&!brk)ohat(t,sec===0?.3:.5);
    if(!brk&&sec>=1&&s%4!==2)chat(t+(s%2?sd*.06:0),[.2,.1,0,.14][s%4]);
    if(!brk)shaker(t+(s%2?sd*.08:0),s%2?.07:.045);
    if(full&&s%4===0)ride(t,.16);
    if(!brk&&sec>=1&&[3,7,11,14].indexOf(s)>=0&&rnd()<.5)rim(t,.04);
    /* pads anchos */
    if(s===0&&bar%2===0&&sec>=2&&sec!==7)spad(pc,t,sd*31,brk?.13:(full?.1:.07),brk?3000:2200);
    if(s===0&&bar%2===0&&brk)spad(pc.map(function(m){return m+12}),t,sd*31,.06,4200);
    /* arpegio con delay, se abre poco a poco */
    var arp=[0,1,2,3,2,1,3,2],am=pc[arp[s%8]%pc.length]+12,acut=700+((bar%16)*16+s)/256*(full?4200:2600);
    if((sec===3||sec===5||sec===6||brk)&&rnd()<.92)lead(am,t,.07,acut,.16);
    /* melodía de la ruptura y el drop */
    if((brk&&b8>=2)||drop){if(s===0||s===6||s===10||(s===14&&bar%2===1)){var mi=[0,1,2,1,3,2,1,0][(s===0?0:s===6?1:s===10?2:3)+(bar%2)*4]%pc.length;lead(pc[mi]+24,t,brk?.12:.1,4200,s===0?sd*5:sd*3.5)}}
    /* voces "respiración": formantes a/o */
    if(sec>=2&&sec!==7&&s===8&&bar%4===1)vowel(pc[2]+12,t,sd*7,.11,rnd()<.5?750:450,rnd()<.5?1150:850);
    if(brk&&s===0&&b8%2===0)vowel(pc[1]+12,t,sd*14,.1,700,1200);
    if(b8===7&&s===0&&sec!==7)sweep(t,sd*16,brk?.12:.06,true);
    if(brk&&b8>=6&&s%(b8===7?2:4)===0)clap(t,.05+.008*s);
  }else if(id==='jazz'){
    var sw2=(s%4===2)?stepDur()*.33:0,tj=t+sw2;
    if(s===0)ch.forEach(function(m,i){ep(m+12,tj+i*.012,.07)});
    if((s===6||s===10)&&rnd()<.45)ch.slice(1,4).forEach(function(m,i){ep(m+12,tj+i*.012,.05)});
    if(s%4===0){var q=s/4,nx=prog[(bar+1)%prog.length][0]+key,wb=[ch[0],ch[2]||ch[1],ch[1]+(rnd()<.5?0:12),nx+(rnd()<.5?1:-1)][q];bass(wb-12,t,.42,.34)}
    if([0,4,6,8,12,14].indexOf(s)>=0)noise(tj,'highpass',8200,.4,s%4===0?.035:.025,.28,true);
    if(s===4||s===12)noise(t,'bandpass',2400,.5,.05,.22,true);
    if(s===0&&rnd()<.5)kick(t,.18);
    if(rnd()<.06&&s%2===0){var bl=[0,3,5,6,7,10],nj=ch[0]+24+bl[Math.floor(rnd()*6)];ep(nj,tj,.05)}
  }else{
    var gp=[0,3,6,10,12],cl=[0,3,6,10,13];
    if(gp.indexOf(s)>=0){var tb=t+(rnd()*.01);ch.slice(1).forEach(function(m,i){marimba(m+12,tb+i*.008,.05)});ep(ch[1]+12,tb,.035)}
    if(s===0||s===8)bass(ch[0]-12,t,.35,.34);if(s===6||s===14)bass(ch[0]-5,t,.18,.24);
    if(cl.indexOf(s)>=0)noise(t,'bandpass',3200,6,.06,.03,false);
    shaker(t,s%2===0?.03:.018);
    if(rnd()<.05)ep(ch[ch.length-1]+24,t,.04);
  }
  step++;if(step%spb===0){bar++;if(bar>=songBars)newSong()}
}
function tick(){while(nextT<ctx.currentTime+.12){schedule(nextT);nextT+=stepDur()}}
function startStation(){
  if(bus){bus.gain.cancelScheduledValues(ctx.currentTime);bus.gain.setValueAtTime(1,ctx.currentTime);busLP.frequency.cancelScheduledValues(ctx.currentTime);busLP.frequency.setValueAtTime(20000,ctx.currentTime)}
  stopBeds();aud.pause();usingTrack=false;clearInterval(timer);
  if(PL().length){if(amb)startAmb();playTrack();return}step=0;bar=0;song=-1;seed=(Date.now()%100000)+7;newSong();nextT=ctx.currentTime+.08;
  var id=STATIONS[st].id;
  if(id==='olla')crackle=vinyl();
  if(amb)startAmb();
  clearInterval(timer);timer=setInterval(tick,25);tick();
}
var amb=true;try{var sv2=JSON.parse(localStorage.getItem('nomada-radio')||'{}');if(sv2.amb===false)amb=false}catch(e){}
function clink(t){var f=2600+Math.random()*2400;[1,2.76,5.4].forEach(function(r,i){var o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f*r;o.connect(g);env(g,t,.002,.018/(i+1),.5/(i+1));o.start(t);o.stop(t+.6);out(g,true)})}
function startAmb(){stopAmb();wind={l:[loopNoise('bandpass',520,.022,.13,180),loopNoise('bandpass',900,.012,.21,300),loopNoise('lowpass',300,.02,.09,90)],stop:function(){this.l.forEach(function(x){x.stop()})}};birds()}
function stopAmb(){if(wind){wind.stop();wind=null}clearTimeout(birdT)}
function birds(){clearTimeout(birdT);if(!playing||!amb)return;clink(ctx.currentTime+.05);if(Math.random()<.3)clink(ctx.currentTime+.2);birdT=setTimeout(birds,2500+Math.random()*7000)}
function stopBeds(){if(crackle){crackle.stop();crackle=null}stopAmb()}

/* ui */
var tgl=$('#rToggle'),panel=$('#rPanel'),play=$('#rPlay'),now=$('#rNow'),list=$('#rList'),volEl=$('#rVol'),cv=$('#rViz');
list.innerHTML=STATIONS.map(function(s,i){return '<button data-st="'+i+'" style="background-image:linear-gradient(90deg,rgba(10,9,8,.92),rgba(10,9,8,.45)),url('+s.img+')"><b>'+s.name+'</b><small>'+s.genre+'</small></button>'}).join('');
volEl.value=vol;
function showNow(){var s=STATIONS[st];var se=$('#rSel');if(se){se.hidden=!(s.id==='deep'&&SEL.url);if(SEL.url){se.href=SEL.url;se.textContent='Escuchar la selección: '+SEL.title+' ↗'}}if(!(playing&&usingTrack))now.textContent=playing?(s.songs[Math.max(0,song)]+' · '+s.name):'Toca para escuchar';
  [].forEach.call(list.children,function(b,i){b.classList.toggle('on',i===st);b.setAttribute('aria-pressed',i===st)});
  root.classList.toggle('playing',playing);play.setAttribute('aria-label',playing?'Pausar':'Reproducir');play.innerHTML=playing?'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>':'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
  if('mediaSession' in navigator&&playing&&!usingTrack){try{navigator.mediaSession.metadata=new MediaMetadata({title:s.songs[Math.max(0,song)],artist:'Radio Nómada',album:s.name})}catch(e){}}}
function setPlaying(p){
  if(p){if(!ctx)init();ctx.resume();playing=true;master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setTargetAtTime(vol*.9,ctx.currentTime,.6);startStation();draw()}
  else if(ctx){playing=false;aud.pause();usingTrack=false;master.gain.setTargetAtTime(0,ctx.currentTime,.25);clearInterval(timer);stopBeds();setTimeout(function(){if(!playing)ctx.suspend()},900)}
  showNow()}
function change(i){aud.pause();pi=0;st=(i+STATIONS.length)%STATIONS.length;save();if(playing){master.gain.setTargetAtTime(0,ctx.currentTime,.15);setTimeout(function(){if(!playing)return;master.gain.setTargetAtTime(vol*.9,ctx.currentTime,.5);startStation();showNow()},450)}else showNow()}
tgl.addEventListener('click',function(){var o=panel.hidden;panel.hidden=!o;tgl.setAttribute('aria-expanded',o);root.classList.toggle('open',o)});
play.addEventListener('click',function(){setPlaying(!playing)});
$('#rNext').addEventListener('click',function(){change(st+1)});
$('#rPrev').addEventListener('click',function(){change(st-1)});
list.addEventListener('click',function(e){var b=e.target.closest('[data-st]');if(!b)return;var i=+b.dataset.st;if(i===st&&playing)return;st=i;save();if(!playing)setPlaying(true);else change(i)});
volEl.addEventListener('input',function(){vol=+volEl.value;save();aud.volume=vol;if(ctx&&playing)master.gain.setTargetAtTime(vol*.9,ctx.currentTime,.05)});
var ambB=$('#rAmb');ambB.setAttribute('aria-pressed',amb);ambB.addEventListener('click',function(){amb=!amb;ambB.setAttribute('aria-pressed',amb);save();if(playing){amb?startAmb():stopAmb()}});
$('#rClose').addEventListener('click',function(){panel.hidden=true;tgl.setAttribute('aria-expanded',false);root.classList.remove('open');tgl.focus()});
if('mediaSession' in navigator){try{navigator.mediaSession.setActionHandler('play',function(){setPlaying(true)});navigator.mediaSession.setActionHandler('pause',function(){setPlaying(false)});navigator.mediaSession.setActionHandler('nexttrack',function(){change(st+1)})}catch(e){}}

/* visualizer: mini bars in the pill + wave in panel */
var bars=root.querySelectorAll('.eq i'),data=null,g2=cv.getContext('2d');
function draw(){if(!playing){[].forEach.call(bars,function(b){b.style.transform='scaleY(.25)'});g2.clearRect(0,0,cv.width,cv.height);return}
  requestAnimationFrame(draw);if(!data)data=new Uint8Array(analyser.frequencyBinCount);analyser.getByteFrequencyData(data);if(usingTrack&&!aud.paused){var tt=performance.now()/1000,beat=Math.pow(1-((tt*123/60)%1),3);for(var k=0;k<data.length;k++)data[k]=Math.min(255,(150+90*beat)*Math.exp(-k/40)*(.75+.25*Math.sin(tt*3+k*.7))+Math.random()*30)}
  [].forEach.call(bars,function(b,i){var v=data[2+i*5]/255;b.style.transform='scaleY('+Math.max(.15,v)+')'});
  if(panel.hidden)return;var w=cv.width=cv.clientWidth*2,h=cv.height=cv.clientHeight*2,n=48,bw=w/n;g2.clearRect(0,0,w,h);
  for(var i=0;i<n;i++){var v=data[i+1]/255,bh=Math.max(2,v*h*.95);g2.fillStyle='rgba(200,161,90,'+(.35+v*.65)+')';g2.fillRect(i*bw+bw*.2,(h-bh)/2,bw*.6,bh)}}
showNow();
})();
