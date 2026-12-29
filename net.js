// Browser to browser play (WebRTC through Trystero), only between people who opened the same invite link (#crew=...).
// Everyone runs their own character, partner and the car they drive. One player (the longest in the city) runs traffic, police and the heist.
const Net={mode:'solo',seen:new Map(),id:Math.random().toString(36).slice(2,10),crew:'',on:{},
 start(){const c=/^#crew=([a-z0-9]{8,24})$/.exec(location.hash);if(c)return this.join(c[1])},
 async invite(){if(!this.crew){const c=[...crypto.getRandomValues(new Uint8Array(12))].map(b=>(b%36).toString(36)).join('');history.replaceState(null,'','#crew='+c);this.join(c)}return location.href},
 async join(crew){this.crew=crew;this.mode='joining';try{const{joinRoom}=await import('https://cdn.jsdelivr.net/npm/trystero@0.27.0/+esm');
   this.p2p=joinRoom({appId:'mihaisavezi/glass-ceiling',password:crew,maxUsers:4,identity:'none'},crew);this.act=this.p2p.makeAction('s');this.evt=this.p2p.makeAction('e');
   this.act.onMessage((p,{peerId})=>{const q=cleanState(p);if(q){this.seen.set(peerId,{...q,at:performance.now(),peer:peerId});if(q.w)this.on.world?.(q)}});this.evt.onMessage((p,{peerId})=>{const f=this.seen.get(peerId);if(f&&Array.isArray(p))for(const e of p.slice(0,40))if(e&&typeof e==='object'&&typeof e.k==='string')this.on.event?.(e,f.id)});
   this.p2p.onPeerLeave(({peerId})=>this.seen.delete(peerId));this.p2p.onError(e=>{if(e.code==='room-full'&&!Object.keys(this.p2p.getPeers()).length)this.mode='full'});this.mode='crew'}catch(e){console.warn('Multiplayer unavailable',e);this.mode='offline'}},
 any(){return this.act&&Object.keys(this.p2p.getPeers()).length},send(p){if(this.any())Promise.resolve(this.act.send(p)).catch(()=>{})},
 out:[],ev(e){if(this.any()&&this.out.length<200)this.out.push(e)},flush(){if(this.out.length&&this.any()){Promise.resolve(this.evt.send(this.out)).catch(()=>{});}this.out=[]},
 peers(){const now=performance.now();for(const[k,v]of this.seen)if(now-v.at>6000)this.seen.delete(k);return[...this.seen.values()]}};
addEventListener('hashchange',()=>{if(/^#crew=/.test(location.hash)&&location.hash!=='#crew='+Net.crew)location.reload()});
// Other players' data is untrusted: every field is coerced.
const nm=(v,a,b,d=0)=>Number.isFinite(v)?Math.min(b,Math.max(a,v)):d,int=(v,a,b,d=0)=>Math.round(nm(v,a,b,d)),str=(s,n)=>String(s??'').slice(0,n),W=300;
const cleanCar=c=>Array.isArray(c)?{x:nm(c[0],-W,W),z:nm(c[1],-W,W),y:nm(c[2],-1,40),a:nm(c[3],-1e4,1e4),vx:nm(c[4],-60,60),vz:nm(c[5],-60,60),steer:nm(c[6],-1,1),hp:nm(c[7],-50,999),fl:int(c[8],0,63),i:int(c[9],0,99)}:null;
const cleanBody=b=>Array.isArray(b)?{x:nm(b[0],-W,W),z:nm(b[1],-W,W),y:nm(b[2],-1,40),a:nm(b[3],-1e4,1e4),v:nm(b[4],-12,12),p:nm(b[5],-2,2),fl:int(b[6],0,255),hp:nm(b[7],0,100),car:int(b[8],-1,99,-1),seat:int(b[9],0,5),gun:int(b[10],0,3)}:null;
function cleanState(p){if(!p||typeof p!=='object'||!/^[a-z0-9]{4,10}$/.test(p.i))return null;const o={id:p.i,name:str(p.n,14)||'Friend',c:int(p.c,0,5),look:int(p.l,0,29),g:int(p.g,0,2),in:p.in===1,awake:p.aw!==0,up:nm(p.up,0,1e7),bags:int(p.bg,0,20),bagv:nm(p.bv,0,1e6),b:cleanBody(p.b),gb:cleanBody(p.gb),cs:cleanCar(p.cs)};
 const w=p.w;if(w&&typeof w==='object')o.w={cars:(Array.isArray(w.c)?w.c.slice(0,60):[]).map(cleanCar).filter(Boolean),cops:(Array.isArray(w.o)?w.o.slice(0,30):[]).filter(Array.isArray).map(c=>({i:int(c[10],0,30),...cleanBody(c.slice(0,10)),kind:int(c[11],0,2)})),heat:nm(w.h,0,5),hid:nm(w.hd,0,99),money:nm(w.m,0,1e9),loot:(Array.isArray(w.l)?w.l.slice(0,40):[]).filter(Array.isArray).map(l=>[int(l[0],0,1e6),nm(l[1],-W,W),nm(l[2],0,20),nm(l[3],-W,W),nm(l[4],0,1e5),int(l[5],0,2)]),
  td:nm(w.td,0,1e7),hl:Array.isArray(w.hl)?{x:nm(w.hl[0],-W,W),y:nm(w.hl[1],0,90),z:nm(w.hl[2],-W,W),a:nm(w.hl[3],-1e4,1e4),hp:nm(w.hl[4],-99,999),tx:nm(w.hl[5],-W,W),tz:nm(w.hl[6],-W,W)}:null,
  bs:Array.isArray(w.bs)?{x:nm(w.bs[0],-W,W),z:nm(w.bs[1],-W,W),a:nm(w.bs[2],-1e4,1e4),hp:nm(w.bs[3],0,1e6),max:nm(w.bs[4],1,1e6,1),st:int(w.bs[5],0,5),y:nm(w.bs[6],-12,2)}:null,
  H:(h=>({id:int(h[0],-1,4,-1),st:int(h[1],0,5),t:nm(h[2],0,1e4),n:nm(h[3],0,1e6),got:nm(h[4],0,1e6),done:int(h[5],0,31),run:int(h[6],0,1e6)}))(Array.isArray(w.H)?w.H:[])};return o}
