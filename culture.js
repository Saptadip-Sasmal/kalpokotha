(()=>{
const cv=document.getElementById('c'),cx=cv.getContext('2d'),vig=document.getElementById('vig');
const TW=1500; // width of every looping tile
let W,H,S,DPR,LW,LH,GY,BY,P,T={},seed=1,simT=0,wa=0,last=0;
const off=[0,0,0,0,0,0];            // scroll offset per layer
const spd=[.04,.12,.3,.62,1,1];     // parallax speed per layer (clouds -> road)
const BASE=260;                     // base speed (px/s)

// seeded random so the sketch looks the same every time
const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const R=(a,b)=>a+(b-a)*rnd();

function pal(){
  const s=getComputedStyle(document.documentElement);
  P={ink:s.getPropertyValue('--ink').trim(),paper:s.getPropertyValue('--paper').trim(),acc:s.getPropertyValue('--accent').trim()};
}

/* ---------- pencil primitives ---------- */
// wobbly double-stroke line
function ln(g,x1,y1,x2,y2,j=1.2){
  for(let p=0;p<2;p++){
    const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,o=()=>R(-j,j);
    g.beginPath();g.moveTo(x1+o(),y1+o());
    g.quadraticCurveTo((x1+x2)/2+nx*o()*1.5,(y1+y2)/2+ny*o()*1.5,x2+o(),y2+o());
    g.lineWidth=p?.7:1.2;g.stroke();
  }
}
const rc=(g,x,y,w,h,j)=>{ln(g,x,y,x+w,y,j);ln(g,x+w,y,x+w,y+h,j);ln(g,x+w,y+h,x,y+h,j);ln(g,x,y+h,x,y,j)};
// scribbly circle
function ci(g,x,y,r,j=1){
  for(let p=0;p<2;p++){
    g.beginPath();const a0=R(0,6.28),n=14;
    for(let i=0;i<=n;i++){
      const a=a0+i/n*6.6,rr=r+R(-j,j),px=x+Math.cos(a)*rr,py=y+Math.sin(a)*rr;
      i?g.lineTo(px,py):g.moveTo(px,py);
    }
    g.lineWidth=p?.7:1.2;g.stroke();
  }
}
// diagonal shading inside a rectangle
function hatch(g,x,y,w,h,gap,sl=.5){
  const dx=h*sl;
  for(let s=x-dx;s<x+w;s+=gap){
    let x1=s,y1=y+h,x2=s+dx,y2=y;
    if(x1<x){const t=(x-x1)/dx;x1=x;y1=y+h-t*h}
    if(x2>x+w){const t=(x2-x-w)/dx;x2=x+w;y2=y+t*h}
    if(x2>x1)ln(g,x1,y1,x2,y2,.6);
  }
}
// offscreen canvas for one looping tile
function mk(){
  const c=document.createElement('canvas'),k=S*DPR;
  c.width=Math.ceil(TW*k);c.height=Math.ceil(LH*k);
  const g=c.getContext('2d');g.scale(k,k);
  g.strokeStyle=P.ink;g.fillStyle=P.paper;g.lineCap='round';g.lineJoin='round';
  return [c,g];
}

/* ---------- tiles ---------- */
function building(g,x,w,h,a,det){
  const top=GY-h;
  g.globalAlpha=1;g.fillRect(x,top,w,h);       // paper fill hides buildings behind
  g.globalAlpha=a;rc(g,x,top,w,h,1.3);
  const r=rnd();                                 // random roof
  if(r<.3){const m=x+w/2,ah=R(18,40);ln(g,m,top,m,top-ah,.6);ln(g,m-6,top-ah*.6,m+6,top-ah*.6,.5)}
  else if(r<.55)rc(g,x+w*.2,top-16,w*.28,16,.8);
  else if(r<.78)rc(g,x+w*.14,top-9,w*.72,9,.8);
  else{ln(g,x,top,x+w/2,top-14,.8);ln(g,x+w/2,top-14,x+w,top,.8)}
  if(det){
    const cols=Math.max(1,Math.floor((w-14)/17)),rows=Math.max(1,Math.floor((h-56)/24)),cw=(w-18)/cols;
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const wx=x+9+i*cw+2,wy=top+14+j*24;
      if(rnd()<.8){rc(g,wx,wy,cw-5,13,.7);if(rnd()<.35)hatch(g,wx,wy,cw-5,13,4)}
    }
    if(det>1){hatch(g,x+w*.8,top+2,w*.2-2,h-4,6);rc(g,x+w/2-8,GY-26,16,26,.7)}
  }else{
    for(let j=0;j<h/30;j++)if(rnd()<.5)ln(g,x+6,top+10+j*30,x+w-6,top+10+j*30,.6);
  }
}
// a full skyline tile; widths are stretched so the tile loops seamlessly
function sky(sd,wa_,wb,ha,hb,a,det){
  const [c,g]=mk();seed=sd;
  const ws=[];let sum=0;
  while(sum<TW){const w=R(wa_,wb);ws.push(w);sum+=w}
  const f=TW/sum;let x=0;
  for(const w0 of ws){
    const sw=w0*f,bw=sw*R(.86,1);
    building(g,x+(sw-bw)*.5,bw,GY*R(ha,hb),a,det);
    x+=sw;
  }
  return c;
}
function clouds(){
  const [c,g]=mk();seed=31;
  for(let i=0;i<4;i++){
    const px=100+i*370+R(-40,40),py=GY*R(.14,.3);
    for(let j=0;j<4;j++){
      const r=R(15,26),x=px+j*26,y=py+(j%2?-6:0);
      g.globalAlpha=1;g.beginPath();g.arc(x,y,r,0,7);g.fill();
      g.globalAlpha=.4;ci(g,x,y,r,1.1);
    }
  }
  return c;
}
// lamp posts and trees on the pavement
function furniture(){
  const [c,g]=mk();seed=777;g.globalAlpha=.9;
  let x=70,i=0;
  while(x<TW-100){
    if(i%2===0){
      ln(g,x,GY,x,GY-120,.8);ln(g,x+4,GY,x+4,GY-120,.8);
      ln(g,x+2,GY-120,x+30,GY-126,.6);rc(g,x+26,GY-126,13,8,.5);
      for(let k=0;k<3;k++)ln(g,x+28+k*4,GY-116,x+24+k*7,GY-96,.5);
    }else{
      ln(g,x,GY,x-2,GY-52,.8);ln(g,x+11,GY,x+10,GY-52,.8);
      for(let k=0;k<6;k++){
        const cxp=x+5+R(-26,26),cyp=GY-70+R(-22,18),r=R(16,25);
        g.globalAlpha=1;g.beginPath();g.arc(cxp,cyp,r,0,7);g.fill();
        g.globalAlpha=.9;ci(g,cxp,cyp,r,1.4);
      }
    }
    x+=R(230,330);i++;
  }
  return c;
}
// pavement, road texture and dashed centre line (125px period = seamless)
function road(){
  const [c,g]=mk();seed=555;
  g.globalAlpha=.9;
  for(let x=0;x<TW;x+=150){ln(g,x,GY,x+150,GY,.7);ln(g,x,GY+12,x+150,GY+12,.7)}
  g.globalAlpha=.5;
  for(let x=20;x<TW;x+=64)ln(g,x,GY,x+8,GY+12,.4);
  g.globalAlpha=.3;
  for(let i=0;i<110;i++){const x=R(0,TW-50),y=R(GY+22,LH-4),l=R(10,42);ln(g,x,y,x+l,y+R(-1,1),.5)}
  g.globalAlpha=.85;
  const dy=GY+(LH-GY)*.64;
  for(let k=0;k<12;k++)ln(g,k*125+10,dy,k*125+80,dy,.7);
  return c;
}

/* ---------- bus (redrawn every frame with 3 jitter variants = "boiling" pencil lines) ---------- */
function bus(){
  seed=900+(Math.floor(simT*8)%3)*131;
  const g=cx,bs=1.1,bx=LW*.5-150*bs-Math.cos(simT*.6)*30,by=BY+Math.sin(simT*11)*1.1;
  g.save();g.translate(bx,by);g.scale(bs,bs);
  g.strokeStyle=P.ink;g.fillStyle=P.paper;g.lineCap='round';g.lineJoin='round';

  // ground shadow
  g.globalAlpha=.45;
  for(let i=0;i<5;i++)ln(g,6+i*7,2+i*2.2,296-i*10,2+i*2.2,.7);
  g.globalAlpha=1;

  // body
  const pts=[[4,-24],[0,-60],[4,-118],[14,-132],[262,-132],[288,-122],[298,-80],[300,-26]];
  g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill();
  g.strokeStyle=P.acc;g.globalAlpha=.85;hatch(g,3,-58,296,32,5,.9);   // coloured-pencil band
  g.strokeStyle=P.ink;g.globalAlpha=1;
  for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];ln(g,a[0],a[1],b[0],b[1],1)}
  ln(g,1,-58,299,-58,.8);

  // windows + passengers
  for(let i=0;i<5;i++){
    const wx=14+i*42,wy=-112;
    rc(g,wx,wy,36,38,.8);ln(g,wx+6,wy+30,wx+15,wy+8,.4);
    if(i===0||i===2||i===3){
      const hy=Math.sin(simT*11+i)*.8;
      ci(g,wx+18,wy+22+hy,6,.5);
      ln(g,wx+8,wy+38,wx+11,wy+32,.4);ln(g,wx+11,wy+32,wx+25,wy+32,.4);ln(g,wx+25,wy+32,wx+28,wy+38,.4);
    }
  }

  // door, destination sign, roof unit, mirror, headlight
  g.fillRect(246,-114,36,90);rc(g,246,-114,36,90,.8);ln(g,264,-114,264,-24,.6);
  ln(g,260,-70,260,-58,.4);ln(g,268,-70,268,-58,.4);hatch(g,250,-108,10,30,4);
  rc(g,248,-128,30,9,.5);ln(g,252,-124,262,-124,.3);ln(g,266,-124,274,-124,.3);
  rc(g,70,-142,72,10,.8);for(let i=0;i<4;i++)ln(g,80+i*14,-141,80+i*14,-133,.4);
  ln(g,298,-102,306,-98,.5);ci(g,293,-42,5,.5);

  // spinning wheels
  for(const wx of [62,218]){
    g.globalAlpha=1;g.beginPath();g.arc(wx,-20,27,0,7);g.fill();
    ci(g,wx,-20,27,.8);ci(g,wx,-20,21,.8);ci(g,wx,-20,8,.5);
    for(let k=0;k<5;k++){
      const a=wa+k*1.2566,c=Math.cos(a),s=Math.sin(a);
      ln(g,wx+c*8,-20+s*8,wx+c*19,-20+s*19,.4);
    }
  }

  // exhaust puffs
  for(let i=0;i<4;i++){
    const ph=(simT*.6+i/4)%1;
    g.globalAlpha=(1-ph)*.7;ci(g,-8-ph*90,-34-ph*26,3+ph*11,.8);
  }
  g.restore();g.globalAlpha=1;
}

/* ---------- scene ---------- */
// paper grain overlay + vignette
function grain(){
  const c=document.createElement('canvas');c.width=c.height=180;
  const g=c.getContext('2d');seed=42;g.fillStyle=P.ink;
  for(let i=0;i<1400;i++){g.globalAlpha=R(.02,.09);g.fillRect(R(0,180),R(0,180),R(.6,1.6),R(.6,1.6))}
  vig.style.backgroundImage='url('+c.toDataURL()+'),radial-gradient(ellipse at center,transparent 55%,var(--vig))';
}
function build(){
  pal();grain();
  // order = back to front: clouds, far, mid, near buildings, street furniture, road
  T=[clouds(),sky(11,50,90,.28,.5,.32,0),sky(22,70,120,.45,.75,.55,1),sky(33,90,160,.55,.92,.85,2),furniture(),road()];
}
function resize(){
  DPR=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;
  S=Math.min(H/600,W/700);LW=W/S;LH=H/S;GY=LH*.62;BY=GY+(LH-GY)*.3;
  cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);
  build();draw();
}
function draw(){
  const k=S*DPR;
  cx.setTransform(k,0,0,k,0,0);cx.clearRect(0,0,LW,LH);cx.globalAlpha=1;
  for(let i=0;i<T.length;i++){
    for(let x=Math.round(-off[i]*k)/k;x<LW;x+=TW)cx.drawImage(T[i],x,0,TW,LH);
  }
  bus();
}
// the bus never stops: no pause button, no click-to-pause
function frame(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;
  simT+=dt;
  const sp=BASE*(1+.3*Math.sin(simT*.6));   // speed gently swells and eases
  for(let i=0;i<off.length;i++)off[i]=(off[i]+sp*spd[i]*dt)%TW;
  wa+=sp*dt/21;
  draw();
  requestAnimationFrame(frame);
}
addEventListener('resize',resize);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{build();draw()});
resize();
requestAnimationFrame(t=>{last=t;frame(t)});
})();