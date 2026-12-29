{const IM=[...document.querySelectorAll('img[data-grain]')];IM.forEach(im=>im._src=im.getAttribute('src'));
const poser=im=>{if(!im._v||!im.clientWidth)return;const o=new Image();o.onload=()=>o.decode().then(()=>{
  const k=Math.max(im.clientWidth/o.naturalWidth,im.clientHeight/o.naturalHeight)*(devicePixelRatio||1),w=Math.round(o.naturalWidth*k),h=Math.round(o.naturalHeight*k),t=w+'x'+h;if(im.dataset.grain===t)return;im.dataset.grain=t;
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');if(!peint(x,o,0,0,w,h)){delete im.dataset.grain;im._n=(im._n||0)+1;if(im._n<20)setTimeout(()=>poser(im),200);return}FondLumiere.grainPhoto(x,w,h,25);
  c.toBlob(b=>{if(im.dataset.grain!==t)return;const u=URL.createObjectURL(b),vieux=im._u;im._u=u;im.src=u;if(vieux)setTimeout(()=>URL.revokeObjectURL(vieux),2000)},'image/jpeg',.95)},()=>{});o.src=im._src};
const vue=new IntersectionObserver(l=>l.forEach(e=>{e.target._v=e.isIntersecting;poser(e.target)}),{rootMargin:'120% 0px'});
let t;const taille=new ResizeObserver(()=>{clearTimeout(t);t=setTimeout(()=>IM.forEach(poser),150)});IM.forEach(im=>{vue.observe(im);taille.observe(im)})}
