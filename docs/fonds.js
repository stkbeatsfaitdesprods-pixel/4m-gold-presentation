const OR=[[0,'#060B10'],[.2,'#070F17'],[.4,'#0B1926'],[.6,'#182736'],[.8,'#303F4E'],[1,'#415060']];
const orDessus=(c,x,r,k)=>c.parentElement.matches('.trans,.couv')&&c.parentElement.querySelectorAll(':scope>img.or').forEach(m=>{m.loading='eager';if(!m.complete||!m.naturalWidth){m.addEventListener('load',()=>{delete c.dataset.t;peindre1(c)},{once:true});return}
 const q=m.getBoundingClientRect();x.imageSmoothingQuality='high';x.drawImage(m,(q.left-r.left)*k,(q.top-r.top)*k,q.width*k,q.height*k);m.style.opacity=0});
const peindre1=c=>{const k=devicePixelRatio||1,r=c.getBoundingClientRect(),w=Math.round(r.width*k),h=Math.round(r.height*k);if(!w||!h||c.dataset.t===w+'x'+h)return;c.dataset.t=w+'x'+h;c.width=w;c.height=h;const x=c.getContext('2d'),t=c.closest('.trans');
 if(c.dataset.f==='or'){const d=c.closest('.deg'),g=x.createLinearGradient(0,0,d?w:0,d?0:h);OR.forEach(([a,b])=>g.addColorStop(a,b));x.fillStyle=g;x.fillRect(0,0,w,h);orDessus(c,x,r,k);FondLumiere.grainPhoto(x,w,h,25);return}
 const f=t&&getComputedStyle(t).getPropertyValue('--f').trim(),clair=f&&parseInt(f.slice(1,3),16)>120;
 FondLumiere.dessiner(x,w,h,{fc:f||'#4B545D',lumi:t?(clair?102:150):100,sat:clair?150:100,floor:t?(clair?84:52):34,lx:100,ly:-12,force:62,chute:15,portee:100,grain:25,nuage:5,vign:0})};
const oeil=new IntersectionObserver(l=>l.forEach(e=>{e.target._v=e.isIntersecting;if(e.isIntersecting)peindre1(e.target)}),{rootMargin:'120% 0px'});
const FONDS=[...document.querySelectorAll('canvas.fond')];FONDS.forEach(c=>oeil.observe(c));
let tf;const taille=new ResizeObserver(()=>{clearTimeout(tf);tf=setTimeout(()=>FONDS.forEach(c=>c._v&&peindre1(c)),120)});FONDS.forEach(c=>taille.observe(c));
{const VOILE=.4,T=[...document.querySelectorAll('.trans')],L=512,c=document.createElement('canvas'),x=c.getContext('2d');c.width=c.height=L;
const d=x.createImageData(L,L);let z=4182,som=0;const r=()=>(z=(z*1664525+1013904223)>>>0)/4294967296;
for(let i=0;i<L*L;i++){const n=.5+(r()+r()+r()-1.5)*.353,v=255*(1-VOILE*Math.max(0,n-.3));som+=v;d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=v;d.data[i*4+3]=255}x.putImageData(d,0,0);
const u=`url(${c.toDataURL()})`,V=T.map(s=>{const v=document.createElement('div');v.className='voile';v.setAttribute('aria-hidden','true');v.style.backgroundImage=u;s.append(v);const b=s.querySelector('.fond');if(b)b.style.filter=`brightness(${(255*L*L/som).toFixed(3)})`;return v}),pas=()=>V.forEach(v=>v.style.backgroundSize=L/(devicePixelRatio||1)+'px');pas();addEventListener('resize',pas)}
