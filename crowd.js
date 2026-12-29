// The crowd: up to 70 people walk the city. The nearest ones are full characters; everybody else is drawn from here,
// one draw call per look, with the walk worked out on the graphics card.
const CROWD=(()=>{
const HEAD=`attribute vec3 aM;attribute vec4 iW;attribute vec3 iT,iL,iS,iH;varying vec3 vC;
vec3 rx(vec3 p,vec3 o,float a){p-=o;float c=cos(a),s=sin(a);return o+vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c);}
vec3 bn(float b,vec3 p,float o){if(b<.5)return rx(p,vec3(0.,.95,0.)*o,clamp(iW.y*.14,0.,.24));float r=mod(b,2.)<.5?1.:0.,q=iW.x+r*3.14159,k=iW.y,S=sin(q);
 if(b>4.5){float l=-S*.74*k-.03-.1*k*k;if(b>6.5)p=rx(p,vec3(0.,.5,.012)*o,.07+max(0.,cos(q))*(1.15*k+.35*k*k));return rx(p,vec3(0.,.9,0.)*o,l);}
 float a=mix(S*.75*k+(1.-min(k*3.,1.))*.03,-2.7+.35*sin(iW.x*2.+r*2.),iW.z),f=mix(-.22-.75*max(0.,k-.5),-.5,iW.z);if(b>2.5)p=rx(p,vec3(0.,1.135,-.015)*o,f);p=rx(p,vec3(0.,1.395,-.005)*o,a);return rx(p,vec3(0.,.95,0.)*o,clamp(k*.14,0.,.24));}
vec3 sk(vec3 p,float o){float a=floor(aM.y/16.),b=mod(aM.y,16.);vec3 q=bn(a,p,o);return aM.z>.99?q:mix(bn(b,p,o),q,aM.z);}`;
const patchC=m=>{m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+HEAD).replace('#include <beginnormal_vertex>','vec3 objectNormal=normalize(sk(normal,0.));vC=aM.x<.5?iS:aM.x<1.5?iT:aM.x<2.5?iL:aM.x<3.5?iH:aM.x<4.5?vec3(.45,.43,.42):vec3(.015);').replace('#include <begin_vertex>','vec3 transformed=sk(position,1.);transformed.y+=abs(cos(iW.x))*.035*iW.y;');if(s.vertexShader.indexOf('beginnormal')<0&&s.vertexShader.indexOf('vC=')<0)s.vertexShader=s.vertexShader.replace('vec3 transformed=','vC=vec3(0.);vec3 transformed=');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vC;').replace('#include <color_fragment>','diffuseColor.rgb=vC;')};return m};
const mat=patchC(new THREE.MeshStandardMaterial({roughness:.78}));mat.customProgramCacheKey=()=>'crowd';
const dep=patchC(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking}));dep.customProgramCacheKey=()=>'crowdD';
const GEO={};
function geo(o){const man=o.man||o.kyle,kind=o.man?'man':o.kyle?'kyle':o.skirt?'skirt':'trousers',key=kind+o.hair;return GEO[key]??=(()=>{const P=[],N=[],M=[],I=[],skirt=kind==='skirt';
 const put=(g,s,y,f)=>{const n0=P.length/3,p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){const x=p.getX(i)*s,Y=p.getY(i)*s+y,z=p.getZ(i)*s;P.push(x,Y,z);N.push(n.getX(i),n.getY(i),n.getZ(i));M.push(...f(x,Y,z))}for(let i=0;i<g.index.count;i++)I.push(n0+g.index.getX(i))};
 put(crush(PEOPLE.body(kind,1),.03),1,0,(x,y,z)=>{const ax=Math.abs(x),o=x<0?1:2,arm=ax>.168+Math.max(0,1.2-y)*.135&&y>.72,neck=Math.hypot(x/.088,(y-1.485)/.088,(z-.035)/.115)<1;let r=arm?(y>1.235-.28*(ax-.2)?1:0):neck?0:y<(skirt?.605:.965)?(y<.1?4:skirt?0:2):1,a=0,b=0,w=1;
  if(arm){const e=smooth(1.09,1.18,y),s=smooth(.15,.2,ax);if(y>1.3){a=o;b=0;w=s}else{a=o;b=o+2;w=e}}else if(y<.98&&!(skirt&&y>.62)){const h=smooth(.98,.84,y);if(y>.7){a=o+4;b=0;w=h}else{a=o+4;b=o+6;w=smooth(.44,.56,y)}}else if(skirt&&y<=.98){a=o+4;b=0;w=.55*smooth(.95,.62,y)*smooth(0,.1,ax)}
  return[r,a*16+b,w]});
 put(crush(PEOPLE.headGeo(man?1:0,1),.018),1.1,1.507,(x,y,z)=>[o.shades!==false&&z>.075&&Math.abs(y-1.507-.126)<.017?5:0,0,1]);put(crush(PEOPLE.hairGeo(o.hair,1),.022),1.1,1.507,()=>[3,0,1]);if(o.kyle||o.hair==='cap')put(crush(PEOPLE.hatGeo(),.02),1.1,1.507,()=>[1,0,1]);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('aM',new THREE.Float32BufferAttribute(M,3));g.setIndex(I);return g})()}
const D=new THREE.Object3D();D.rotation.order='YXZ';
function add(o,n){const g=new THREE.BufferGeometry(),b=geo(o);g.index=b.index;for(const k of['position','normal','aM'])g.setAttribute(k,b.attributes[k]);const A={};for(const[k,z]of[['iW',4],['iT',3],['iL',3],['iS',3],['iH',3]]){A[k]=new THREE.InstancedBufferAttribute(new Float32Array(n*z),z);A[k].setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,A[k])}const m=new THREE.InstancedMesh(g,mat,n);m.customDepthMaterial=dep;m.frustumCulled=false;m.castShadow=m.receiveShadow=true;m.layers.set(2);m.count=0;scene.add(m);
 return{m,A,begin(){this.n=0},put(p){const i=this.n++;D.position.set(p.x,(p.gy||0)+p.y,p.z);D.rotation.set(-(p.lie||0)*PI/2,p.ra,0);D.updateMatrix();m.setMatrixAt(i,D.matrix);A.iW.setXYZW(i,p.ph%6.28318,clamp(p.v/5,0,1.25),p.arms||0,0);const c=p.col;A.iT.setXYZ(i,c.t.r,c.t.g,c.t.b);A.iL.setXYZ(i,c.l.r,c.l.g,c.l.b);A.iS.setXYZ(i,c.s.r,c.s.g,c.s.b);A.iH.setXYZ(i,c.h.r,c.h.g,c.h.b)},end(){m.count=this.n;m.visible=this.n>0;if(this.n){m.instanceMatrix.needsUpdate=true;for(const k in A)A[k].needsUpdate=true}}}}
return{add,geo}})();
