'use strict';
// Guilloche: the fine woven lines of printed cheques and banknotes, drifting slowly and swelling toward the finger.
(()=>{const c=document.getElementById('bg'),x=c.getContext('2d');if(!x)return;
const still=matchMedia('(prefers-reduced-motion: reduce)'),dark=matchMedia('(prefers-color-scheme: dark)');
let W,H,mx=.5,my=.35,tx=.5,ty=.35,pw=0,tp=0,last=0,T=0,raf=0;
const B=[{y:.24,n:15,a:.10,k:1.15,s:.11,g:0},{y:.60,n:17,a:.13,k:.85,s:-.08,g:1},{y:.92,n:13,a:.09,k:1.35,s:.07,g:0}];
const size=()=>{const d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0)};
function draw(){x.clearRect(0,0,W,H);x.lineWidth=1;const st=Math.max(10,W/60),px=mx*W,py=my*H;
  for(const b of B){const col=b.g?(dark.matches?'242,193,78':'176,128,20'):(dark.matches?'70,190,163':'34,150,127');
    for(let i=0;i<b.n;i++){const u=i/(b.n-1)*2-1;x.beginPath();
      for(let X=-st;X<=W+st;X+=st){const p=X/Math.max(W,520)*6.283*b.k,A=b.a*H;
        let Y=b.y*H+Math.sin(p+T*b.s*6)*A*.55+Math.sin(p*2.1-T*b.s*4+u*1.3)*A*.28+u*A*.62*Math.cos(p*.9+T*b.s*3);
        const dx=(X-px)/170,dy=(Y-py)/170,f=Math.exp(-(dx*dx+dy*dy));Y+=dy*f*(26+46*pw);
        X<0?x.moveTo(X,Y):x.lineTo(X,Y)}
      x.strokeStyle='rgba('+col+','+((dark.matches?.17:.20)*(1-Math.abs(u)*.55)).toFixed(3)+')';x.stroke()}}}
function tick(now){raf=0;if(document.hidden||document.querySelector('dialog[open]')){setTimeout(go,400);return}
  const dt=Math.min(now-last,100);if(dt>=33){last=now;T+=dt/1000;mx+=(tx-mx)*.09;my+=(ty-my)*.09;pw+=(tp-pw)*.12;draw()}go()}
function go(){if(!still.matches&&!raf&&!document.hidden)raf=requestAnimationFrame(tick)}
addEventListener('resize',()=>{if(innerWidth!==W||Math.abs(innerHeight-H)>120){size();draw()}});
const at=e=>{tx=e.clientX/W;ty=e.clientY/H};
addEventListener('pointermove',at,{passive:true});addEventListener('pointerdown',e=>{at(e);tp=1},{passive:true});
for(const k of['pointerup','pointercancel'])addEventListener(k,()=>{tp=0},{passive:true});
document.addEventListener('visibilitychange',go);still.addEventListener('change',()=>{draw();go()});dark.addEventListener('change',draw);
size();draw();go()})();
