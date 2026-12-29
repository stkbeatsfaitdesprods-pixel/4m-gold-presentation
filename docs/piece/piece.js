const REGLAGES={tour:11,       // secondes pour un tour complet
 pause:.62,                    // 0 = vitesse constante ; plus haut = elle ralentit quand une face est devant, sans jamais s'arrêter
 penche:-8,                    // inclinaison, en degrés : négatif = la pièce regarde un peu vers la lumière du haut
 balance:3,                    // petit balancement, en degrés
 epais:.075,                   // demi-épaisseur, en part du rayon
 lumiere:1.14,grain:25};          // grain unique de 4M Gold
(()=>{
const A=[6.4,7.87,9.3,10.17,10.52,10.57,10.6,10.7,10.9,11.05,10.95,10.64,10.27,9.91,9.34,8.3,6.7,4.49,2.34],B=[9.62,13.75,18.53,22.19,24.26,25.29,26.03,26.82,27.83,28.98,29.86,30.59,31.4,32.1,32.42,31.73,28.81,22.98,17.02];
const lab=(L,a,b)=>{const f=(L+16)/116,g=t=>t>6/29?t**3:3*(6/29)**2*(t-4/29),X=.9505*g(f+a/500),Y=g(f),Z=1.089*g(f-b/200);
 return[3.2406*X-1.5372*Y-.4986*Z,-.9689*X+1.8758*Y+.0415*Z,.0557*X-.204*Y+1.057*Z].map(v=>{v=Math.min(1,Math.max(0,v));return v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055})};
const OR3=[[0,0,0],...A.map((a,i)=>lab(5*(i+1),a*.74,B[i])),lab(100,1,8)].flat();
const VS=`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0,1);}`;
const FS=`#version 300 es
precision highp float;uniform vec2 taille;uniform mat3 M;uniform float T,niveau,lum,grain;uniform vec3 rampe[21];uniform sampler2D face,pile;out vec4 sortie;
const float D=.050,E=.98*.4983;                                   // creux du champ, échelle de la carte
vec3 carte(vec2 q,bool dos,float l){vec2 u=vec2(.5+(dos?-q.x:q.x)*E,.5-q.y*E);return dos?textureLod(pile,u,l).rgb:textureLod(face,u,l).rgb;}
float boite(vec2 q,vec2 c,vec2 t,float f){vec2 d=abs(q-c)-t;return (1.-smoothstep(-f,f,d.x))*(1.-smoothstep(-f,f,d.y));}
float studio(vec3 r,float f){float e=.08+.27*smoothstep(-.7,.8,r.y+.35*r.z);
 vec2 q=vec2(atan(r.x,r.z),asin(clamp(r.y,-1.,1.)));
 vec2 g=(q-vec2(-.30,.40))*vec2(.80,1.15);e+=.30*exp(-dot(g,g)*2.2);
 e+=.62*boite(q,vec2(-.92,.45),vec2(.10,.60),.12+f*.8);
 e+=.72*boite(q,vec2(1.18,.15),vec2(.09,.80),.07+f*.8);
 e+=.75*boite(q,vec2(-2.35,.20),vec2(.24,.8),.12+f);
 e+=.75*boite(q,vec2(2.45,.45),vec2(.35,.45),.12+f);
 e*=1.-.62*exp(-pow((q.y+.30)/.16,2.))*smoothstep(1.7,.6,abs(q.x));
 e*=1.-.45*exp(-pow((q.x-.62)/.17,2.));return e;}
vec3 or(float e){float L=e*lum;L=L<.62?L:.62+.30*(1.-exp(-(L-.62)/.30));float v=clamp(pow(L,.80),0.,1.)*20.;int i=int(min(v,19.));return mix(rampe[i],rampe[i+1],v-float(i));}
vec4 rayon(vec2 s){
 vec3 o0=vec3(0,0,6.2),d0=normalize(vec3(s*1.09,-6.2)),o=o0*M,d=d0*M;                                 // vue -> pièce (M est une rotation)
 float a=dot(d.xy,d.xy),b=dot(o.xy,d.xy),c=dot(o.xy,o.xy)-1.,h=b*b-a*c;if(h<0.)return vec4(0);
 float tc=(-b-sqrt(h))/max(a,1e-7),tf=(-b+sqrt(h))/max(a,1e-7),z1=(T-o.z)/d.z,z2=(-T-o.z)/d.z,ta=min(z1,z2),tb=max(z1,z2),t0=max(tc,ta);
 if(t0>min(tf,tb))return vec4(0);
 vec3 n;float f,occ=1.;bool dos=d.z>0.;float cs=abs(d.z);
 if(tc>ta){                                                                                             // la tranche, cannelée
  vec3 q=o+d*t0;float g=atan(q.y,q.x),v=abs(q.z)/T,k=1.-smoothstep(.80,.90,v),w=sin(g*140.);
  vec3 ra=vec3(q.xy,0),ta2=vec3(-q.y,q.x,0);float fin=clamp(abs(dot(ra,d)),0.,1.);
  n=normalize(ra+ta2*w*.62*k*smoothstep(.10,.45,fin)+vec3(0,0,sign(q.z))*smoothstep(.90,1.,v)*1.1);f=.22;occ=mix(1.,.62+.38*cos(g*140.),k*smoothstep(.1,.45,fin));}
 else{                                                                                                  // une face : le rayon descend dans le relief
  vec3 q=o+d*t0;float dt=min(D/cs,.9)/20.,t=0.,l=niveau;float hz=T;bool ok=false;
  for(int i=0;i<21;i++){vec3 e=q+d*t;if(dot(e.xy,e.xy)>1.)break;hz=T-D*(1.-clamp(carte(e.xy,dos,l).b*1.32,0.,1.));if(abs(e.z)<=hz+1e-4){ok=true;break;}t+=dt;}
  if(ok&&t>0.){float u=t-dt;for(int i=0;i<5;i++){float m=.5*(u+t);vec3 e=q+d*m;hz=T-D*(1.-clamp(carte(e.xy,dos,l).b*1.32,0.,1.));if(abs(e.z)<=hz)t=m;else u=m;}}
  vec3 e=q+d*t;float ln=l+.5*log2(1./max(cs,.12));vec3 m=carte(e.xy,dos,ln);vec2 p=(m.rg*255.-127.5)/127.;p=sign(p)*p*p;
  float z=sqrt(max(.04,1.-dot(p,p)));n=normalize(vec3(dos?-p.x:p.x,p.y,dos?-z:z));
  float hb=carte(e.xy,dos,5.2).b,hc=carte(e.xy,dos,3.6).b;occ=1.-clamp((hb-m.b)*2.2+(hc-m.b)*1.6,0.,.62);
  f=mix(.08,.30,smoothstep(.02,.16,m.b-hb+.05));}
 vec3 N=M*n,V=d0;if(dot(N,V)>0.)N=normalize(N-V*dot(N,V)*1.02);vec3 r=reflect(V,N);
 float e=studio(r,f);e=mix(e,studio(normalize(r+N*.5),f+.35),.30);
 e*=1.+.38*smoothstep(.12,.30,f)*step(tc,ta);return vec4(or(e*occ),1);}
float ha(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec2 px=gl_FragCoord.xy;vec4 s=vec4(0);
 if(length((px-.5*taille)/(.5*taille.y))<1.02)for(int i=0;i<4;i++){vec2 j=vec2(i==0?-.125:i==1?.375:i==2?.125:-.375,i==0?-.375:i==1?-.125:i==2?.375:.125);s+=rayon((px+j-.5*taille)/(.5*taille.y));}
 s*=.25;if(s.a>0.){vec3 c=s.rgb/s.a;float b=.5+(ha(px)+ha(px+17.3)+ha(px+41.7)-1.5)*.353;vec3 v=mix(2.*c*b,1.-2.*(1.-c)*(1.-b),step(.5,c));c=mix(c,v,grain*.0055);s.rgb=c*s.a;}
 sortie=s;}`;
document.querySelectorAll('canvas.piece').forEach(async c=>{
 const g=c.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'high-performance'});if(!g)return;            // sans WebGL, l'image fixe du dessous reste
 const P=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,FS]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS)){console.error(g.getShaderInfoLog(h));return}g.attachShader(P,h)}
 g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS)){console.error(g.getProgramInfoLog(P));return}g.useProgram(P);
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const p=g.getAttribLocation(P,'p');g.enableVertexAttribArray(p);g.vertexAttribPointer(p,2,g.FLOAT,false,0,0);
 const U=n=>g.getUniformLocation(P,n),u={};['taille','M','T','niveau','lum','grain','rampe','face','pile'].forEach(n=>u[n]=U(n));
 const image=(n,i)=>new Promise((ok,non)=>{const m=new Image;m.onload=()=>m.decode().then(()=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL,g.NONE);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,m);g.generateMipmap(g.TEXTURE_2D);
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);ok()},non);m.onerror=non;m.src=(c.dataset.dossier||'')+n+'.webp?v='+(c.dataset.v||1)});
 try{await Promise.all([image('face',0),image('pile',1)])}catch(e){console.error('pièce : image manquante',e);return}
 g.uniform1i(u.face,0);g.uniform1i(u.pile,1);g.uniform3fv(u.rampe,OR3);
 const R=REGLAGES,rad=Math.PI/180;
 const dessiner=t=>{const k=devicePixelRatio||1,w=Math.min(1800,Math.round(c.clientWidth*k));if(!w)return;if(c.width!==w)c.width=c.height=w;g.viewport(0,0,w,w);
  const f=2*Math.PI*t/R.tour,y=f-R.pause/2*Math.sin(2*f),x=(R.penche+R.balance*Math.sin(f+.6))*rad,cy=Math.cos(y),sy=Math.sin(y),cx=Math.cos(x),sx=Math.sin(x);
  g.uniformMatrix3fv(u.M,false,[cy,sx*sy,-cx*sy,0,cx,sx,sy,-sx*cy,cx*cy]);
  g.uniform2f(u.taille,w,w);g.uniform1f(u.T,R.epais);g.uniform1f(u.niveau,Math.max(0,Math.log2(2000/(w*.917))));g.uniform1f(u.lum,R.lumiere);g.uniform1f(u.grain,R.grain);g.drawArrays(g.TRIANGLES,0,3)};
 c.dessiner=dessiner;                                                                                   // pour les contrôles image par image
 let t=0,avant=0,vu=false,id=0;const calme=matchMedia('(prefers-reduced-motion: reduce)');
 const pas=h=>{id=0;t+=Math.min(.05,avant?(h-avant)/1000:0);avant=h;if(!c.dataset.fige)dessiner(t);if(vu&&!calme.matches)id=requestAnimationFrame(pas)};
 const relancer=()=>{if(vu&&!id){avant=0;id=requestAnimationFrame(pas)}};
 new IntersectionObserver(l=>{vu=l[l.length-1].isIntersecting;if(vu)relancer();else if(id){cancelAnimationFrame(id);id=0}},{rootMargin:'10% 0px'}).observe(c);
 new ResizeObserver(()=>{if(!id&&!c.dataset.fige)dessiner(t)}).observe(c);calme.addEventListener('change',relancer);
 dessiner(0);c.classList.add('prete')});
})();
