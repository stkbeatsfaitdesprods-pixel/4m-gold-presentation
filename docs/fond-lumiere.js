const FondLumiere=(()=>{
 const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
 function rgb2hsl([r,g,b]){r/=255;g/=255;b/=255;const M=Math.max(r,g,b),m=Math.min(r,g,b),l=(M+m)/2;let h=0,s=0;if(M!==m){const d=M-m;s=l>.5?d/(2-M-m):d/(M+m);h=M===r?(g-b)/d+(g<b?6:0):M===g?(b-r)/d+2:(r-g)/d+4;h/=6}return[h,s,l]}
 function hsl2rgb([h,s,l]){const f=(p,q,t)=>{if(t<0)t+=1;if(t>1)t-=1;return t<1/6?p+(q-p)*6*t:t<1/2?q:t<2/3?p+(q-p)*(2/3-t)*6:p};if(!s)return[l,l,l].map(v=>v*255);const q=l<.5?l*(1+s):l+s-l*s,p=2*l-q;return[f(p,q,h+1/3),f(p,q,h),f(p,q,h-1/3)].map(v=>v*255)}
 const couleur=s=>{const [h,sa,l]=rgb2hsl(hex(s.fc));const c=hsl2rgb([h,Math.min(1,sa*s.sat/100),Math.min(.95,l*s.lumi/100)]);return'#'+c.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('')};
 const mk=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
 const rnd=z=>()=>(z=(z*1664525+1013904223)>>>0)/4294967296;
 let noise=null,cloud=null;
 function init(){if(noise)return;const r=rnd(12345);noise=mk(900,1125,(x,w,h)=>{const d=x.createImageData(w,h);for(let i=0;i<w*h;i++){const v=128+(r()+r()+r()-1.5)*90;d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=v;d.data[i*4+3]=255}x.putImageData(d,0,0)});
  const q=rnd(777);cloud=mk(18,22,(x,w,h)=>{const d=x.createImageData(w,h);for(let i=0;i<w*h;i++){const v=128+(q()-.5)*160;d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=v;d.data[i*4+3]=255}x.putImageData(d,0,0)})}
 function grain(ctx,w,h,g){const m=ctx.getTransform();ctx.save();ctx.setTransform(1,0,0,1,m.e,m.f);ctx.fillStyle=ctx.createPattern(noise,'repeat');
  [['overlay',.55],['screen',.05]].forEach(([mode,k])=>{ctx.globalCompositeOperation=mode;ctx.globalAlpha=g/100*k;ctx.fillRect(0,0,Math.round(w*m.a),Math.round(h*m.d))});ctx.restore()}
 function dessiner(ctx,w,h,s){init();
  if(s.mode==='dessus'){const C=hex(couleur({fc:s.fd,lumi:s.lumi,sat:s.sat})),base=C.map(v=>v*s.floor/100*.7),cx=w*s.cx/100,cy=h*s.cy/100,Rr=w*s.rond/100,b=s.bord/100,es=1/(1+b);
   ctx.save();ctx.globalCompositeOperation='source-over';ctx.fillStyle=`rgb(${base.map(Math.round)})`;ctx.fillRect(0,0,w,h);
   const g=ctx.createRadialGradient(cx,cy,0,cx,cy,Rr*(1+b));[[0,1],[es*.55,.95],[es*.9,.84],[es,.74],[1,0]].forEach(([t,k])=>g.addColorStop(t,`rgb(${(k?C.map((v,i)=>base[i]+(v-base[i])*k):base).map(Math.round)})`));
   ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
   if(s.nuage>0){ctx.globalCompositeOperation='soft-light';ctx.globalAlpha=s.nuage/100*.9;ctx.drawImage(cloud,0,0,w,h);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}
   if(s.grain>0)grain(ctx,w,h,s.grain)
   ctx.restore();return}
  const C=hex(couleur(s)),base=C.map(v=>v*s.floor/100),lx=w*s.lx/100,ly=h*s.ly/100;
  ctx.save();ctx.globalCompositeOperation='source-over';ctx.fillStyle=`rgb(${base.map(Math.round)})`;ctx.fillRect(0,0,w,h);
  const R=Math.hypot(Math.max(lx,w-lx),Math.max(ly,h-ly))*s.portee/100,g=ctx.createRadialGradient(lx,ly,0,lx,ly,R),p=s.chute/10,f=s.force/60;
  for(let i=0;i<=16;i++){const t=i/16,a=Math.min(1,Math.pow(1-t,p)*f),c=base.map((v,k)=>v+(C[k]-v)*a);g.addColorStop(t,`rgb(${c.map(Math.round)})`)}
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  if(s.nuage>0){ctx.globalCompositeOperation='soft-light';ctx.globalAlpha=s.nuage/100*.9;ctx.imageSmoothingQuality='high';ctx.drawImage(cloud,0,0,w,h);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}
  if(s.vign>0){const v=ctx.createRadialGradient(w/2,h/2,h*.25,w/2,h/2,h*.85);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,`rgba(0,0,0,${s.vign/100})`);ctx.fillStyle=v;ctx.fillRect(0,0,w,h)}
  if(s.grain>0)grain(ctx,w,h,s.grain)
  ctx.restore()}
 const grainPhoto=(ctx,w,h,g)=>{init();if(g>0)grain(ctx,w,h,g)};
 return{dessiner,couleur,grainPhoto}})();
