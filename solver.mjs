// Original geometric model: x right, y up, z front. All tables are made at startup.
export const faces = 'URFDLB';
const normals = [[0,1,0],[1,0,0],[0,0,1],[0,-1,0],[-1,0,0],[0,0,-1]];
const dot = (a,b) => a.reduce((s,v,i)=>s+v*b[i],0);
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const key = a => a.join(',');
const stickers = [];
for(let f=0;f<6;f++) for(let r=0;r<3;r++) for(let c=0;c<3;c++) {
  const a=c-1,b=1-r;
  const p=[[a,1,-b],[1,b,-a],[a,b,1],[a,-1,b],[-1,b,a],[-a,b,-1]][f];
  stickers.push({p,n:normals[f]});
}
const lookup = new Map(stickers.map((s,i)=>[key(s.p)+'/'+key(s.n),i]));
const cornerSlots=[],edgeSlots=[];
for(let y of [1,-1]) for(let x of [1,-1]) for(let z of [1,-1]) {
  let ns=[[0,y,0],[x,0,0],[0,0,z]];
  if(dot(ns[0],cross(ns[1],ns[2]))<0) [ns[1],ns[2]]=[ns[2],ns[1]];
  cornerSlots.push(ns.map(n=>lookup.get(key([x,y,z])+'/'+key(n))));
}
for(let y of [1,-1]) for(let side of [0,1,2,3]) {
  const [x,z]=[[1,0],[0,1],[-1,0],[0,-1]][side];
  edgeSlots.push([[0,y,0],[x,0,z]].map(n=>lookup.get(key([x,y,z])+'/'+key(n))));
}
for(let z of [1,-1]) for(let x of [1,-1]) edgeSlots.push([[0,0,z],[x,0,0]].map(n=>lookup.get(key([x,0,z])+'/'+key(n))));
export const solvedText = [...faces].map(f=>f.repeat(9)).join('');
const cornerColors=cornerSlots.map(s=>s.map(i=>solvedText[i]));
const edgeColors=edgeSlots.map(s=>s.map(i=>solvedText[i]));
export function identity() { return {cp:[0,1,2,3,4,5,6,7],co:Array(8).fill(0),ep:Array.from({length:12},(_,i)=>i),eo:Array(12).fill(0)}; }
const parity = a => {let p=0;for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)p^=+(a[i]>a[j]);return p;};
export function parse(text) {
  const s=text.trim();
  if(!/^[URFDLB]{54}$/.test(s)||[...faces].some((f,i)=>s[i*9+4]!==f)) throw Error('Invalid facelets');
  const cube=identity();
  for(const [slots,colors,perm,ori] of [[cornerSlots,cornerColors,cube.cp,cube.co],[edgeSlots,edgeColors,cube.ep,cube.eo]]) {
    for(let i=0;i<slots.length;i++) {
      let found=false;
      for(let j=0;j<colors.length;j++)for(let o=0;o<slots[i].length;o++) {
        if(colors[j].every((v,k)=>s[slots[i][(k+o)%slots[i].length]]===v)) {perm[i]=j;ori[i]=o;found=true;}
      }
      if(!found) throw Error('Invalid cubie');
    }
    if(new Set(perm).size!==perm.length) throw Error('Duplicate cubie');
  }
  if(cube.co.reduce((a,b)=>a+b,0)%3||cube.eo.reduce((a,b)=>a+b,0)%2||parity(cube.cp)!==parity(cube.ep)) throw Error('Unreachable cube');
  return cube;
}
export function facelets(c) {
  const s=[...solvedText];
  for(const [slots,colors,p,o] of [[cornerSlots,cornerColors,c.cp,c.co],[edgeSlots,edgeColors,c.ep,c.eo]])
    for(let i=0;i<slots.length;i++)for(let k=0;k<slots[i].length;k++)s[slots[i][(k+o[i])%slots[i].length]]=colors[p[i]][k];
  return s.join('');
}
function quarter(s,f) {
  const out=[...s],n=normals[f];
  const rotate=v=>{const w=cross(n,v),d=dot(n,v);return n.map((x,i)=>x*d-w[i]);};
  stickers.forEach((st,i)=>{if(dot(st.p,n)===1)out[lookup.get(key(rotate(st.p))+'/'+key(rotate(st.n)))]=s[i];});
  return out.join('');
}
export function multiply(c,m) {
  return {cp:m.cp.map(i=>c.cp[i]),co:m.cp.map((i,j)=>(c.co[i]+m.co[j])%3),ep:m.ep.map(i=>c.ep[i]),eo:m.ep.map((i,j)=>c.eo[i]^m.eo[j])};
}
export const moves=[];
for(let f=0;f<6;f++){let s=solvedText;for(let p=0;p<3;p++){s=quarter(s,f);moves.push(parse(s));}}
export const turn=(c,m)=>multiply(c,moves[m]);
export const name=m=>faces[(m/3)|0]+['','2',"'"][m%3];
const fact=[1];for(let i=1;i<=12;i++)fact[i]=fact[i-1]*i;
function rank(a) {let r=0;for(let i=0;i<a.length;i++){let n=0;for(let j=i+1;j<a.length;j++)n+=+(a[j]<a[i]);r+=n*fact[a.length-i-1];}return r;}
function unrank(r,n) {const pool=Array.from({length:n},(_,i)=>i),a=[];for(let i=n-1;i>=0;i--){let q=(r/fact[i])|0;r%=fact[i];a.push(pool.splice(q,1)[0]);}return a;}
const masks=[];for(let m=0;m<4096;m++)if(m.toString(2).replaceAll('0','').length===4)masks.push(m);
const maskRank=new Int16Array(4096);masks.forEach((m,i)=>maskRank[m]=i);
const sliceGoal=maskRank[0xf00];
function twist(c){let n=0;for(let i=0;i<7;i++)n=n*3+c.co[i];return n;}
function flip(c){let n=0;for(let i=0;i<11;i++)n=n*2+c.eo[i];return n;}
function slice(c){let m=0;for(let i=0;i<12;i++)if(c.ep[i]>=8)m|=1<<i;return maskRank[m];}
const g1=[0,1,2,4,7,9,10,11,13,16];
let tables;
function coordTable(size,ms,decode,encode) {
  const t=new Uint16Array(size*ms.length);
  for(let i=0;i<size;i++){const c=decode(i);for(let j=0;j<ms.length;j++)t[i*ms.length+j]=encode(turn(c,ms[j]));}
  return t;
}
function pairBFS(a,na,b,nb,nm,goal) {
  const size=na*nb,d=new Uint8Array(size).fill(255),q=new Uint32Array(size);let head=0,tail=1;q[0]=goal;d[goal]=0;
  while(head<tail){const v=q[head++],x=(v/nb)|0,y=v%nb,depth=d[v]+1;for(let m=0;m<nm;m++){const w=a[x*nm+m]*nb+b[y*nm+m];if(d[w]===255){d[w]=depth;q[tail++]=w;}}}
  if(tail!==size)throw Error('Disconnected coordinate graph');
  return d;
}
export function initialize() {
  if(tables)return tables;
  const all=Array.from({length:18},(_,i)=>i);
  const tw=coordTable(2187,all,r=>{const c=identity();let sum=0;for(let i=6;i>=0;i--){sum+=c.co[i]=r%3;r=(r/3)|0;}c.co[7]=(3-sum%3)%3;return c;},twist);
  const fl=coordTable(2048,all,r=>{const c=identity();let sum=0;for(let i=10;i>=0;i--){sum+=c.eo[i]=r%2;r>>=1;}c.eo[11]=sum%2;return c;},flip);
  const sl=coordTable(495,all,r=>{const c=identity();let a=0,b=8;for(let i=0;i<12;i++)c.ep[i]=(masks[r]>>i)&1?b++:a++;return c;},slice);
  const cp=coordTable(40320,g1,r=>({...identity(),cp:unrank(r,8)}),c=>rank(c.cp));
  const ep=coordTable(40320,g1,r=>({...identity(),ep:unrank(r,8).concat([8,9,10,11])}),c=>rank(c.ep.slice(0,8)));
  const sp=coordTable(24,g1,r=>({...identity(),ep:[0,1,2,3,4,5,6,7].concat(unrank(r,4).map(x=>x+8))}),c=>rank(c.ep.slice(8)));
  tables={tw,fl,sl,cp,ep,sp,ts:pairBFS(tw,2187,sl,495,18,sliceGoal),fs:pairBFS(fl,2048,sl,495,18,sliceGoal),cs:pairBFS(cp,40320,sp,24,10,0),es:pairBFS(ep,40320,sp,24,10,0)};
  return tables;
}
const allowed=(f,last)=>f!==last&&!(last>=3&&f===last-3);
export function solve(c,{firstOnly=true,nodeBudget=3000000}={}) {
  const t=initialize(),path=[],p2=[],stack=[c];let best=null,nodes=0,stop=false;
  function phase2(a,b,s,left,last) {
    if(++nodes>nodeBudget&&!firstOnly&&best)return false;
    if(Math.max(t.cs[a*24+s],t.es[b*24+s])>left)return false;
    if(left===0)return a===0&&b===0&&s===0;
    for(let j=0;j<10;j++){const m=g1[j],f=(m/3)|0;if(!allowed(f,last))continue;p2.push(m);if(phase2(t.cp[a*10+j],t.ep[b*10+j],t.sp[s*10+j],left-1,f))return true;p2.pop();}
    return false;
  }
  function endpoint(depth,last) {
    let v=stack[depth];
    const a=rank(v.cp),b=rank(v.ep.slice(0,8)),s=rank(v.ep.slice(8));
    const max=best?best.length-depth-1:18;
    for(let d=Math.max(t.cs[a*24+s],t.es[b*24+s]);d<=max;d++) {
      p2.length=0;
      if(phase2(a,b,s,d,last)){best=path.concat(p2);if(firstOnly)stop=true;return;}
      if(nodes>nodeBudget&&best)return;
    }
  }
  function phase1(a,b,s,left,last,depth) {
    if(stop||(nodes>nodeBudget&&best))return;
    nodes++;
    if(Math.max(t.ts[a*495+s],t.fs[b*495+s])>left)return;
    if(left===0){if(a===0&&b===0&&s===sliceGoal)endpoint(depth,last);return;}
    for(let m=0;m<18;m++){const f=(m/3)|0;if(!allowed(f,last))continue;
      const aa=t.tw[a*18+m],bb=t.fl[b*18+m],ss=t.sl[s*18+m];
      if(Math.max(t.ts[aa*495+ss],t.fs[bb*495+ss])>left-1)continue;
      path.push(m);stack[depth+1]=turn(stack[depth],m);phase1(aa,bb,ss,left-1,f,depth+1);path.pop();
      if(stop||(nodes>nodeBudget&&best))return;
    }
  }
  const a=twist(c),b=flip(c),s=slice(c);
  for(let d=Math.max(t.ts[a*495+s],t.fs[b*495+s]);d<=12;d++){phase1(a,b,s,d,-1,0);if(stop||(nodes>nodeBudget&&best))break;}
  if(!best)throw Error('No two-phase solution');
  return best;
}
