/* Ace Chess — asosiy dastur: dvigatel, murabbiy, yordamchi, tahlil, masalalar */
{
const $=s=>document.querySelector(s);

/* ---- Ko‘rinish: taxta va figura mavzulari ---- */
const BTHEMES=[['classic','Klassik'],['green','Yashil'],['blue','Ko‘k'],['ace','Ace'],['wood','Yog‘och'],['walnut','Yong‘oq'],['marble','Marmar'],['purple','Binafsha'],['coral','Marjon'],['ice','Muz'],['night','Tungi']];
const PSETS=[['cburnett','Klassik'],['merida','Merida'],['chessnut','Chessnut'],['fantasy','Fantaziya'],['celtic','Kelt'],['spatial','Hajmli'],['papercut','Qog‘oz'],['rhosgfx','O‘yinchoq'],['kiwen-suwi','Minimal']];
let VIS={bt:'classic',ps:'cburnett',snd:true,co:true,pre:true};
try{Object.assign(VIS,JSON.parse(localStorage.getItem('ace-vis')||'{}'))}catch(e){}
const psUrl=(set,c,p)=>`/pieces/${set}/${c}${p.toUpperCase()}.svg`;
function applyVis(){const r=document.documentElement;
  if(!BTHEMES.some(t=>t[0]===VIS.bt))VIS.bt='classic';if(!PSETS.some(t=>t[0]===VIS.ps))VIS.ps='cburnett';
  if(VIS.bt==='classic')delete r.dataset.bt;else r.dataset.bt=VIS.bt;
  if(VIS.co)r.removeAttribute('data-noco');else r.setAttribute('data-noco','');
  let css='';if(VIS.ps!=='cburnett')for(const c of'wb')for(const p of'kqrbnp')css+=`.${c}${p}{background-image:url(${psUrl(VIS.ps,c,p)})}`;
  document.getElementById('psStyle').textContent=css}
function saveVis(){try{localStorage.setItem('ace-vis',JSON.stringify(VIS))}catch(e){}applyVis();renderVis()}
function renderVis(){
  const P=['bk','bq','br','bb','bn','bp','wk','wq','wr','wb','wn','wp'];
  document.getElementById('visPrev').innerHTML=P.map((p,i)=>`<div class="sq ${(i+(i>5?1:0))%2?'d':'l'}"><span class="pc ${p}"></span></div>`).join('');
  document.getElementById('visBt').innerHTML=BTHEMES.map(([k,n])=>`<button class="vopt${VIS.bt===k?' on':''}" data-bt="${k}"><span class="vsw" data-th="${k}"><span class="sq l"></span><span class="sq d"></span><span class="sq d"></span><span class="sq l"></span></span>${n}</button>`).join('');
  document.getElementById('visPs').innerHTML=PSETS.map(([k,n])=>`<button class="vopt${VIS.ps===k?' on':''}" data-ps="${k}"><span class="vpc"><i style="background-image:url(${psUrl(k,'w','n')})"></i><i style="background-image:url(${psUrl(k,'b','k')})"></i></span>${n}</button>`).join('');
  document.getElementById('visSnd').checked=VIS.snd;document.getElementById('visCo').checked=VIS.co;document.getElementById('visPre').checked=VIS.pre!==false;for(const b of document.querySelectorAll('#visLang [data-lang]'))b.classList.toggle('on',b.dataset.lang===(window.ACE_LANG||'uz'))}
applyVis();
const GL={k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'};
const g=k=>GL[k]+'︎';
const pk=p=>(p===p.toUpperCase()?'w':'b')+p.toLowerCase();
const pimg=(c,k)=>`<i class="pi ${c}${k}"></i>`;
const isW=p=>p===p.toUpperCase();
const VAL={p:100,n:320,b:330,r:500,q:900,k:0};
const PST={
p:[0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],
n:[-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],
b:[-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],
r:[0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],
q:[-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],
k:[-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20],
ke:[-50,-40,-30,-20,-20,-30,-40,-50,-30,-20,-10,0,0,-10,-20,-30,-30,-10,20,30,30,20,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,20,30,30,20,-10,-30,-30,-30,0,0,0,0,-30,-30,-50,-30,-30,-30,-30,-30,-30,-50]};
const START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR';
function fromFen(f){const b=[];for(const ch of f){if(ch==='/')continue;if(/\d/.test(ch))for(let i=0;i<+ch;i++)b.push(null);else b.push(ch)}return{b,t:'w',c:{K:1,Q:1,k:1,q:1},ep:-1,hm:0,fm:1}}
const ND=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
const KD=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
const RD=[[-1,0],[1,0],[0,-1],[0,1]],BD=[[-1,-1],[-1,1],[1,-1],[1,1]],QD=RD.concat(BD);

function attacked(b,sq,byW){
  const r=sq>>3,f=sq&7,pr=byW?r+1:r-1,pp=byW?'P':'p';
  if(pr>=0&&pr<8){if(f>0&&b[pr*8+f-1]===pp)return true;if(f<7&&b[pr*8+f+1]===pp)return true}
  const N=byW?'N':'n',K=byW?'K':'k',R=byW?'R':'r',B=byW?'B':'b',Q=byW?'Q':'q';
  for(const[dr,df]of ND){const a=r+dr,c=f+df;if(a>=0&&a<8&&c>=0&&c<8&&b[a*8+c]===N)return true}
  for(const[dr,df]of KD){const a=r+dr,c=f+df;if(a>=0&&a<8&&c>=0&&c<8&&b[a*8+c]===K)return true}
  for(const[dr,df]of RD){let a=r+dr,c=f+df;while(a>=0&&a<8&&c>=0&&c<8){const p=b[a*8+c];if(p){if(p===R||p===Q)return true;break}a+=dr;c+=df}}
  for(const[dr,df]of BD){let a=r+dr,c=f+df;while(a>=0&&a<8&&c>=0&&c<8){const p=b[a*8+c];if(p){if(p===B||p===Q)return true;break}a+=dr;c+=df}}
  return false}

function gen(st){
  const b=st.b,w=st.t==='w',out=[];
  const add=(f,t,p,c)=>{const rr=t>>3;if((p==='P'||p==='p')&&(rr===0||rr===7)){for(const x of'qrbn')out.push({f,t,p,c,pr:x})}else out.push({f,t,p,c})};
  for(let i=0;i<64;i++){
    const p=b[i];if(!p||isW(p)!==w)continue;
    const r=i>>3,f=i&7,k=p.toLowerCase();
    if(k==='p'){
      const d=w?-1:1,r1=r+d;
      if(r1<0||r1>7)continue;
      if(!b[r1*8+f]){add(i,r1*8+f,p,null);const r2=r+2*d;if(r===(w?6:1)&&!b[r2*8+f])out.push({f:i,t:r2*8+f,p,c:null,dbl:1})}
      for(const df of[-1,1]){const c=f+df;if(c<0||c>7)continue;const j=r1*8+c,q=b[j];
        if(q&&isW(q)!==w)add(i,j,p,q);else if(!q&&j===st.ep)out.push({f:i,t:j,p,c:w?'p':'P',ep:1})}
      continue}
    if(k==='n'||k==='k'){
      for(const[dr,df]of k==='n'?ND:KD){const a=r+dr,c=f+df;if(a<0||a>7||c<0||c>7)continue;const j=a*8+c,q=b[j];if(!q||isW(q)!==w)out.push({f:i,t:j,p,c:q||null})}
      if(k==='k'){
        if(w&&i===60){
          if(st.c.K&&!b[61]&&!b[62]&&b[63]==='R'&&!attacked(b,60,false)&&!attacked(b,61,false)&&!attacked(b,62,false))out.push({f:60,t:62,p,c:null,cs:'K'});
          if(st.c.Q&&!b[59]&&!b[58]&&!b[57]&&b[56]==='R'&&!attacked(b,60,false)&&!attacked(b,59,false)&&!attacked(b,58,false))out.push({f:60,t:58,p,c:null,cs:'Q'})}
        if(!w&&i===4){
          if(st.c.k&&!b[5]&&!b[6]&&b[7]==='r'&&!attacked(b,4,true)&&!attacked(b,5,true)&&!attacked(b,6,true))out.push({f:4,t:6,p,c:null,cs:'K'});
          if(st.c.q&&!b[3]&&!b[2]&&!b[1]&&b[0]==='r'&&!attacked(b,4,true)&&!attacked(b,3,true)&&!attacked(b,2,true))out.push({f:4,t:2,p,c:null,cs:'Q'})}}
      continue}
    for(const[dr,df]of k==='r'?RD:k==='b'?BD:QD){
      let a=r+dr,c=f+df;
      while(a>=0&&a<8&&c>=0&&c<8){const j=a*8+c,q=b[j];if(!q)out.push({f:i,t:j,p,c:null});else{if(isW(q)!==w)out.push({f:i,t:j,p,c:q});break}a+=dr;c+=df}}
  }
  return out}

function make(st,m){
  const b=st.b.slice(),w=st.t==='w';
  b[m.f]=null;b[m.t]=m.pr?(w?m.pr.toUpperCase():m.pr):m.p;
  if(m.ep)b[m.t+(w?8:-8)]=null;
  if(m.cs==='K'){if(w){b[61]='R';b[63]=null}else{b[5]='r';b[7]=null}}
  if(m.cs==='Q'){if(w){b[59]='R';b[56]=null}else{b[3]='r';b[0]=null}}
  const c={...st.c};
  if(m.p==='K'){c.K=0;c.Q=0}if(m.p==='k'){c.k=0;c.q=0}
  for(const s of[m.f,m.t]){if(s===63)c.K=0;if(s===56)c.Q=0;if(s===7)c.k=0;if(s===0)c.q=0}
  return{b,t:w?'b':'w',c,ep:m.dbl?(m.f+m.t)>>1:-1,hm:(m.p==='P'||m.p==='p'||m.c)?0:st.hm+1,fm:st.fm+(w?0:1)}}
const kingSq=(b,w)=>b.indexOf(w?'K':'k');
const inCheck=st=>{const w=st.t==='w';return attacked(st.b,kingSq(st.b,w),!w)};
function legal(st){const w=st.t==='w';return gen(st).filter(m=>{const n=make(st,m);return!attacked(n.b,kingSq(n.b,w),!w)})}

function evalW(b){
  let s=0,heavy=0;
  for(const p of b)if(p&&p.toLowerCase()!=='p'&&p.toLowerCase()!=='k')heavy+=VAL[p.toLowerCase()];
  const kt=heavy<=2600?PST.ke:PST.k;
  for(let i=0;i<64;i++){const p=b[i];if(!p)continue;const k=p.toLowerCase(),t=k==='k'?kt:PST[k];
    if(isW(p))s+=VAL[k]+t[i];else s-=VAL[k]+t[i^56]}
  return s}

let nodes=0,deadline=Infinity;const STOP={};
function order(ms,first){
  for(const m of ms){m.s=(m.c?10*VAL[m.c.toLowerCase()]-VAL[m.p.toLowerCase()]+1000:0)+(m.pr==='q'?900:0);
    if(first&&m.f===first.f&&m.t===first.t&&m.pr===first.pr)m.s+=1e6}
  return ms.sort((a,b)=>b.s-a.s)}
function qs(st,a,bt,qd){
  if((++nodes&1023)===0&&Date.now()>deadline)throw STOP;
  const w=st.t==='w',sp=w?evalW(st.b):-evalW(st.b);
  if(sp>=bt||qd<=0)return sp;
  if(sp>a)a=sp;
  for(const m of order(gen(st).filter(m=>m.c||m.pr))){
    const n=make(st,m);if(attacked(n.b,kingSq(n.b,w),!w))continue;
    const v=-qs(n,-bt,-a,qd-1);if(v>=bt)return v;if(v>a)a=v}
  return a}
function nega(st,d,a,bt,ply){
  if((++nodes&1023)===0&&Date.now()>deadline)throw STOP;
  if(st.hm>=100)return 0;
  if(d<=0)return qs(st,a,bt,6);
  const w=st.t==='w';let any=0,best=-1e9;
  for(const m of order(gen(st))){
    const n=make(st,m);if(attacked(n.b,kingSq(n.b,w),!w))continue;any=1;
    const v=-nega(n,d-1,-bt,-a,ply+1);if(v>best)best=v;if(v>a)a=v;if(a>=bt)break}
  if(!any)return inCheck(st)?-100000+ply:0;
  return best}
function think(st,depth,noise,ms){
  const moves=legal(st);if(!moves.length)return null;
  deadline=Date.now()+ms;let bm=moves[0],bv=0,scored=null;
  try{
    for(let d=1;d<=depth;d++){
      order(moves,bm);const res=[];let cm=null,cv=-1e9;
      for(const m of moves){const n=make(st,m);
        const v=noise?-nega(n,d-1,-1e9,1e9,1):-nega(n,d-1,-1e9,-cv,1);
        res.push([m,v]);if(v>cv){cv=v;cm=m}}
      bm=cm;bv=cv;scored=res}
  }catch(e){if(e!==STOP)throw e}
  deadline=Infinity;
  if(noise&&scored){let pick=scored[0],pv=-1e9;for(const x of scored){const y=x[1]+Math.random()*noise;if(y>pv){pv=y;pick=x}}return{m:pick[0],v:pick[1],best:bm,bv}}
  return{m:bm,v:bv,best:bm,bv}}

const FL='abcdefgh',sqn=i=>FL[i&7]+(8-(i>>3));
function san(st,m,moves){
  let s;
  if(m.cs)s=m.cs==='K'?'O-O':'O-O-O';
  else{const k=m.p.toUpperCase();
    if(k==='P'){s=(m.c?FL[m.f&7]+'x':'')+sqn(m.t)+(m.pr?'='+m.pr.toUpperCase():'')}
    else{s=k;const amb=moves.filter(o=>o.p===m.p&&o.t===m.t&&o.f!==m.f);
      if(amb.length){const sf=amb.some(o=>(o.f&7)===(m.f&7)),sr=amb.some(o=>(o.f>>3)===(m.f>>3));s+=!sf?FL[m.f&7]:!sr?String(8-(m.f>>3)):sqn(m.f)}
      s+=(m.c?'x':'')+sqn(m.t)}}
  const n=make(st,m);if(inCheck(n))s+=legal(n).length?'+':'#';
  return s}
const fig=(s,w)=>s.replace(/^[KQRBN]/,x=>pimg('w',x.toLowerCase())).replace(/=([QRBN])/,(_,x)=>'='+pimg('w',x.toLowerCase()));
const key=st=>st.b.map(p=>p||'.').join('')+st.t+(st.c.K?1:0)+(st.c.Q?1:0)+(st.c.k?1:0)+(st.c.q?1:0)+st.ep;

const LEVELS=[
 {n:'Yangi boshlovchi',r:100,d:'Endi o‘rganayotganlar uchun. Ko‘p xato qiladi.',depth:1,noise:450,rand:.35,ms:300},
 {n:'Boshlang‘ich',r:400,d:'Oddiy tuzoqlarni ko‘radi, lekin adashadi.',depth:1,noise:140,rand:.08,ms:400},
 {n:'Havaskor',r:700,d:'Ikki yurish oldinni hisoblaydi.',depth:2,noise:60,rand:0,ms:900},
 {n:'O‘rta',r:1000,d:'Taktikani yaxshi biladi.',depth:3,noise:20,rand:0,ms:1800},
 {n:'Kuchli',r:1400,d:'Stockfish 1400 kuchida — odamga o‘xshab o‘ynaydi.',depth:5,noise:0,rand:0,ms:2600,elo:1400},
 {n:'Tajribali',r:1700,d:'Stockfish 1700 kuchida — klub o‘yinchisi darajasi.',depth:5,noise:0,rand:0,ms:2600,elo:1700},
 {n:'Usta',r:2000,d:'Stockfish 2000 kuchida — sport ustasi darajasi.',depth:5,noise:0,rand:0,ms:2600,elo:2000},
 {n:'Xalqaro usta',r:2400,d:'Stockfish 2400 kuchida — juda kuchli raqib.',depth:5,noise:0,rand:0,ms:2600,elo:2400},
 {n:'Grossmeyster',r:3000,d:'Stockfish 19 to‘liq kuchda — yutish deyarli imkonsiz.',depth:5,noise:0,rand:0,ms:2600,sf:20}];

/* ---- FEN / UCI ---- */
function toFen(st){
  let s='';for(let r=0;r<8;r++){let e=0;for(let f=0;f<8;f++){const p=st.b[r*8+f];if(!p)e++;else{if(e){s+=e;e=0}s+=p}}if(e)s+=e;if(r<7)s+='/'}
  const c=(st.c.K?'K':'')+(st.c.Q?'Q':'')+(st.c.k?'k':'')+(st.c.q?'q':'')||'-';
  return `${s} ${st.t} ${c} ${st.ep>=0?sqn(st.ep):'-'} ${st.hm} ${st.fm}`}
const uciOf=m=>sqn(m.f)+sqn(m.t)+(m.pr||'');
const fromUci=(st,u)=>legal(st).find(m=>uciOf(m)===u)||null;

/* ---- Stockfish (Web Worker) ---- */
const SF={w:null,ok:false,busy:Promise.resolve(),cb:null};
try{
  SF.w=new Worker('stockfish-19-lite-single.js');
  SF.w.onmessage=e=>{const l=String(e.data);if(l==='uciok')SF.ok=true;if(SF.cb)SF.cb(l)};
  SF.w.onerror=()=>{SF.ok=false};
  SF.w.postMessage('uci');
}catch(e){SF.w=null}
// Natija: {best, pv:[uci], cp|mate} — yurish navbatidagi tomon nuqtai nazaridan
function sfMulti(fen,n,movetime){
  const job=SF.busy.then(()=>new Promise(res=>{
    if(!SF.w||!SF.ok){res(null);return}
    const byD={};let lastD=0;
    const done=()=>{SF.cb=null;SF.w.postMessage('setoption name MultiPV value 1');
      const ds=Object.keys(byD).map(Number).sort((a,b)=>b-a);
      for(const d of ds)if(Object.keys(byD[d]).length>=n){res({d,lines:Object.values(byD[d])});return}
      res(null)};
    const to=setTimeout(done,movetime+8000);
    SF.cb=l=>{
      if(l.startsWith('info')&&l.includes(' multipv ')&&l.includes(' pv ')&&!/ (upper|lower)bound/.test(l)){
        const t=l.split(' '),d=+t[t.indexOf('depth')+1],k=+t[t.indexOf('multipv')+1],i=t.indexOf('score');
        const v=t[i+1]==='mate'?(+t[i+2]>0?100000-+t[i+2]:-100000-+t[i+2]):+t[i+2];
        (byD[d]=byD[d]||{})[k]={u:t[t.indexOf('pv')+1],v,pv:t.slice(t.indexOf('pv')+1,t.indexOf('pv')+9)};lastD=d}
      else if(l.startsWith('bestmove')){clearTimeout(to);done()}};
    SF.w.postMessage('setoption name UCI_LimitStrength value false');
    SF.w.postMessage('setoption name Skill Level value 20');
    SF.w.postMessage('setoption name MultiPV value '+n);
    SF.w.postMessage('position fen '+fen);
    SF.w.postMessage('go movetime '+movetime)}));
  SF.busy=job.catch(()=>{});return job}
function sfGo(fen,{movetime=500,depth=14,skill=20,elo=0}={}){
  const job=SF.busy.then(()=>new Promise(res=>{
    if(!SF.w||!SF.ok){res(null);return}
    let last=null;const to=setTimeout(()=>{SF.cb=null;res(last&&last.best?last:null)},movetime+8000);
    SF.cb=l=>{
      if(l.startsWith('info')&&l.includes(' score ')&&l.includes(' pv ')){
        const bound=/ (upper|lower)bound/.test(l);const t=l.split(' ');const i=t.indexOf('score');
        const sc=t[i+1]==='mate'?{mate:+t[i+2]}:{cp:+t[i+2]};
        if(!bound||!last)last={...sc,pv:t.slice(t.indexOf('pv')+1)}}
      else if(l.startsWith('bestmove')){clearTimeout(to);SF.cb=null;const b=l.split(' ')[1];
        res(b&&b!=='(none)'?{...(last||{cp:0,pv:[]}),best:b}:null)}};
    if(elo){SF.w.postMessage('setoption name UCI_LimitStrength value true');SF.w.postMessage('setoption name UCI_Elo value '+Math.max(1320,Math.min(3190,elo)))}
    else{SF.w.postMessage('setoption name UCI_LimitStrength value false');SF.w.postMessage('setoption name Skill Level value '+skill)}
    SF.w.postMessage('position fen '+fen);
    SF.w.postMessage(`go depth ${depth} movetime ${movetime}`)}));
  SF.busy=job.catch(()=>{});return job}
const COACH='Murabbiy Kamola';
const TCS=[['Vaqtsiz',null,0,0],['Bullet','1+0',60,0],['Blits','3+2',180,2],['Blits','5+0',300,0],['Rapid','10+0',600,0],['Rapid','15+10',900,10]];

let saved={};try{saved=JSON.parse(localStorage.getItem('farzin')||'{}')}catch(e){}
const G={tcI:0,tc:null,clock:{w:0,b:0},clockOn:false,turnStart:0,gid:0,st:fromFen(START),hist:[],sans:[],moves:[],keys:{},view:0,rv:null,me:'w',pick:saved.c||'w',level:saved.l??1,flip:false,sel:-1,legal:[],last:null,over:null,busy:false,hint:null,before:null,bestSan:'',phase:'setup'};
if(typeof saved.t==='number')G.tcI=saved.t;
G.mode=saved.m==='guide'?'guide':'coach';G.gview=saved.gv==='top'?'top':'all';G.gopen=saved.go===true;G.gretry=saved.gr!==false;G.eye=0;G.pend=null;G.fix=null;G.gs=null;G.guide=false;G.map=null;
const store=()=>{try{localStorage.setItem('farzin',JSON.stringify({c:G.pick,l:G.level,t:G.tcI,m:G.mode,gv:G.gview,go:G.gopen,gr:G.gretry}))}catch(e){}};
const pickR=a=>a[Math.floor(Math.random()*a.length)];

const B=$('#board'),promo=$('#promo');
new ResizeObserver(()=>B.style.setProperty('--sq',B.clientWidth/8+'px')).observe(B);

function say(t,cls){const m=$('#msg');m.textContent=t;m.className='bubble'+(cls?' '+cls:'')}

function captured(){
  const cnt={P:0,N:0,B:0,R:0,Q:0,p:0,n:0,b:0,r:0,q:0};for(const p of G.st.b)if(p&&cnt[p]!==undefined)cnt[p]++;
  const full={p:8,n:2,b:2,r:2,q:1},res={w:'',b:''};let mat=0;
  for(const k of'qrbnp'){
    const lw=Math.max(0,full[k]-cnt[k.toUpperCase()]),lb=Math.max(0,full[k]-cnt[k]);
    res.b+=pimg('w',k).repeat(lw);res.w+=pimg('b',k).repeat(lb);
    mat+=(cnt[k.toUpperCase()]-cnt[k])*({p:1,n:3,b:3,r:5,q:9}[k])}
  return{res,mat}}

function bar(col){
  const lv=curLv(),mine=col===G.me,{res,mat}=captured();
  const adv=col==='w'?mat:-mat;
  const pz=G.phase==='puzzle'||G.phase==='learn';
  if(G.phase==='learn')return `<div class="av ${mine?'me':'bot'}">${pimg(mine?'w':'b',mine?'k':'n')}</div><div><div class="who"><b>${mine?'Siz':'Ace Chess darsi'}</b></div></div>`;
  if(G.phase==='train'&&window.TRAIN)return `<div class="av ${mine?'me':'bot'}">${pimg(col,mine?'k':'n')}</div><div><div class="who"><b>${window.TRAIN.who(col)}</b></div></div>`;
  if(G.phase==='online'&&window.FZ.on){const o=window.FZ.on.bar(col);return `<div class="av ${mine?'me':'bot'}">${pimg(mine?'w':'b',mine?'k':'n')}</div><div><div class="who">${o.name}</div><div class="cap">${res[col]}${adv>0?`<i>+${adv}</i>`:''}</div></div>${o.clk}`}
  const name=pz?(mine?`<b>Siz</b><span>(${P.rating})</span>`:`<b>Lichess masalasi</b><span>(${P.cur?P.cur.r:'…'})</span>`):mine?'<b>Siz</b>':`<b>${COACH}</b><span>(${lv.r})</span>`;
  return `<div class="av ${mine?'me':'bot'}">${pimg(mine?'w':'b',mine?'k':'n')}</div>
  <div><div class="who">${name}</div><div class="cap">${pz?'':res[col]+(adv>0?`<i>+${adv}</i>`:'')}</div></div>
  ${mine?'':`<div class="think${G.busy&&!G.pend?' on':''}">o‘ylayapti…</div>`}${G.phase==='game'&&G.tc?`<div class="clk" id="clk-${col}">${fmtClk(remain(col))}</div>`:''}`}

const CLS={best:['Eng yaxshi','★','#4fae6f'],exc:['A’lo','!','#7dbb4c'],good:['Yaxshi','✓','#8f9f62'],inac:['Noaniqlik','?!','#e2b02a'],mist:['Xato','?','#ec8030'],blun:['Qo‘pol xato','??','#de3f2c']};
function arrowsSvg(list){
  const P=i=>{const x=i&7,y=i>>3;return G.flip?[7-x+.5,7-y+.5]:[x+.5,y+.5]};
  let o='';
  for(const a of list){const[x1,y1]=P(a.f),[x2,y2]=P(a.t);const L=Math.hypot(x2-x1,y2-y1)||1,ux=(x2-x1)/L,uy=(y2-y1)/L,hl=a.w*2.1,hw=a.w*1.55,ex=x2-ux*hl,ey=y2-uy*hl,sx=x1+ux*.22,sy=y1+uy*.22;
    o+=`<g opacity="${a.op}"><line x1="${sx}" y1="${sy}" x2="${ex}" y2="${ey}" stroke="${a.col}" stroke-width="${a.w}" stroke-linecap="${a.dash?'butt':'round'}"${a.dash?` stroke-dasharray="${a.w*1.6} ${a.w*1.1}"`:''}/><polygon points="${x2},${y2} ${ex-uy*hw},${ey+ux*hw} ${ex+uy*hw},${ey-ux*hw}" fill="${a.col}"/></g>`}
  return `<svg class="arrow" viewBox="0 0 8 8">${o}</svg>`}
function arrowSvg(u,col){
  const fx=FL.indexOf(u[0]),fy=8-+u[1],tx=FL.indexOf(u[2]),ty=8-+u[3];
  const P=(x,y)=>G.flip?[7-x+.5,7-y+.5]:[x+.5,y+.5];const[a,b]=P(fx,fy),[c,d]=P(tx,ty);
  const L=Math.hypot(c-a,d-b)||1,ux=(c-a)/L,uy=(d-b)/L,e=c-ux*.42,f=d-uy*.42,hw=.3;
  return `<svg class="arrow" viewBox="0 0 8 8"><line x1="${a}" y1="${b}" x2="${e}" y2="${f}" stroke="${col}" stroke-width=".2" stroke-linecap="round" opacity=".85"/><polygon points="${c},${d} ${e-uy*hw},${f+ux*hw} ${e+uy*hw},${f-ux*hw}" fill="${col}" opacity=".85"/></svg>`}

function render(){
  const rv=G.phase==='review'&&G.rv;
  const st=rv?G.rv.pos[G.view]:G.st,last=rv?(G.view?G.rv.moves[G.view-1]:null):G.last;
  const chk=G.phase!=='setup'&&inCheck(st)?kingSq(st.b,st.t==='w'):-1;
  const tg=(!rv||G.fix)&&G.sel>=0?G.legal.filter(m=>m.f===G.sel):[];
  const bc=rv&&G.view?G.rv.cls[G.view-1]:null;
  const GM=!rv&&G.phase==='game'&&G.guide&&G.map&&!G.over&&G.st.t===G.me&&G.map.key===G.moves.length?G.map:null;
  const eff=GM?(G.gopen?3:G.eye):0,gsel=GM&&eff>=3&&G.sel>=0?GM.list.filter(x=>x.m.f===G.sel):null;
  let h='';
  for(let k=0;k<64;k++){
    const i=G.flip?63-k:k,r=i>>3,f=i&7;
    let cl='sq '+((r+f)%2===0?'l':'d');
    if(last&&(i===last.f||i===last.t))cl+=' last';
    if((!rv||G.fix)&&i===G.sel)cl+=' sel';if(!rv&&G.pre&&(i===G.pre.f||i===G.pre.t))cl+=' pre';if(!rv&&i===G.psel)cl+=' sel';
    if(!rv&&G.hint&&(i===G.hint.f||i===G.hint.t))cl+=' hint';
    if(i===chk)cl+=' chk';
    const t=tg.find(m=>m.t===i);if(t&&!gsel&&!(GM&&eff>=3&&G.gview==='all'))cl+=' tg'+(st.b[i]||t.ep?' cp':'');
    const p=st.b[i];
    const co=(k%8===0?`<span class="rk">${8-r}</span>`:'')+(k>=56?`<span class="fl">${FL[f]}</span>`:'');
    const bd=bc&&last&&i===last.t?`<span class="badge" style="background:${CLS[bc][2]}">${CLS[bc][1]}</span>`:'';
    let gx='';
    if(G.phase==='learn'&&window.LEARN)gx+=window.LEARN.mark(i);
    if(G.phase==='train'&&window.TRAIN)gx+=window.TRAIN.mark(i);
    if(GM){
      if(eff>=1&&GM.hang.has(i))gx+='<span class="gh"></span>';
      if(eff===2&&GM.top[0]&&i===GM.top[0].m.f)gx+='<span class="gpk"></span>';
      if(eff<3){}
      else if(gsel){const c=gsel.filter(x=>x.m.t===i);if(c.length){const k=Math.min(...c.map(x=>x.cls));gx+=p||c[0].m.ep?`<span class="gr c${k}"></span>`:`<span class="gd big c${k}"></span>`}}
      else if(G.gview==='all'){
        if(GM.to[i]!=null)gx+=p||GM.ep===i?`<span class="gr c${GM.to[i]}"></span>`:`<span class="gd c${GM.to[i]}"></span>`;
        if(GM.from[i]!=null)gx+=`<span class="gb c${GM.from[i]}"></span>`}}
    h+=`<div class="${cl}" data-i="${i}">${co}${gx}${p?`<span class="pc ${pk(p)}"></span>`:''}${bd}</div>`}
  B.innerHTML=h;B.appendChild(promo);
  if(rv&&G.fix&&G.fix.arrow)B.insertAdjacentHTML('beforeend',arrowsSvg([{...G.fix.arrow,w:.19,op:.9}]));
  if(rv&&!G.fix&&bc&&bc!=='best'){const pa=G.rv.an[G.view-1];if(pa&&pa.best)B.insertAdjacentHTML('beforeend',arrowSvg(pa.best,'#3fb7a8'))}
  if(GM&&!gsel){const A=[];
    if(eff>=1)for(const t of GM.threats)A.push({f:t[0],t:t[1],col:'#e2412b',w:.13,op:.85,dash:1});
    if(eff>=3)GM.top.forEach((x,j)=>A.push({f:x.m.f,t:x.m.t,col:j?['#19b05a','#a5d13a','#f3c42c','#e2412b'][x.cls]:'#19b05a',w:j?.12:.21,op:j?.6:.88}));
    if(A.length)B.insertAdjacentHTML('beforeend',arrowsSvg(A))}
  if(G.phase==='learn'&&window.LEARN){const A=window.LEARN.arrows();if(A.length)B.insertAdjacentHTML('beforeend',arrowsSvg(A))}
  if(G.phase==='train'&&window.TRAIN){const A=window.TRAIN.arrows();if(A.length)B.insertAdjacentHTML('beforeend',arrowsSvg(A))}
  if(G.phase==='game'){const gb=$('#gbox');gb.hidden=!G.guide;
    if(G.guide){for(const b of document.querySelectorAll('#gseg button'))b.classList.toggle('on',b.dataset.v===G.gview);
      $('#gRetry').checked=G.gretry;$('#gOpen').checked=G.gopen;$('#gInfo').innerHTML=guideInfo();
      const e=G.gopen?3:G.eye,my=!G.over&&!G.pend&&G.st.t===G.me&&!G.busy;
      $('#eyeN').textContent=e+'/3';$('#eyeBtn').disabled=!my||e>=3;document.querySelector('.geye').style.display=G.gopen||G.pend?'none':'';
      document.querySelectorAll('#gSteps i').forEach((x,k)=>x.classList.toggle('on',k<e))}}
  const bottom=G.flip?'b':'w',top=bottom==='w'?'b':'w';
  $('#topBar').innerHTML=bar(top);$('#botBar').innerHTML=bar(bottom);
  if(G.phase==='game'){
    let mh='';const s=G.sans;
    for(let j=0;j<s.length;j+=2){const o=(j/2)%2?' o':'';
      mh+=`<div class="n${o}">${j/2+1}.</div><div class="${o}${j===s.length-1?' cur':''}">${fig(s[j])}</div><div class="${o}${j+1===s.length-1?' cur':''}">${s[j+1]?fig(s[j+1]):''}</div>`}
    const mv=$('#moves');mv.innerHTML=mh||'<div class="empty" style="grid-column:1/-1">Hali yurish yo‘q.</div>';
    const sc=$('#game');sc.scrollTop=sc.scrollHeight;mv.scrollLeft=mv.scrollWidth;
    const canUndo=!G.tc&&!G.busy&&G.hist.some(x=>x.st.t===G.me);
    $('#undoBtn').disabled=!canUndo;$('#hintBtn').disabled=G.busy||!!G.over||G.st.t!==G.me;
    $('#resignL').textContent=G.over?'Tahlil':'Taslim';
    $('#hintBtn').lastChild.textContent=G.guide?'Ishora '+(G.gopen?3:G.eye)+'/3':'Maslahat';if(G.guide)$('#hintBtn').disabled=G.gopen||G.busy||!!G.over||!!G.pend||G.st.t!==G.me||G.eye>=3}
  if(rv)renderReview();
  if(G.phase==='puzzle')renderPuzzle();
  if(G.phase==='learn'&&window.LEARN)window.LEARN.panel();
  if(G.phase==='train'&&window.TRAIN)window.TRAIN.panel();
  if(G.phase==='game')saveGame();
  if(G.phase==='online'&&window.FZ.on)window.FZ.on.render();
}

function renderSetup(){
  for(const b of document.querySelectorAll('#gmode button'))b.classList.toggle('on',b.dataset.g===G.mode);
  $('#tcs').innerHTML=TCS.map(([n,l],i)=>`<button data-t="${i}" class="${i===G.tcI?'on':''}">${l||'∞'}<span>${n}</span></button>`).join('');
  $('#levels').innerHTML=LEVELS.map((l,i)=>`<button class="lv${i===G.level?' on':''}" data-l="${i}"><b>${l.n}<em>(${l.r})</em></b><span>${l.d}</span></button>`).join('');
  for(const b of document.querySelectorAll('#asBox button'))b.classList.toggle('on',b.dataset.c===G.pick);renderGHist()}
$('#levels').addEventListener('click',e=>{const b=e.target.closest('.lv');if(!b)return;G.level=+b.dataset.l;store();renderSetup();render()});
$('#gmode').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;G.mode=b.dataset.g;store();renderSetup()});
$('#gseg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;G.gview=b.dataset.v;store();render()});
$('#gRetry').onchange=e=>{G.gretry=e.target.checked;store();render()};
$('#gOpen').onchange=e=>{G.gopen=e.target.checked;store();render()};
$('#eyeBtn').onclick=()=>eyePress();
$('#gInfo').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;if(b.dataset.a==='retry')gRetry();else gContinue()});
$('#tcs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;G.tcI=+b.dataset.t;store();renderSetup()});
$('#asBox').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;G.pick=b.dataset.c;store();renderSetup()});

let ac;function snd(cap){if(!VIS.snd)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();
  const o=ac.createOscillator(),gn=ac.createGain(),t=ac.currentTime;o.type='triangle';o.frequency.setValueAtTime(cap?260:520,t);o.frequency.exponentialRampToValueAtTime(cap?120:300,t+.08);
  gn.gain.setValueAtTime(.22,t);gn.gain.exponentialRampToValueAtTime(.001,t+.12);o.connect(gn).connect(ac.destination);o.start(t);o.stop(t+.13)}catch(e){}}

function setPhase(p){if(G.phase!==p)try{scrollTo(0,0)}catch(e){}const prev=G.phase;G.phase=p;G.pre=null;G.psel=-1;
  for(const[id,ph]of[['#setup','setup'],['#playBtn','setup'],['#game','game'],['#ctl','game'],['#review','review'],['#rnav','review'],['#puzzle','puzzle'],['#pctl','puzzle'],['#online','online'],['#octl','online'],['#profilePage','profile'],['#leaderPage','leader'],['#learn','learn'],['#lctl','learn'],['#train','train'],['#tctl','train']])$(id).hidden=p!==ph;
  document.querySelector('.app').classList.toggle('prof',p==='profile'||p==='leader');
  if(prev==='game'&&p!=='game')clearGame();
  if(prev==='review'&&p!=='review'&&G.fix)fixEnd(true);
  if(prev==='puzzle'&&p!=='puzzle'){try{if(P.rush&&!P.rush.over){P.rush.over=true;clearInterval(P.rushT);clearTimeout(P.timer)}}catch(e){}}
  const md=p==='puzzle'?'puzzle':p==='profile'?'profile':p==='leader'?'leader':p==='learn'?'learn':p==='train'?'train':p==='online'||(p==='review'&&G.fromOnline)?'online':'play';
  for(const b of document.querySelectorAll('.nav[data-mode]'))b.classList.toggle('on',b.dataset.mode===md);
  for(const b of document.querySelectorAll('.qnav [data-q]'))b.classList.toggle('on',b.dataset.q===md);
  $('#ebar').classList.toggle('on',p==='review');if(p!=='review')G.rv=null;
  $('#title').textContent=p==='setup'?'Murabbiy bilan o‘ynash':p==='game'?G.custom?`Mashq · ${G.custom.title}`:`${G.guide?'Yordamchi':'O‘yin'} · ${LEVELS[G.level].n}${G.tc?' · '+G.tc.label:''}`:p==='puzzle'?'Masalalar':p==='online'?'Onlayn o‘yin':p==='learn'?'O‘rganish':p==='train'?'Mashg‘ulot':'O‘yin tahlili'}
function toSetup(){G.fromOnline=false;G.pend=null;try{renderGHist()}catch(e){}clearTimeout(P.timer);setPhase('setup');G.me='w';G.flip=false;G.st=fromFen(START);G.last=null;G.over=null;G.hint=null;G.sel=-1;G.busy=false;G.gid++;say('Darajani va rangni tanlang, keyin “O‘ynash” tugmasini bosing.');render()}

/* ---- Yordamchi rejim: har bir yurishni baholash ---- */
const GCL=['a’lo','yaxshi','shubhali','xavfli'];
function scoreAll(st,depth,ms){
  const mv=legal(st),out=[];deadline=Date.now()+ms;
  try{for(const m of order(mv)){out.push({m,v:-nega(make(st,m),depth-1,-1e9,1e9,1)})}}catch(e){if(e!==STOP)throw e}
  deadline=Infinity;
  return out.length===mv.length?out:null}
function dangers(st){
  const w=st.t==='w',b=st.b,om=gen({...st,t:w?'b':'w',ep:-1}),at={};
  for(const m of om)if(m.c&&isW(m.c)===w&&m.c.toLowerCase()!=='k'){const v=m.p.toLowerCase()==='k'?2000:VAL[m.p.toLowerCase()];if(!at[m.t]||v<at[m.t].v)at[m.t]={v,f:m.f}}
  const hang=new Set(),th=[];
  for(const sq in at){const i=+sq,p=b[i],pv=VAL[p.toLowerCase()],def=attacked(b,i,w),a=at[sq];
    if(a.v===2000&&def)continue;
    if(!def||a.v<pv){hang.add(i);th.push({f:a.f,t:i,g:def?pv-a.v:pv})}}
  th.sort((x,y)=>y.g-x.g);
  return{hang,threats:th.slice(0,2).map(x=>[x.f,x.t])}}
function why(st,m,hang){
  const n=make(st,m),k=m.p.toLowerCase(),w=st.t==='w',p=[];
  if(inCheck(n)&&!legal(n).length)return 'mot qiladi!';
  if(m.cs)p.push('shohni rokirovka bilan xavfsiz joyga oladi');
  if(m.c)p.push(`${ACC[m.c.toLowerCase()]} urib oladi`);
  if(m.pr)p.push('piyodani farzinga aylantiradi');
  if(inCheck(n))p.push('shoh beradi');
  if(hang.has(m.f)&&!dangers({...n,t:st.t}).hang.has(m.t))p.push(`xavf ostidagi ${ACC[k]} qutqaradi`);
  if(!p.length){
    if((k==='n'||k==='b')&&(m.f>>3)===(w?7:0))p.push('figurani o‘yinga chiqaradi');
    else if(k==='p'&&[27,28,35,36].includes(m.t))p.push('markazni egallaydi');
    else if(dangers({...n,t:st.t}).hang.size<hang.size)p.push('xavfni bartaraf etadi');
    else p.push('pozitsiyani mustahkamlaydi')}
  return p.join(', ')}
function buildMap(st,list,src){
  const best=Math.max(...list.map(x=>x.v));
  for(const x of list){const l=Math.max(0,best-x.v);x.loss=l;x.cls=l<=25?0:l<=80?1:l<=200?2:3}
  list.sort((a,b)=>b.v-a.v);
  const to={},from={};
  for(const x of list){if(to[x.m.t]==null||x.cls<to[x.m.t])to[x.m.t]=x.cls;if(from[x.m.f]==null||x.cls<from[x.m.f])from[x.m.f]=x.cls}
  const top=[],seen=new Set();for(const x of list){const k=x.m.f*64+x.m.t;if(seen.has(k))continue;seen.add(k);top.push(x);if(top.length===3)break}
  const d=dangers(st),bm=list[0].m;
  return{list,to,from,top,hang:d.hang,threats:d.threats,ep:st.ep,src,key:G.moves.length,bestSan:san(st,bm,legal(st)),bestWhy:why(st,bm,d.hang),cnt:[0,1,2,3].map(c=>list.filter(x=>x.cls===c).length)}}
function guideCompute(){
  const st=G.st,key0=G.moves.length,gid=G.gid;
  if(!G.legal.length)return;
  const stale=()=>G.gid!==gid||G.moves.length!==key0||G.phase!=='game'||G.over;
  const q=scoreAll(st,2,800);if(q)G.map=buildMap(st,q,'dvigatel, 2 yurish chuqurlik');
  setTimeout(()=>{if(stale())return;
    const r=scoreAll(st,3,G.tc?500:1200);if(r){G.map=buildMap(st,r,'dvigatel, 3 yurish chuqurlik');render()}
    if(SF.ok)guideSF(st,stale)},30)}
// Stockfish 19 to‘liq kuchda: avval eng yaxshi 3 yurish chuqur, keyin barcha yurishlar baholanadi
function gTime(base){return G.tc?Math.max(300,Math.min(base,remain(G.me)/40)):base}
function mergeMap(st,top,all,src){
  const B=top[0].v,low=top[top.length-1].v,prev=G.map&&G.map.list||[],pb=prev.length?Math.max(...prev.map(x=>x.v)):0;
  const deep={};for(const l of top)deep[l.u]=l.v;
  const list=G.legal.map(m=>{const u=uciOf(m);
    if(deep[u]!=null)return{m,v:deep[u]};
    let v=all&&all[u]!=null?all[u]:null;
    if(v==null){const p=prev.find(x=>uciOf(x.m)===u);v=p?B-(pb-p.v):low-300}
    return{m,v:Math.min(v,low-1)}});
  return buildMap(st,list,src)}
function guideSF(st,stale){
  const n=G.legal.length,k=Math.min(3,n),fen=toFen(st);
  SF.guide=true;
  sfMulti(fen,k,gTime(2500)).then(x=>{
    if(stale()){SF.guide=false;return}
    if(!x){SF.guide=false;return}
    const top=x.lines.slice().sort((a,b)=>b.v-a.v);
    G.map=mergeMap(st,top,null,`Stockfish 19, ${x.d} yurish chuqurlik · qolganlari hisoblanmoqda…`);G.map.sfTop=top;G.map.sfD=x.d;render();
    if(n<=k){G.map.src=`Stockfish 19, ${x.d} yurish chuqurlik`;SF.guide=false;render();return}
    sfMulti(fen,n,gTime(2000)).then(y=>{
      SF.guide=false;
      if(stale()||!G.map)return;
      let all=null;
      if(y&&y.d>=4){all={};for(const l of y.lines)all[l.u]=l.v}
      G.map=mergeMap(st,top,all,`Stockfish 19 · eng yaxshilari ${x.d}, qolganlari ${y?y.d:'-'} yurish chuqurlik`);G.map.sfTop=top;G.map.sfD=x.d;render()})})}
const PNAME={p:'Piyoda',n:'Ot',b:'Fil',r:'Ruh',q:'Farzin',k:'Shoh'};
function newGs(){return{n:0,top3:0,best:0,eye:0,eyeMv:0,retry:0,c:{best:0,exc:0,good:0,inac:0,mist:0,blun:0}}}
function eyePress(){
  if(!G.guide||G.gopen||G.over||G.pend||G.busy||G.st.t!==G.me||G.eye>=3)return;
  G.eye++;if(G.gs)G.gs.eye++;G.sel=-1;render()}
function guideInfo(){
  const M=G.map;
  if(G.pend)return G.pend.html;
  if(G.over)return '';
  if(G.st.t!==G.me)return '<small>Raqib o‘ylayapti…</small>';
  const eff=G.gopen?3:G.eye;
  const src=M&&M.sfTop?`<small>${M.src}</small>`:'<small><span class="spin"></span>Stockfish hisoblayapti…</small>';
  if(eff===0)return `<b>O‘zingiz o‘ylang.</b> Qaysi figurangiz xavf ostida? Raqib nimaga tahdid qilyapti? Eng kuchli yurish qaysi? Yordam kerak bo‘lsa “Ishora”ni bosing.${src}`;
  if(!M)return '<small><span class="spin"></span>Yurishlar baholanmoqda…</small>';
  if(eff===1){
    const hs=[...M.hang].map(i=>pimg(G.me,G.st.b[i].toLowerCase())+sqn(i));
    const th=M.threats.map(([f,t])=>`${PNAME[G.st.b[f].toLowerCase()]} ${sqn(f)} → ${sqn(t)}`);
    return `<b>1-ishora — xavflar.</b> `+(hs.length?`Xavf ostida: ${hs.join(', ')} (qizil katak). `:'Hozir hech bir figurangiz xavf ostida emas. ')+
      (th.length?`Raqib tahdidi: ${th.join(', ')} (qizil uzuq strelka).`:'Raqibda aniq tahdid yo‘q — o‘z rejangizni tuzing.')+src}
  if(eff===2&&M.top[0]){const b=M.top[0].m;
    return `<b>2-ishora:</b> ${pimg(G.me,G.st.b[b.f].toLowerCase())} <b>${PNAME[G.st.b[b.f].toLowerCase()]} ${sqn(b.f)}</b> bilan yuring (oltin halqa). Qayerga yurishni o‘zingiz toping.${src}`}
  const sel=G.sel>=0?M.list.filter(x=>x.m.f===G.sel):null;
  if(sel&&sel.length){const b=sel[0];return `Bu figuraning eng yaxshi yurishi: <b>${san(G.st,b.m,G.legal)}</b> (${GCL[b.cls]}) — ${why(G.st,b.m,M.hang)}.<small>${sel.length} ta yurish: ${[0,1,2,3].map(c=>[c,sel.filter(x=>x.cls===c).length]).filter(x=>x[1]).map(x=>`${x[1]} ${GCL[x[0]]}`).join(', ')}.</small>`}
  const hn=M.hang.size?` Xavf ostida: ${[...M.hang].map(i=>pimg(G.me,G.st.b[i].toLowerCase())+sqn(i)).join(', ')}.`:'';
  return `Eng yaxshi yurish: <b>${M.bestSan}</b> — ${M.bestWhy}.${hn}<small>${M.list.length} ta mumkin yurish: ${M.cnt[0]} a’lo, ${M.cnt[1]} yaxshi, ${M.cnt[2]} shubhali, ${M.cnt[3]} xavfli · ${M.src}</small>`}

/* ---- Murabbiy bilan o‘yinni saqlash va davom ettirish ---- */
const SAVEK='farzin-game';
function clearGame(){try{localStorage.removeItem(SAVEK)}catch(e){}}
function saveGame(){
  if(G.phase!=='game')return;
  if(G.over){clearGame();return}
  try{localStorage.setItem(SAVEK,JSON.stringify({v:1,f0:G.f0||START,cu:G.custom||null,mv:G.moves.map(uciOf),me:G.me,lv:G.level,tcI:G.tcI,tc:G.tc,clock:{w:remain('w'),b:remain('b')},on:G.clockOn,flip:G.flip,g:G.guide,gs:G.gs,at:Date.now()}))}catch(e){}}
function restoreGame(){
  let d=null;try{d=JSON.parse(localStorage.getItem(SAVEK)||'null')}catch(e){}
  if(!d||d.v!==1||!Array.isArray(d.mv))return false;
  G.custom=d.cu||null;G.f0=d.f0||START;G.gid++;G.st=fromFen(G.f0);G.hist=[];G.sans=[];G.moves=[];G.keys={};G.keys[key(G.st)]=1;G.last=null;G.over=null;G.sel=-1;G.hint=null;G.busy=false;
  for(const u of d.mv){const m=fromUci(G.st,u);if(!m){clearGame();toSetup();return false}
    G.sans.push(san(G.st,m,legal(G.st)));G.hist.push({st:G.st,last:G.last,keys:{...G.keys}});
    G.st=make(G.st,m);G.last=m;G.moves.push(m);const k=key(G.st);G.keys[k]=(G.keys[k]||0)+1}
  if(endState(G.st,G.keys[key(G.st)])){clearGame();toSetup();return false}
  G.guide=!!d.g;G.map=null;G.eye=0;G.pend=null;G.gs=G.guide?(d.gs&&typeof d.gs.n==='number'?d.gs:newGs()):null;G.me=d.me==='b'?'b':'w';G.level=LEVELS[d.lv]?d.lv:1;G.tcI=d.tcI||0;G.tc=d.tc||null;G.flip=!!d.flip;
  G.clock=d.clock||{w:0,b:0};G.clockOn=!!d.on;G.turnStart=performance.now();
  setPhase('game');
  say(`O‘yin to‘xtagan joyidan davom etyapti (${G.moves.length} ta yurish).`+(G.tc?' Siz yo‘q paytingizda soat to‘xtab turdi.':''),'good');
  if(G.st.t===G.me)prepTurn();else{render();botMove()}
  return true}
addEventListener('pagehide',saveGame);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')saveGame()});

function startGame(custom){
  if(!custom||typeof custom!=='object'||!custom.fen)custom=null; // tugma bosilganda bu yerga hodisa (event) keladi
  snd(false);G.custom=custom||null;G.pre=null;G.psel=-1;
  G.gid++;G.st=fromFen(custom?custom.fen:START);G.f0=custom?custom.fen:START;G.hist=[];G.sans=[];G.moves=[];G.keys={};G.keys[key(G.st)]=1;G.last=null;G.over=null;G.sel=-1;G.hint=null;G.busy=false;
  G.me=custom?G.st.t:G.pick==='r'?(Math.random()<.5?'w':'b'):G.pick;G.flip=G.me==='b';G.guide=!custom&&G.mode==='guide';G.map=null;G.eye=0;G.pend=null;G.gs=G.guide?newGs():null;
  const tc=TCS[custom?0:G.tcI];G.tc=tc[1]?{label:tc[1],base:tc[2]*1000,inc:tc[3]*1000}:null;
  G.clock={w:G.tc?G.tc.base:0,b:G.tc?G.tc.base:0};G.clockOn=false;
  setPhase('game');
  if(custom){say(custom.intro||custom.title,'');if(G.st.t===G.me)prepTurn();else{render();botMove()}}
  else if(G.guide&&G.me==='w'){say(G.gopen?'Yordamchi rejim: ishoralar doim ochiq. Yashil — a’lo, sariq — shubhali, qizil — xavfli.':'Yordamchi rejim. Stockfish har bir pozitsiyani orqada hisoblaydi. Avval o‘zingiz o‘ylang, kerak bo‘lsa “Ishora” tugmasini bosing.');prepTurn()}
  else if(G.me==='w'){say('Siz oqlar bilan o‘ynaysiz. Markazni egallang — e4 yoki d4 yaxshi boshlanish.');prepTurn()}
  else{say('Siz qoralar bilan o‘ynaysiz. Men birinchi yuraman — markazga e’tibor bering.');render();botMove()}}

function prepTurn(){
  G.legal=legal(G.st);G.map=null;G.eye=0;if(G.guide)guideCompute();render();
  if(G.pre&&G.phase==='game'&&!G.over)setTimeout(()=>{if(G.st.t===G.me)runPre()},60);
  setTimeout(()=>{if(G.over||G.st.t!==G.me)return;const r=think(G.st,2,0,G.tc?200:700);if(r){G.before=Math.max(-3000,Math.min(3000,r.bv));G.bestSan=san(G.st,r.best,G.legal)}},30)}

function play(m){
  const moves=legal(G.st),s=san(G.st,m,moves);
  if(G.tc&&G.phase==='game'){const mv=G.st.t,now=performance.now();
    if(G.clockOn)G.clock[mv]-=now-G.turnStart;G.clock[mv]+=G.tc.inc;G.clockOn=true;G.turnStart=now}
  G.hist.push({st:G.st,last:G.last,keys:{...G.keys}});
  G.st=make(G.st,m);G.last=m;G.sans.push(s);G.moves.push(m);G.sel=-1;G.hint=null;
  const k=key(G.st);G.keys[k]=(G.keys[k]||0)+1;
  snd(!!m.c);checkOver(k);
  if(G.phase==='game'&&G.custom&&!G.over){const C=G.custom,mine=G.st.t!==G.me;
    if(C.goal==='promote'&&mine&&m.pr){G.over={win:G.me,why:'Piyoda farzinga aylandi'};stopClock();setTimeout(()=>endGame(G.over),400)}
    else if(C.goal==='draw'&&!mine&&C.hold&&G.moves.filter((x,i)=>(i%2===0)===(G.f0.split(' ')[1]===G.me)).length>=C.hold){G.over={win:null,why:`${C.hold} yurish davomida himoyada turdingiz`};stopClock();setTimeout(()=>endGame(G.over),400)}}}

const remain=c=>G.clock[c]-(G.clockOn&&!G.over&&G.st.t===c?performance.now()-G.turnStart:0);
function stopClock(){if(G.tc&&G.clockOn){G.clock[G.st.t]-=performance.now()-G.turnStart;G.clockOn=false}}
const fmtClk=ms=>{ms=Math.max(0,ms);if(ms<20000)return`0:${String(Math.floor(ms/1000)).padStart(2,'0')}.${Math.floor(ms%1000/100)}`;
  const t=Math.ceil(ms/1000);return`${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`};
function tick(){
  if(G.phase!=='game'||!G.tc)return;
  for(const c of'wb'){const el=document.getElementById('clk-'+c);if(!el)continue;const r=remain(c);
    el.textContent=fmtClk(r);el.className='clk'+(G.clockOn&&!G.over&&G.st.t===c?' on':'')+(r<20000?' low':'')}
  if(G.clockOn&&!G.over){const c=G.st.t;if(remain(c)<=0){
    G.clock[c]=0;G.clockOn=false;const o=c==='w'?'b':'w';
    const rest=G.st.b.filter(p=>p&&p.toLowerCase()!=='k'&&isW(p)===(o==='w'));
    G.over=rest.length?{win:o,why:'Vaqt tugadi'}:{win:null,why:'vaqt tugadi, lekin raqibda mot uchun dona yo‘q'};
    G.busy=false;G.gid++;G.sel=-1;promo.classList.remove('on');endGame(G.over)}}}
setInterval(tick,100);
function endState(st,rep){
  const ms=legal(st);
  if(!ms.length)return inCheck(st)?{win:st.t==='w'?'b':'w',why:'Shoh-mot'}:{win:null,why:'pat — yurish qolmadi'};
  if(st.hm>=100)return{win:null,why:'50 yurish qoidasi'};
  if(rep>=3)return{win:null,why:'pozitsiya uch marta takrorlandi'};
  const rest=st.b.filter(p=>p&&p.toLowerCase()!=='k');if(!rest.length||(rest.length===1&&'nbNB'.includes(rest[0])))return{win:null,why:'mot uchun dona yetarli emas'};
  return null}
function checkOver(k){
  const o=endState(G.st,G.keys[k]);
  G.over=o;if(o){stopClock();setTimeout(()=>endGame(o),400)}}

const curLv=()=>G.custom?LEVELS[G.custom.level??LEVELS.length-1]:LEVELS[G.level];
function archAdd(e){try{const A=JSON.parse(localStorage.getItem('ace-arch')||'[]');A.push(e);localStorage.setItem('ace-arch',JSON.stringify(A.slice(-100)))}catch(x){}}
function endGame(o){
  G.pre=null;G.psel=-1;clearGame();render();
  archAdd({d:Date.now(),k:G.custom?'end':G.guide?'guide':'coach',t:G.custom?G.custom.title:LEVELS[G.level].n,me:G.me,res:o.win===G.me?'w':o.win?'l':'d',why:o.why,f0:G.f0||START,mv:G.moves.map(uciOf)});
  if(G.custom){const C=G.custom,ok=C.goal==='draw'?o.win!==(G.me==='w'?'b':'w'):o.win===G.me;
    if(window.TRAIN)window.TRAIN.endResult(C,ok);
    say(ok?'Barakalla! Mashq bajarildi.':'Bu safar chiqmadi. Yana bir bor urinib ko‘ring.',ok?'good':'bad');
    modal(ok?'Mashq bajarildi!':'Mashq bajarilmadi',`${o.why[0].toUpperCase()+o.why.slice(1)}.`,[['O‘yin tahlili',startReview],['Qayta urinish',()=>startGame(C),1],['Mashg‘ulotlar',()=>window.TRAIN&&window.TRAIN.open('end')]]);return}
  G.pend=null;const gx=G.guide?gSummary(o):'';G.gs=null;
  if(o.win===G.me){say('Tabriklayman, siz yutdingiz! Zo‘r o‘yin bo‘ldi.','good');modal('G‘alaba!',o.why+'. Siz yutdingiz.'+gx)}
  else if(o.win){say('Bu safar men yutdim. Xatolardan o‘rganamiz — yana o‘ynaymizmi?','bad');modal('Mag‘lubiyat',o.why+'. Murabbiy yutdi.'+gx)}
  else{say('Durang! '+o.why[0].toUpperCase()+o.why.slice(1)+'.');modal('Durang',o.why[0].toUpperCase()+o.why.slice(1)+'.'+gx)}}

function modal(t,p,btns){
  $('#ovT').textContent=t;$('#ovP').textContent=p;
  const bb=btns||[['O‘yin tahlili',startReview,1],['Yangi o‘yin',toSetup]];
  const box=$('#ovB');box.innerHTML='';
  for(const[l,fn,pri]of bb){const b=document.createElement('button');b.textContent=l;if(pri)b.className='pri';b.onclick=()=>{$('#ov').classList.remove('on');fn&&fn()};box.appendChild(b)}
  $('#ov').classList.add('on')}

function userMove(m){
  promo.classList.remove('on');
  if(G.phase==='puzzle'){puzzleMove(m);return}
  if(G.phase==='review'&&G.fix){fixMove(m);return}
  if(G.phase==='online'){window.FZ.on.move(m);return}
  if(G.phase==='learn'){window.LEARN.move(m);return}
  if(G.phase==='train'){window.TRAIN.move(m);return}
  if(SF.guide&&SF.w){SF.w.postMessage('stop');SF.guide=false}
  const before=G.before,best=G.bestSan,wasFm=G.st.fm;
  if(G.guide){guideMove(m);return}
  play(m);
  if(G.over){render();return}
  G.busy=true;render();
  setTimeout(()=>{
    const r=think(G.st,2,0,G.tc?200:700);
    if(before!==null&&r){
      const after=-Math.max(-3000,Math.min(3000,r.bv)),loss=before-after;
      if(loss<30){let t=pickR(['Zo‘r yurish!','Yaxshi! Aynan shunday.','Ajoyib, pozitsiyangiz mustahkam.','To‘g‘ri fikr — davom eting.']);
        if(wasFm<=4)t+=' '+pickR(['Otlar va fillarni erta chiqaring.','Shohni rokirovka bilan xavfsiz joyga oling.','Bir donani ikki marta yurmaslikka harakat qiling.']);
        say(t,'good')}
      else if(loss<100)say(`Yomon emas, lekin ${best} kuchliroq edi.`);
      else if(loss<250)say(`Noaniqlik. ${best} yaxshiroq edi — donalaringiz himoyalanganini tekshiring.`,'bad');
      else say(`Qo‘pol xato! ${best} yurish kerak edi. “Orqaga” tugmasi bilan qaytarishingiz mumkin.`,'bad')}
    botMove(true)},40)}

/* ---- Yordamchi: yurishni Stockfish bilan baholash ---- */
const vwp=v=>v>=50000?100:v<=-50000?0:wp({cp:v});
async function judgeMove(st0,m,M){
  const u=uciOf(m),n=legal(st0).length;let top=M&&M.sfTop||null;
  if(SF.ok&&!top){const x=await sfMulti(toFen(st0),Math.min(3,n),G.tc?400:900);if(x)top=x.lines.slice().sort((a,b)=>b.v-a.v)}
  if(!top){const L=M?M.list:null;if(!L)return null;
    const hit=L.find(x=>uciOf(x.m)===u),bv=L[0].v,v=hit?hit.v:bv-300;
    return{loss:Math.max(0,vwp(bv)-vwp(v)),top3:L.slice(0,3).includes(hit),isBest:hit===L[0],bestU:uciOf(L[0].m),reply:null}}
  const hit=top.find(l=>l.u===u);let v,reply=null;
  const nx=make(st0,m),nl=legal(nx);
  if(hit)v=hit.v;
  else if(!nl.length)v=inCheck(nx)?100000:0;
  else{const a=SF.ok?await sfGo(toFen(nx),{movetime:G.tc?300:700,depth:18}):null;
    if(a){v=-(a.mate!==undefined?(a.mate>0?100000-a.mate:-100000-a.mate):a.cp);reply=a.best}else v=top[top.length-1].v-150}
  return{loss:Math.max(0,vwp(top[0].v)-vwp(v)),top3:!!hit,isBest:u===top[0].u,bestU:top[0].u,reply}}
function gCls(j){return j.isBest?'best':j.loss<2?'exc':j.loss<5?'good':j.loss<10?'inac':j.loss<20?'mist':'blun'}
function gRecord(c,j,eyed){const S=G.gs;if(!S)return;S.n++;if(j.top3||c==='best')S.top3++;if(c==='best')S.best++;S.c[c]++;if(eyed)S.eyeMv++}
async function guideMove(m){
  const st0=G.st,M=G.map&&G.map.key===G.moves.length?G.map:null,eyed=G.eye>0||G.gopen,eyeLv=G.eye,gid=G.gid;
  const s0=san(st0,m,G.legal);
  play(m);
  if(G.over){gRecord('best',{top3:true},eyed);render();return}
  G.busy=true;say('Yurishingizni Stockfish tekshiryapti…');render();
  const j=await judgeMove(st0,m,M);
  if(gid!==G.gid||G.phase!=='game')return;
  if(!j){G.busy=false;botMove(false);return}
  const c=gCls(j),bestSan=sanU(st0,j.bestU),rp=j.reply?sanU(G.st,j.reply):'';
  const pv=j.reply?fromUci(G.st,j.reply):null,rTxt=rp?` Raqib endi ${rp} bilan javob beradi${pv&&pv.c?` va ${ACC[pv.c.toLowerCase()]} oladi`:''}.`:'';
  if((c==='mist'||c==='blun')&&G.gretry&&!G.tc){
    G.pend={c,j,eyed,M,eye:eyeLv,s0,bestSan,rTxt,
      html:`<b style="color:#f08a74">${c==='blun'?'Qo‘pol xato':'Xato'}: ${fig(s0)}.</b>${rTxt||' Bu yurish pozitsiyangizni ancha yomonlashtiradi.'} Yaxshiroq yurishni o‘zingiz topib ko‘ring.<div class="gpend"><button class="pri" data-a="retry">↺ Qaytadan urinish</button><button data-a="go">Davom etish</button></div>`};
    say(`${c==='blun'?'Qo‘pol xato!':'Xato!'}${rTxt} Qaytadan urinib ko‘ring.`,'bad');render();return}
  gRecord(c,j,eyed);
  const T={best:'★ Eng yaxshi yurish! Stockfish ham aynan shuni tanlardi.',exc:'A’lo! Stockfish’ning eng yaxshi yurishlaridan biri.',good:`Yaxshi yurish. Eng kuchlisi ${bestSan} edi.`,
    inac:`Noaniqlik. ${bestSan} yaxshiroq edi.${rTxt}`,mist:`Xato! Eng yaxshisi ${bestSan} edi.${rTxt}`,blun:`Qo‘pol xato! ${bestSan} kerak edi.${rTxt}`}[c];
  say(T,c==='best'||c==='exc'||c==='good'?'good':'bad');
  botMove(true)}
function gRetry(){const p=G.pend;if(!p)return;G.pend=null;if(G.gs)G.gs.retry++;
  const h=G.hist.pop();G.sans.pop();G.moves.pop();G.st=h.st;G.last=h.last;G.keys=h.keys;G.over=null;G.sel=-1;G.hint=null;G.busy=false;
  G.legal=legal(G.st);G.eye=p.eye;
  if(p.M&&p.M.key===G.moves.length){G.map=p.M;if(!p.M.sfTop)guideCompute()}else{G.map=null;guideCompute()}
  say('Yaxshi, qaytadan o‘ylab ko‘ring. Raqibning javobini oldindan tekshiring.');render()}
function gContinue(){const p=G.pend;if(!p)return;G.pend=null;gRecord(p.c,p.j,p.eyed);
  say(`${p.c==='blun'?'Qo‘pol xato':'Xato'} edi: eng yaxshisi ${p.bestSan} edi.${p.rTxt}`,'bad');botMove(true)}
function gSummary(o){
  const S=G.gs;if(!S||!S.n)return'';
  const pct=Math.round(S.top3/S.n*100);let H=[];try{H=JSON.parse(localStorage.getItem('ace-guide-hist')||'[]')}catch(e){}
  const prev=H.slice(-5),avg=prev.length?Math.round(prev.reduce((a,x)=>a+x.p,0)/prev.length):null;
  H.push({d:Date.now(),p:pct,n:S.n,e:S.eye,em:S.eyeMv,r:S.retry,b:S.best,res:o.win===G.me?1:o.win?0:.5,lv:G.level});
  try{localStorage.setItem('ace-guide-hist',JSON.stringify(H.slice(-50)))}catch(e){}
  return `\n\nYordamchi hisoboti:\n• ${S.n} ta yurishingizdan ${S.top3} tasi (${pct}%) Stockfish’ning eng yaxshi 3 yurishidan, ${S.best} tasi aynan eng yaxshisi.\n• Ishora: ${S.eye} marta bosildi (${S.eyeMv} ta yurishda).\n• Qaytadan urinish: ${S.retry} marta. Xato: ${S.c.mist}, qo‘pol xato: ${S.c.blun}.`+
    (avg!=null?`\n• Oldingi ${prev.length} o‘yindagi o‘rtacha: ${avg}% → hozir ${pct}% (${pct-avg>=0?'+':''}${pct-avg}).`:'')}
function renderGHist(){
  const el=$('#gHist');let H=[];try{H=JSON.parse(localStorage.getItem('ace-guide-hist')||'[]')}catch(e){}
  if(G.mode!=='guide'||!H.length){el.hidden=true;return}el.hidden=false;
  const L=H.slice(-12),last=H.slice(-5).reverse();
  el.innerHTML=`<h4>Yordamchi bilan o‘sishingiz</h4><div class="ghbar">${L.map(x=>`<i style="height:${Math.max(4,x.p)}%" title="${x.p}%"></i>`).join('')}</div>`+
    last.map(x=>`<div class="gh-row"><span>${new Date(x.d).toLocaleDateString('uz')} · ${LEVELS[x.lv]?LEVELS[x.lv].n:''} · ${x.res===1?'G‘alaba':x.res===0?'Mag‘lubiyat':'Durang'}</span><span><b>${x.p}%</b> · ishora ${x.e}</span></div>`).join('')+
    '<small style="color:var(--mut);display:block;margin-top:6px">% — yurishlaringizning qanchasi Stockfish’ning eng yaxshi 3 yurishiga to‘g‘ri kelgani.</small>'}

function botMove(already){
  G.busy=true;render();
  const gid=G.gid;
  setTimeout(async()=>{
    const lv=curLv();let m=null;
    const budget=G.tc?Math.max(60,Math.min(lv.ms,remain(G.st.t)/30)):lv.ms;
    if((lv.sf||lv.elo)&&SF.ok){const r=await sfGo(toFen(G.st),{movetime:Math.min(lv.sf>=20?1500:1000,budget),depth:22,skill:lv.sf||20,elo:lv.elo||0});if(r)m=fromUci(G.st,r.best)}
    if(gid!==G.gid||G.over)return;
    if(!m){const ms=legal(G.st);if(Math.random()<lv.rand)m=pickR(ms);else m=think(G.st,lv.depth,lv.noise,budget).m}
    play(m);G.busy=false;
    if(G.over){render();return}
    if(inCheck(G.st)){const t=$('#msg').textContent;say((already?t+' ':'')+'Sizga shoh! Shohingizni himoya qiling.','bad')}
    else if(m.c&&!already)say('Men donangizni oldim. Har bir donani himoyalashni unutmang.');
    prepTurn()},G.tc?120:already?250:450)}

const canPre=()=>VIS.pre!==false&&((G.phase==='game'&&!G.over&&!G.guide&&G.st.t!==G.me)||(G.phase==='online'&&!!window.FZ.on&&window.FZ.on.isActive()&&!window.FZ.on.isMyTurn()));
function runPre(){const p=G.pre;G.pre=null;G.psel=-1;if(!p||!canMove()){render();return}
  const ms=G.legal.filter(m=>m.f===p.f&&m.t===p.t);if(!ms.length){render();return}userMove(ms.find(m=>!m.pr||m.pr==='q')||ms[0])}
const canMove=()=>(G.phase==='train'&&!!window.TRAIN&&window.TRAIN.canMove())||(G.phase==='review'&&!!G.fix&&G.fix.state==='play')||(G.phase==='learn'&&!!window.LEARN&&window.LEARN.canMove())||(G.phase==='online'&&!!window.FZ.on&&window.FZ.on.canMove())||(G.phase==='game'&&!G.over&&!G.busy&&G.st.t===G.me)||(G.phase==='puzzle'&&P.state==='play'&&G.st.t===G.me);
let drag=null;
function tryMove(ms){
  G.sel=-1;
  if(ms.length>1){
    promo.innerHTML='';const w=G.me==='w';
    for(const x of'qrbn'){const b=document.createElement('button');b.innerHTML=`<span class="pc ${(w?'w':'b')+x}"></span>`;b.onclick=()=>userMove(ms.find(m=>m.pr===x));promo.appendChild(b)}
    render();promo.classList.add('on');return}
  userMove(ms[0])}
B.addEventListener('pointerdown',e=>{
  const el=e.target.closest('.sq');if(!el||promo.classList.contains('on'))return;
  if(!canMove()){if(!canPre())return;e.preventDefault();const i=+el.dataset.i,p=G.st.b[i];
    if(G.psel>=0&&G.psel!==i){G.pre={f:G.psel,t:i};G.psel=-1}
    else if(p&&isW(p)===(G.me==='w')&&G.psel!==i){G.psel=i;G.pre=null}
    else{G.psel=-1;G.pre=null}
    render();return}
  const i=+el.dataset.i;e.preventDefault();
  if(G.sel>=0&&G.sel!==i){const ms=G.legal.filter(m=>m.f===G.sel&&m.t===i);if(ms.length){tryMove(ms);return}}
  const p=G.st.b[i];
  if(p&&isW(p)===(G.me==='w')){
    const was=G.sel===i;G.sel=i;G.hint=null;render();
    const pc=B.querySelector(`.sq[data-i="${i}"] .pc`);
    const gh=document.createElement('div');gh.className='ghost';gh.innerHTML=pc.outerHTML;gh.style.setProperty('--sq',B.clientWidth/8+'px');
    gh.style.left=e.clientX+'px';gh.style.top=e.clientY+'px';gh.style.display='none';document.body.appendChild(gh);
    drag={i,was,moved:false,gh,pc,x:e.clientX,y:e.clientY}}
  else{G.sel=-1;render()}});
addEventListener('pointermove',e=>{if(!drag)return;
  if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>4){drag.moved=true;drag.gh.style.display='block';drag.pc.classList.add('hid')}
  drag.gh.style.left=e.clientX+'px';drag.gh.style.top=e.clientY+'px'});
addEventListener('pointerup',e=>{if(!drag)return;const d=drag;drag=null;d.gh.remove();
  const el=document.elementFromPoint(e.clientX,e.clientY)?.closest('.sq');const j=el?+el.dataset.i:-1;
  if(d.moved&&j>=0&&j!==d.i){const ms=G.legal.filter(m=>m.f===d.i&&m.t===j);if(ms.length){tryMove(ms);return}}
  if(!d.moved&&d.was)G.sel=-1;
  render()});
addEventListener('pointercancel',()=>{if(drag){drag.gh.remove();drag=null;render()}});

$('#playBtn').onclick=startGame;
$('#flipBtn').onclick=()=>{G.flip=!G.flip;render()};
$('#hintBtn').onclick=async()=>{if(G.guide){eyePress();return}if(!canMove())return;let best=null;
  if(SF.ok){G.busy=true;say('Bir daqiqa, o‘ylab ko‘ryapman…');render();const st=G.st,r=await sfGo(toFen(st),{movetime:700,depth:16});G.busy=false;if(st!==G.st)return;if(r)best=fromUci(st,r.best)}
  if(!best){const r=think(G.st,3,0,1500);if(!r)return;best=r.best}
  const r={best};G.hint={f:r.best.f,t:r.best.t};G.sel=-1;say(`Maslahat: ${san(G.st,r.best,G.legal)} yurishini ko‘rib chiqing.`,'good');render()};
$('#undoBtn').onclick=()=>{
  if(G.busy||G.tc)return;let idx=-1;for(let j=G.hist.length-1;j>=0;j--)if(G.hist[j].st.t===G.me){idx=j;break}
  if(idx<0)return;const s=G.hist[idx];G.hist.length=idx;G.sans.length=idx;G.moves.length=idx;
  G.st=s.st;G.last=s.last;G.keys=s.keys;G.over=null;G.sel=-1;G.hint=null;promo.classList.remove('on');
  say('Mayli, qaytadan o‘ylab ko‘ring. Shoshilmang.');prepTurn()};
$('#resignBtn').onclick=()=>{if(G.over){startReview();return}modal('Taslim bo‘lasizmi?','O‘yin mag‘lubiyat bilan tugaydi.',[['Yo‘q, davom etamiz',null],['Ha, taslim',()=>{stopClock();G.over={win:G.me==='w'?'b':'w',why:'Siz taslim bo‘ldingiz'};G.busy=false;endGame(G.over)},1]])};
$('#newBtn').onclick=()=>{if(G.busy)return;toSetup()};

/* ---- O‘yin tahlili ---- */
const wp=e=>!e?50:e.mate!==undefined?(e.mate>0?100:0):50+50*(2/(1+Math.exp(-0.00368208*e.cp))-1);
const fmtEv=e=>!e?'…':e.mate!==undefined?(e.mate>0?'+':'−')+'M'+Math.abs(e.mate):(e.cp>=0?'+':'−')+(Math.abs(e.cp)/100).toFixed(1);
const ACC={p:'piyodani',n:'otni',b:'filni',r:'ruhni',q:'farzinni',k:'shohni'};
const sanU=(st,u)=>{const m=fromUci(st,u);return m?san(st,m,legal(st)):u};
function pvSan(st,pv){const out=[];let s=st;for(const u of pv){const m=fromUci(s,u);if(!m)break;out.push(san(s,m,legal(s)));s=make(s,m)}return out.join(' ')}

async function startReview(){
  $('#ov').classList.remove('on');
  const n=G.moves.length;if(!n){say('Tahlil qilish uchun hali yurish qilinmadi.');return}
  const pos=G.hist.map(h=>h.st).concat([G.st]);
  const R={pos,moves:G.moves.slice(),sans:G.sans.slice(),an:[],ev:[],cls:[],loss:[],acc:[],done:0,id:Date.now()};
  setPhase('review');G.rv=R;G.view=0;G.busy=false;render();
  for(let t=0;t<40&&!SF.ok;t++)await new Promise(r=>setTimeout(r,250));
  if(!SF.ok){say('Stockfish dvigateli yuklanmadi. Sahifani yangilab, qayta urinib ko‘ring.','bad');return}
  for(let i=0;i<=n;i++){
    if(G.rv!==R)return;
    const st=pos[i];let ev,an=null;
    if(!legal(st).length)ev=inCheck(st)?{mate:st.t==='w'?-1:1}:{cp:0};
    else{an=await sfGo(toFen(st),{movetime:500,depth:18});if(G.rv!==R)return;
      const sg=st.t==='w'?1:-1;ev=!an?{cp:0}:an.mate!==undefined?{mate:an.mate*sg}:{cp:an.cp*sg}}
    R.an[i]=an;R.ev[i]=ev;if(i>0)classify(R,i-1);R.done=i+1;
    render()}
  try{if(window.TRAIN&&!G.fix)window.TRAIN.collect(R,G.me)}catch(e){console.error(e)}
}
function classify(R,j){
  const w=R.pos[j].t==='w',b=wp(R.ev[j]),a=wp(R.ev[j+1]);
  const loss=Math.max(0,w?b-a:a-b);
  const best=R.an[j]&&R.an[j].best,played=uciOf(R.moves[j]);
  R.cls[j]=played===best||legal(R.pos[j]).length===1?'best':loss<2?'exc':loss<5?'good':loss<10?'inac':loss<20?'mist':'blun';
  R.loss[j]=loss;R.acc[j]=Math.max(0,Math.min(100,103.1668*Math.exp(-0.04354*loss)-3.1669))}

function stats(R,col){
  const idx=R.cls.map((c,j)=>c&&R.pos[j].t===col?j:-1).filter(j=>j>=0);
  const cnt={};for(const k in CLS)cnt[k]=0;for(const j of idx)cnt[R.cls[j]]++;
  const acc=idx.length?idx.reduce((s,j)=>s+R.acc[j],0)/idx.length:null;
  return{cnt,acc}}

function explain(R,v){
  const total=R.pos.length,ready=R.done>=total;
  if(v===0){
    if(!ready)return[`Stockfish har bir yurishni tekshiryapti… ${Math.round(R.done/total*100)}%`,''];
    const me=stats(R,G.me),bot=stats(R,G.me==='w'?'b':'w');
    const bad=me.cnt.blun+me.cnt.mist;
    const opn=window.TRAIN&&key(R.pos[0])===key(fromFen(START))?window.TRAIN.openingName(R.moves.slice(0,14).map(uciOf)):'';
    return[(opn?`Debyut: ${opn}. `:'')+`Tahlil tayyor! Sizning aniqligingiz ${me.acc.toFixed(1)}%, ${G.fromOnline?'raqibniki':'murabbiyniki'} ${bot.acc.toFixed(1)}%. `+
      (bad||me.cnt.inac?`Siz ${me.cnt.blun} ta qo‘pol xato, ${me.cnt.mist} ta xato va ${me.cnt.inac} ta noaniqlik qildingiz. “Xatoga o‘tish” tugmasi eng muhim lahzalarni ko‘rsatadi.`:'Deyarli xatosiz o‘yin — barakalla!'),me.acc>=80?'good':bad?'bad':'']}
  const j=v-1,m=R.moves[j],c=R.cls[j];
  if(!c)return['Bu yurish hali tahlil qilinmoqda…',''];
  const st=R.pos[j],w=st.t==='w',sg=w?1:-1,who=st.t===G.me?'Siz':G.fromOnline?'Raqib':'Murabbiy';
  const num=Math.floor(j/2)+1+(w?'.':'...');
  let t=`${who}: ${num} ${R.sans[j]} — ${CLS[c][0].toLowerCase()}.`;
  const an=R.an[j],bestSan=an&&an.best?sanU(st,an.best):'',eb=R.ev[j],ea=R.ev[j+1],nx=R.an[j+1];
  if(c==='best')t+=' '+pickR(['Bu pozitsiyadagi eng kuchli yurish.','Dvigatel ham aynan shuni tanlagan bo‘lardi.','Ajoyib — eng to‘g‘ri yo‘l.']);
  else if(bestSan)t+=` Eng yaxshisi ${bestSan} edi.`;
  if(c!=='best'&&c!=='exc'){
    if(ea.mate!==undefined&&Math.sign(ea.mate)!==sg&&nx)t+=` Endi raqib ${Math.abs(ea.mate)} yurishda mot qila oladi.`;
    else if(nx&&nx.best){const rm=fromUci(R.pos[j+1],nx.best);if(rm&&rm.c)t+=` Endi raqib ${sanU(R.pos[j+1],nx.best)} bilan ${ACC[rm.c.toLowerCase()]} oladi.`}
    if(an&&an.best){const bm=fromUci(st,an.best);
      if(eb.mate!==undefined&&Math.sign(eb.mate)===sg)t+=` ${bestSan} bilan ${Math.abs(eb.mate)} yurishda mot qilish mumkin edi.`;
      else if(bm&&bm.c&&!m.c)t+=` ${bestSan} bilan ${ACC[bm.c.toLowerCase()]} olish mumkin edi.`}
    if(an&&an.pv&&an.pv.length>1)t+=` Eng yaxshi davom: ${pvSan(st,an.pv.slice(0,4))}.`}
  else if(m.c)t+=' Donani olish to‘g‘ri qaror bo‘ldi.';
  t+=` Baho: ${fmtEv(eb)} → ${fmtEv(ea)}.`;
  return[t,c==='best'||c==='exc'?'good':c==='mist'||c==='blun'?'bad':'']}

function renderReview(){
  const R=G.rv,n=R.moves.length,total=n+1,ready=R.done>=total;
  $('#prog').hidden=ready;$('#progI').style.width=R.done/total*100+'%';
  const me=stats(R,G.me),bc=G.me==='w'?'b':'w',bot=stats(R,bc);
  $('#accs').innerHTML=`<div class="acc"><span>Siz · aniqlik</span><b>${me.acc==null?'…':me.acc.toFixed(1)+'%'}</b></div><div class="acc"><span>${G.fromOnline?'Raqib':'Murabbiy'} · aniqlik</span><b>${bot.acc==null?'…':bot.acc.toFixed(1)+'%'}</b></div>`;
  $('#cls').innerHTML=`<div class="h"></div><div class="h">Siz</div><div class="h">${G.fromOnline?'Raqib':'Murabbiy'}</div>`+
    Object.entries(CLS).map(([k,[l,s,c]])=>`<div><span class="dot" style="background:${c}">${s}</span>${l}</div><div>${me.cnt[k]}</div><div>${bot.cnt[k]}</div>`).join('');
  // grafik
  const sv=$('#graph'),W=sv.clientWidth||320,H=90;
  const xs=i=>n?i/n*W:0,ys=e=>(1-wp(e)/100)*H;
  let pts=`0,${H} `;for(let i=0;i<R.ev.length;i++)pts+=`${xs(i).toFixed(1)},${ys(R.ev[i]).toFixed(1)} `;
  if(R.ev.length)pts+=`${xs(R.ev.length-1).toFixed(1)},${H}`;
  let dots='';R.cls.forEach((c,j)=>{if(c==='mist'||c==='blun')dots+=`<circle cx="${xs(j+1)}" cy="${ys(R.ev[j+1])}" r="3.5" fill="${CLS[c][2]}" stroke="#fff" stroke-width="1"/>`});
  sv.setAttribute('viewBox',`0 0 ${W} ${H}`);
  sv.innerHTML=`<polygon points="${pts}" fill="#f4ede3"/><line x1="0" x2="${W}" y1="${H/2}" y2="${H/2}" stroke="#7f8aa3" stroke-dasharray="3 3"/><line x1="${xs(G.view)}" x2="${xs(G.view)}" y1="0" y2="${H}" stroke="#3fb7a8" stroke-width="2"/>${dots}`;
  // yurishlar
  let mh='';
  for(let j=0;j<n;j+=2){mh+=`<div style="color:var(--mut)">${j/2+1}.</div>`;
    for(const k of[j,j+1]){if(k>=n){mh+='<div></div>';continue}const c=R.cls[k];
      mh+=`<div><button data-v="${k+1}" class="${G.view===k+1?'cur':''}">${c?`<span class="dot" style="background:${CLS[c][2]}">${CLS[c][1]}</span>`:'<span class="dot" style="background:#33436a"></span>'}${fig(R.sans[k])}</button></div>`}}
  $('#rmoves').innerHTML=mh;
  const cur=$('#rmoves .cur'),sc=$('#review');if(cur){const y=cur.offsetTop;if(y<sc.scrollTop||y>sc.scrollTop+sc.clientHeight-40)sc.scrollTop=y-sc.clientHeight/2}
  if(G.fix)say(G.fix.msg,G.fix.mc);else{const[txt,cl]=explain(R,G.view);say(txt,cl)}
  renderFix(R,ready);
  const e=R.ev[G.view],p=wp(e);
  $('#ebI').style.height=(e?p:50)+'%';const tb=$('#ebT');tb.textContent=e?fmtEv(e).replace('+',''):'';
  tb.style.cssText=p>=50?'bottom:3px;color:#2a211a':'top:3px;color:#f4ede3';
  $('#ebar').style.transform=G.flip?'rotate(180deg)':'';tb.style.transform=G.flip?'rotate(180deg)':'';
  $('#rFirst').disabled=$('#rPrev').disabled=G.view===0;$('#rNext').disabled=$('#rLast').disabled=G.view===n}

const goView=v=>{if(!G.rv)return;if(G.fix)fixEnd(true);G.view=Math.max(0,Math.min(G.rv.moves.length,v));render()};
$('#rFirst').onclick=()=>goView(0);$('#rPrev').onclick=()=>goView(G.view-1);
$('#rNext').onclick=()=>goView(G.view+1);$('#rLast').onclick=()=>goView(1e9);
$('#rNew').onclick=toSetup;
$('#rKey').onclick=()=>{const R=G.rv;if(!R)return;const n=R.moves.length;
  const isKey=j=>R.pos[j].t===G.me&&(R.cls[j]==='blun'||R.cls[j]==='mist'||R.cls[j]==='inac');
  for(let k=1;k<=n;k++){const j=(G.view+k-1)%n;if(isKey(j)){goView(j+1);return}}
  say('Sizda xato topilmadi — zo‘r o‘yin!','good')};

/* ---- Tahlil: xatolarni o‘zingiz tuzating ---- */
function fixList(R){const a=[];R.cls.forEach((c,j)=>{if(R.pos[j].t===G.me&&(c==='mist'||c==='blun'||c==='inac'))a.push(j)});return a}
function renderFix(R,ready){
  const el=$('#fixBox'),F=G.fix;
  if(!F){const L=ready?fixList(R):[];el.hidden=!L.length;
    if(L.length)el.innerHTML=`<button class="fixgo" data-f="start">🎯 Xatolarni o‘zingiz tuzating (${L.length} ta)</button>`;return}
  el.hidden=false;const n=F.L.length;
  let b='';
  if(F.state==='play')b=`<button data-f="show">Javobni ko‘rsatish</button><button data-f="next">O‘tkazib yuborish</button><button data-f="end">Tugatish</button>`;
  else if(F.state==='wait')b='';
  else if(F.state==='done')b=F.k+1<n?`<button class="pri" data-f="next">Keyingi xato →</button><button data-f="end">Tugatish</button>`:`<button class="pri" data-f="next">Natijani ko‘rish</button>`;
  else b=`<button class="pri" data-f="end">Tahlilga qaytish</button>`;
  el.innerHTML=`<div class="fxh">Xatoni tuzatish · ${F.state==='end'?'natija':(F.k+1)+' / '+n}</div><div class="fxm ${F.mc}">${F.msg}</div><div class="fxb">${b}</div>`}
function fixStart(){const R=G.rv;if(!R)return;const L=fixList(R);if(!L.length)return;
  G.fix={L,k:0,ok:0,saveSt:G.st,saveLegal:G.legal,saveView:G.view};fixGo(0)}
function fixGo(k){const F=G.fix,R=G.rv,j=F.L[k];F.k=k;F.tries=0;F.shown=false;F.state='play';F.arrow=null;F.mc='';
  G.view=j;G.st=R.pos[j];G.legal=legal(G.st);G.sel=-1;
  const num=Math.floor(j/2)+1+(R.pos[j].t==='w'?'.':'...');
  F.msg=`O‘yinda bu pozitsiyada siz ${num} ${R.sans[j]} qilgansiz — bu ${CLS[R.cls[j]][0].toLowerCase()} edi. ${R.pos[j].t==='w'?'Oqlar':'Qoralar'} yuradi. Yaxshiroq yurishni o‘zingiz toping.`;
  render()}
async function fixMove(m){
  const F=G.fix,R=G.rv,j=F.L[F.k],st=R.pos[j],u=uciOf(m),ms=san(st,m,legal(st));
  F.state='wait';F.msg=`${ms} — Stockfish tekshiryapti…`;F.mc='';F.arrow={f:m.f,t:m.t,col:'#9ba6bd'};G.sel=-1;render();
  const w=st.t==='w',nx=make(st,m);let evW,reply=null;
  if(!legal(nx).length)evW=inCheck(nx)?{mate:w?1:-1}:{cp:0};
  else{const a=await sfGo(toFen(nx),{movetime:600,depth:18});if(G.fix!==F)return;
    const sg=nx.t==='w'?1:-1;evW=!a?{cp:0}:a.mate!==undefined?{mate:a.mate*sg}:{cp:a.cp*sg};reply=a&&a.best}
  const isBest=R.an[j]&&u===R.an[j].best,loss=isBest?0:Math.max(0,w?wp(R.ev[j])-wp(evW):wp(evW)-wp(R.ev[j]));
  const bestSan=R.an[j]&&R.an[j].best?sanU(st,R.an[j].best):'';
  if(loss<5){if(!F.shown)F.ok++;F.state='done';F.mc='good';F.arrow={f:m.f,t:m.t,col:'#19b05a'};
    F.msg=`To‘g‘ri! ${ms} — ${isBest?'Stockfish’ning eng yaxshi yurishi':loss<2?'a’lo yurish':'yaxshi yurish'}.`+(!isBest&&bestSan?` Stockfish’ning eng yaxshisi ${bestSan} edi.`:'')+(F.tries?` (${F.tries+1}-urinishda)`:'')}
  else{F.tries++;F.state='play';F.mc='bad';F.arrow={f:m.f,t:m.t,col:'#e2412b'};
    const rm=reply?fromUci(nx,reply):null;
    F.msg=`${ms} ham yaxshi emas${reply?`: raqib ${sanU(nx,reply)} bilan javob beradi${rm&&rm.c?` va ${ACC[rm.c.toLowerCase()]} oladi`:''}`:''}. Yana urinib ko‘ring`+(F.tries>=2?' yoki “Javobni ko‘rsatish”ni bosing.':'.')}
  render()}
function fixShow(){const F=G.fix,R=G.rv,j=F.L[F.k],st=R.pos[j],an=R.an[j];if(!an||!an.best)return;
  const bm=fromUci(st,an.best);F.shown=true;F.state='done';F.mc='';F.arrow={f:bm.f,t:bm.t,col:'#3fb7a8'};
  F.msg=`Javob: ${sanU(st,an.best)}.`+(an.pv&&an.pv.length>1?` Eng yaxshi davom: ${pvSan(st,an.pv.slice(0,4))}.`:'')+' Strelkaga qarab, nega bu yurish kuchli ekanini o‘ylab ko‘ring.';render()}
function fixNext(){const F=G.fix;if(F.k+1<F.L.length){fixGo(F.k+1);return}
  F.state='end';F.arrow=null;F.mc=F.ok*2>=F.L.length?'good':'';
  F.msg=`${F.L.length} ta xatodan ${F.ok} tasini o‘zingiz tuzatdingiz.`+(F.ok===F.L.length?' Ajoyib!':' Javobini ko‘rgan pozitsiyalaringizni keyingi o‘yinlarda eslab qoling.');render()}
function fixEnd(silent){const F=G.fix;if(!F)return;G.fix=null;G.st=F.saveSt;G.legal=F.saveLegal;G.sel=-1;if(!silent){G.view=F.saveView;render()}}
$('#fixBox').addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(!b)return;const a=b.dataset.f;
  if(a==='start')fixStart();else if(!G.fix)return;else if(a==='show')fixShow();else if(a==='next')fixNext();else if(a==='end')fixEnd()});
$('#rmoves').addEventListener('click',e=>{const b=e.target.closest('button');if(b)goView(+b.dataset.v)});
$('#graph').addEventListener('click',e=>{if(!G.rv)return;const r=e.currentTarget.getBoundingClientRect();goView(Math.round((e.clientX-r.left)/r.width*G.rv.moves.length))});
addEventListener('keydown',e=>{if(G.phase!=='review')return;if(e.key==='ArrowLeft'){goView(G.view-1);e.preventDefault()}if(e.key==='ArrowRight'){goView(G.view+1);e.preventDefault()}});

/* ---- Masalalar (Lichess bazasi) ---- */
const THEMES={mateIn1:'1 yurishda mot',mateIn2:'2 yurishda mot',mateIn3:'3 yurishda mot',mateIn4:'4 yurishda mot',mate:'Mot',fork:'Vilka',pin:'Bog‘lash',skewer:'Shampur',
  sacrifice:'Qurbon berish',hangingPiece:'Himoyasiz dona',discoveredAttack:'Ochiq hujum',discoveredCheck:'Ochiq shoh',doubleCheck:'Ikki tomonlama shoh',
  deflection:'Chalg‘itish',attraction:'Jalb qilish',defensiveMove:'Himoya yurishi',quietMove:'Sokin yurish',trappedPiece:'Qamalgan dona',
  backRankMate:'Oxirgi qatorda mot',smotheredMate:'Bo‘g‘iq mot',promotion:'Piyodani aylantirish',advancedPawn:'Ilg‘or piyoda',kingsideAttack:'Shoh qanotiga hujum',
  exposedKing:'Ochiq shoh holati',zugzwang:'Sugsvang',intermezzo:'Oraliq yurish',clearance:'Yo‘l ochish',capturingDefender:'Himoyachini olish',
  opening:'Debyut',middlegame:'O‘yin o‘rtasi',endgame:'Endshpil',rookEndgame:'Ruh endshpili',pawnEndgame:'Piyoda endshpili',queenEndgame:'Farzin endshpili',
  advantage:'Ustunlik',crushing:'Hal qiluvchi ustunlik',oneMove:'Bir yurish',short:'Qisqa',long:'Uzun',veryLong:'Juda uzun'};
const FILTERS=[['','Hammasi'],['mateIn1','1 yurishda mot'],['mateIn2','2 yurishda mot'],['mateIn3','3 yurishda mot'],['fork','Vilka'],['pin','Bog‘lash'],['skewer','Shampur'],
  ['sacrifice','Qurbon berish'],['hangingPiece','Himoyasiz dona'],['discoveredAttack','Ochiq hujum'],['backRankMate','Oxirgi qatorda mot'],['promotion','Piyodani aylantirish'],
  ['opening','Debyut'],['middlegame','O‘yin o‘rtasi'],['endgame','Endshpil']];
function parseFen(fen){const[bd,t,c,ep,hm,fm]=fen.split(' ');const st=fromFen(bd);st.t=t;
  st.c={K:+c.includes('K'),Q:+c.includes('Q'),k:+c.includes('k'),q:+c.includes('q')};
  st.ep=ep&&ep!=='-'?FL.indexOf(ep[0])+(8-+ep[1])*8:-1;st.hm=+hm||0;st.fm=+fm||1;return st}
let ps={};try{ps=JSON.parse(localStorage.getItem('farzin-pz')||'{}')}catch(e){}
const P={mode:['rated','daily','rush'].includes(ps.m)?ps.m:'rated',dst:ps.dst||{last:'',n:0},dsolved:ps.ds||'',rushBest:ps.rb||0,rush:null,list:null,rating:ps.r||1000,streak:ps.s||0,best:ps.b||0,hist:ps.h||[],seen:ps.seen||[],theme:ps.t||'',cur:null,step:0,state:'idle',failed:false,helped:false,delta:null,timer:null};
const pSave=()=>{try{localStorage.setItem('farzin-pz',JSON.stringify({m:P.mode,dst:P.dst,ds:P.dsolved,rb:P.rushBest,r:P.rating,s:P.streak,b:P.best,h:P.hist.slice(-20),seen:P.seen.slice(-600),t:P.theme}))}catch(e){}};
$('#pTheme').innerHTML=FILTERS.map(([k,l])=>`<option value="${k}">${l}</option>`).join('');$('#pTheme').value=P.theme;

async function startPuzzle(){
  clearTimeout(P.timer);G.gid++;G.busy=false;G.over=null;G.hint=null;G.sel=-1;promo.classList.remove('on');
  setPhase('puzzle');
  if(!P.list){P.cur=null;say('Masalalar yuklanmoqda…');render();
    try{const r=await fetch('puzzles.json');P.list=await r.json()}catch(e){say('Masalalar faylini yuklab bo‘lmadi. Sahifani yangilab ko‘ring.','bad');return}
    if(G.phase!=='puzzle')return}
  if(P.mode==='daily'){startDaily();return}
  if(P.mode==='rush'){rushIntro();return}
  let pool=P.list.filter(p=>!P.theme||p[4].split(' ').includes(P.theme));
  const fresh=pool.filter(p=>!P.seen.includes(p[0]));if(fresh.length)pool=fresh;
  let near=[];for(const w of[120,250,400,700,3000]){near=pool.filter(p=>Math.abs(p[3]-P.rating)<=w);if(near.length>=5)break}
  const p=pickR(near.length?near:pool);
  P.seen.push(p[0]);pSave();
  loadPz(p)}
function loadPz(p,fast){
  P.cur={id:p[0],st0:parseFen(p[1]),mv:p[2].split(' '),r:p[3],th:p[4].split(' ')};
  P.failed=false;P.helped=false;P.delta=null;
  resetPuzzle(true,fast)}

/* ---- Kunlik masala ---- */
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const dayNum=s=>Math.round(new Date(s+'T12:00:00').getTime()/864e5);
function dailyPick(){
  const pool=P.list.filter(p=>p[3]>=1200&&p[3]<=1900).sort((a,b)=>a[0]<b[0]?-1:1);
  let h=dayNum(today())*2654435761%4294967296;return pool[h%pool.length]}
function startDaily(){
  const p=dailyPick();P.dailyId=p[0];loadPz(p);
  if(P.dsolved===today())say('Bugungi masalani allaqachon yechgansiz. Yana bir bor yechib ko‘rishingiz mumkin — ertaga yangi masala chiqadi.','good')}
function dailyDone(ok){
  const t=today();if(P.dsolved===t||!ok)return;
  P.dsolved=t;const y=dayNum(t)-dayNum(P.dst.last||'2000-01-01');
  P.dst={last:t,n:y===1?P.dst.n+1:1};pSave();
  if(window.FZ.on&&window.FZ.on.saveStat)window.FZ.on.saveStat({dstreak:P.dst.n})}

/* ---- Masala poygasi: 3 daqiqa, 3 ta xatogacha ---- */
const RUSH_MS=180000;
function rushIntro(){
  clearInterval(P.rushT);P.rush=null;P.cur=null;G.st=fromFen(START);G.last=null;G.me='w';G.flip=false;P.state='idle';
  say('Masala poygasi: 3 daqiqada iloji boricha ko‘p masala yeching. Masalalar osondan boshlanib, borgan sari qiyinlashadi. 3 ta xato qilsangiz, poyga tugaydi.');render()}
function rushStart(){
  P.rush={start:Date.now(),score:0,miss:0,lvl:600,used:new Set(),res:[],over:false};
  clearInterval(P.rushT);P.rushT=setInterval(rushTick,200);rushNext()}
function rushNext(){
  const R=P.rush;if(!R||R.over)return;
  let pool=[];for(const w of[60,120,250,600,3000]){pool=P.list.filter(p=>Math.abs(p[3]-R.lvl)<=w&&!R.used.has(p[0]));if(pool.length>=3)break}
  const p=pickR(pool);R.used.add(p[0]);R.lvl+=R.score<10?70:45;loadPz(p,true)}
function rushTick(){
  const R=P.rush;if(!R||R.over){clearInterval(P.rushT);return}
  const left=RUSH_MS-(Date.now()-R.start);const el=$('#rushT');
  if(el){el.textContent=fmtClk(left);el.classList.toggle('low',left<20000)}
  if(left<=0)rushEnd('Vaqt tugadi')}
function rushHit(ok){
  const R=P.rush;if(!R||R.over)return;
  R.res.push(ok?1:0);if(ok)R.score++;else R.miss++;
  render();
  if(R.miss>=3){rushEnd('3 ta xato');return}
  P.timer=setTimeout(rushNext,ok?250:700)}
function rushEnd(why){
  const R=P.rush;if(!R||R.over)return;R.over=true;clearInterval(P.rushT);clearTimeout(P.timer);P.state='done';
  const rec=R.score>P.rushBest;if(rec){P.rushBest=R.score;pSave();if(window.FZ.on&&window.FZ.on.saveStat)window.FZ.on.saveStat({rush:R.score})}
  say(`${why}! Natija: ${R.score} ta masala.`+(rec?' Bu sizning yangi rekordingiz!':` Rekordingiz: ${P.rushBest}.`),rec?'good':'');render()}

function resetPuzzle(first,fast){
  clearTimeout(P.timer);const c=P.cur;if(!c)return;
  G.st=c.st0;G.last=null;G.hint=null;G.sel=-1;P.step=0;P.state='intro';
  G.me=c.st0.t==='w'?'b':'w';G.flip=G.me==='b';
  say(first?'Raqib yurishini kuzating…':'Yana bir bor urinib ko‘ring.');render();
  P.timer=setTimeout(()=>{if(P.cur!==c)return;pApply(c.mv[0]);P.step=1;pTurn()},fast?350:first?700:400)}
function pApply(u){const m=fromUci(G.st,u);G.st=make(G.st,m);G.last=m;snd(!!m.c)}
function pTurn(){P.state='play';G.legal=legal(G.st);G.hint=null;render();
  if(P.mode==='rush'){if(P.step===1)say(`${G.me==='w'?'Oqlar':'Qoralar'} yuradi.`);return}
  if(!P.failed&&P.step===1)say(`${G.me==='w'?'Oqlar':'Qoralar'} yuradi. Eng yaxshi yurishni toping!`)}

function pRate(win){
  if(P.mode!=='rated')return;
  if(P.helped&&win)return;
  const e=1/(1+10**((P.cur.r-P.rating)/400)),d=Math.round(32*((win?1:0)-e))||(win?1:-1);
  P.rating=Math.max(100,P.rating+d);P.delta=d;
  P.streak=win?P.streak+1:0;P.best=Math.max(P.best,P.streak);
  P.hist.push([P.cur.id,win?1:0]);pSave();
  if(window.FZ&&window.FZ.on&&window.FZ.on.puzzleRated)window.FZ.on.puzzleRated(P.rating)}

function puzzleMove(m){
  const c=P.cur,exp=c.mv[P.step],nst=make(G.st,m),mate=inCheck(nst)&&!legal(nst).length;
  if(uciOf(m)===exp||mate){
    G.st=nst;G.last=m;G.hint=null;snd(!!m.c);P.step++;
    if(mate||P.step>=c.mv.length){pSolved();return}
    P.state='wait';if(P.mode!=='rush')say(pickR(['To‘g‘ri! Davom eting.','Zo‘r! Endi keyingi yurish.','Aynan shunday!']),'good');render();
    P.timer=setTimeout(()=>{if(P.cur!==c)return;pApply(c.mv[P.step]);P.step++;pTurn()},P.mode==='rush'?300:550);
    return}
  if(P.mode==='rush'){G.st=nst;G.last=m;snd(false);P.state='done';say('Noto‘g‘ri! Keyingi masala…','bad');render();rushHit(false);return}
  if(!P.failed){P.failed=true;pRate(false)}
  const prev=G.st,prevLast=G.last;P.prevSt=prev;P.prevLast=prevLast;G.st=nst;G.last=m;snd(false);P.state='wrong';
  say('Bu yurish to‘g‘ri emas. Qayta urinib ko‘ring yoki “Yechim” tugmasini bosing.','bad');render();
  P.timer=setTimeout(()=>{if(P.cur!==c)return;G.st=prev;G.last=prevLast;pTurn()},800)}

function pSolved(){
  P.state='done';
  if(P.mode==='rush'){say('To‘g‘ri!','good');render();rushHit(true);return}
  if(P.mode==='daily'){const ok=!P.failed&&!P.solShown;dailyDone(true);
    say((P.failed?'Yechildi, lekin birinchi urinishda emas.':'Barakalla! Bugungi masala yechildi.')+` Ketma-ket ${P.dst.n} kun. Ertaga yangi masala chiqadi.`,'good');render();return}
  if(!P.failed)pRate(true);
  if(P.failed)say('Masala yechildi, lekin birinchi urinishda emas. Keyingisida omad!');
  else if(P.helped)say('Yechildi! Maslahat ishlatilgani uchun reyting o‘zgarmadi.','good');
  else say(pickR(['Barakalla! Masala to‘g‘ri yechildi.','Ajoyib! Siz buni topdingiz.','Zo‘r ish! Davom etamiz.'])+(P.streak>2?` Ketma-ket ${P.streak} ta to‘g‘ri!`:''),'good');
  render()}

function renderPuzzle(){
  for(const b of document.querySelectorAll('#ptabs button'))b.classList.toggle('on',b.dataset.m===P.mode);
  $('#pRated').hidden=P.mode!=='rated';$('#pDaily').hidden=P.mode!=='daily';$('#pRush').hidden=P.mode!=='rush';
  if(P.mode==='daily'){const sv=P.dsolved===today();
    $('#pDaily').innerHTML=`<div class="dcard"><h3>Kunlik masala · ${today().split('-').reverse().join('.')}</h3><p>Hamma uchun bugungi umumiy masala. Har kuni yechib, ketma-ket kunlar sonini oshiring.</p></div>
      <div class="rushtop" style="grid-template-columns:1fr 1fr"><div><span>Ketma-ket kunlar</span><b>${P.dst.n||0}</b></div><div><span>Bugun</span><b style="font-size:20px">${sv?'Yechildi ✓':'Yechilmagan'}</b></div></div>`}
  if(P.mode==='rush'){const R=P.rush;
    $('#pRush').innerHTML=R?`<div class="rushtop"><div><span>Vaqt</span><b id="rushT">${fmtClk(Math.max(0,RUSH_MS-(Date.now()-R.start)))}</b></div><div><span>Yechildi</span><b>${R.score}</b></div><div><span>Xatolar</span><b class="strk">${'<i>✗</i>'.repeat(R.miss)}${'✗'.repeat(3-R.miss)}</b></div></div>
      <div class="phist">${R.res.map(x=>`<i style="background:${x?'#4fae6f':'#de3f2c'}">${x?'✓':'✗'}</i>`).join('')}</div>${R.over?`<div class="dcard"><h3>Poyga tugadi</h3><p>Natija: <b class="big">${R.score}</b> · Rekordingiz: ${P.rushBest}</p></div>`:''}`
      :`<div class="dcard"><h3>Masala poygasi</h3><p>3 daqiqa · 3 ta xatogacha · masalalar borgan sari qiyinlashadi.</p><p style="margin-top:8px">Rekordingiz: <b class="big">${P.rushBest}</b></p></div>`}
  const pc=$('#pctl');
  if(P.mode==='rush'){for(const id of['#pHint','#pSol','#pRetry'])$(id).style.display='none';$('#pNext').textContent=!P.rush||P.rush.over?'Poygani boshlash':'Tugatish';return}
  for(const id of['#pHint','#pSol','#pRetry'])$(id).style.display='';
  $('#pRate').textContent=P.rating;
  const d=$('#pDelta');d.textContent=P.delta==null?'':(P.delta>0?'+':'')+P.delta;d.className=P.delta>0?'up':P.delta<0?'dn':'';
  $('#pStreak').textContent=P.streak;
  const c=P.cur;
  $('#pInfo').innerHTML=c?`Masala reytingi: ${c.r}<div class="tags">${c.th.filter(t=>THEMES[t]&&!['short','long','veryLong','oneMove','advantage','crushing'].includes(t)).map(t=>`<span>${THEMES[t]}</span>`).join('')||'<span>Taktika</span>'}</div>`:'Yuklanmoqda…';
  $('#pHist').innerHTML=P.hist.slice(-14).map(([,w])=>`<i style="background:${w?'#4fae6f':'#de3f2c'}">${w?'✓':'✗'}</i>`).join('')||'<span style="color:var(--mut);font-size:13px;font-weight:700">Hali masala yechilmadi.</span>';
  const done=P.state==='done',on=!!c;
  $('#pHint').disabled=!on||done||P.state!=='play';$('#pSol').disabled=!on||done||P.state==='intro';$('#pRetry').disabled=!on||P.state==='intro';
  $('#pNext').textContent=P.mode==='daily'?'Reytingli masalalarga o‘tish':done?'Keyingi masala':'O‘tkazib yuborish'}

$('#pHint').onclick=()=>{if(P.state!=='play')return;const m=fromUci(G.st,P.cur.mv[P.step]);
  if(!P.helped||!G.hint){P.helped=true;G.hint={f:m.f,t:-1};say('Shu donani yuring. Yana bossangiz, qayerga yurishni ko‘rsataman.','good')}
  else{G.hint={f:m.f,t:m.t};say(`Yurish: ${san(G.st,m,G.legal)}.`,'good')}
  G.sel=-1;render()};
$('#pSol').onclick=()=>{if(!P.cur||P.state==='done')return;clearTimeout(P.timer);
  if(!P.failed){P.failed=true;pRate(false)}
  if(P.state==='wrong'){G.st=P.prevSt;G.last=P.prevLast}
  const c=P.cur;P.state='wait';G.sel=-1;G.hint=null;render();say('Yechimni ko‘rsatyapman…');
  const stepf=()=>{if(P.cur!==c)return;if(P.step>=c.mv.length){P.state='done';say(`Yechim: ${pvSan(c.st0,c.mv).split(' ').slice(1).join(' ')}. Keyingi masalada albatta topasiz!`);render();return}
    pApply(c.mv[P.step]);P.step++;render();P.timer=setTimeout(stepf,700)};
  P.timer=setTimeout(stepf,300)};
$('#pRetry').onclick=()=>resetPuzzle(false);
$('#pFlip').onclick=()=>{G.flip=!G.flip;render()};
$('#pNext').onclick=()=>{
  if(P.mode==='rush'){if(!P.list)return;if(!P.rush||P.rush.over)rushStart();else rushEnd('Poyga to‘xtatildi');return}
  if(P.mode==='daily'){P.mode='rated';pSave();startPuzzle();return}
  if(P.cur&&P.state!=='done'&&!P.failed){P.failed=true;pRate(false)}startPuzzle()};
$('#ptabs').onclick=e=>{const b=e.target.closest('button');if(!b||b.dataset.m===P.mode)return;
  if(P.rush&&!P.rush.over)rushEnd('Poyga to‘xtatildi');
  P.mode=b.dataset.m;pSave();startPuzzle()};
$('#pTheme').onchange=e=>{P.theme=e.target.value;pSave();startPuzzle()};

const side=document.querySelector('.side');
$('#burger').onclick=()=>side.classList.toggle('open');
$('#visBtn').onclick=()=>{side.classList.remove('open');renderVis();$('#visOv').style.display='flex'};
$('#visX').onclick=()=>{$('#visOv').style.display='none'};
$('#visOv').addEventListener('click',e=>{if(e.target.id==='visOv'){$('#visOv').style.display='none';return}
  const b=e.target.closest('[data-bt],[data-ps]');if(!b)return;if(b.dataset.bt)VIS.bt=b.dataset.bt;else VIS.ps=b.dataset.ps;saveVis()});
$('#visSnd').onchange=e=>{VIS.snd=e.target.checked;saveVis();if(VIS.snd)snd(false)};
$('#visCo').onchange=e=>{VIS.co=e.target.checked;saveVis()};
$('#visPre').onchange=e=>{VIS.pre=e.target.checked;saveVis()};
$('#visLang').onclick=e=>{const b=e.target.closest('[data-lang]');if(!b)return;try{localStorage.setItem('ace-lang',b.dataset.lang)}catch(x){}location.reload()};
$('#scrim').onclick=()=>side.classList.remove('open');
for(const q of document.querySelectorAll('.qnav [data-q]'))q.onclick=()=>document.querySelector(`.nav[data-mode="${q.dataset.q}"]`).click();
for(const b of document.querySelectorAll('.nav[data-mode]'))b.addEventListener('click',()=>side.classList.remove('open'));
for(const b of document.querySelectorAll('.nav[data-mode]'))b.onclick=()=>{
  const md=b.dataset.mode;
  const go=()=>{try{history.replaceState(null,'',md==='puzzle'?'#masalalar':md==='online'?'#onlayn':md==='profile'?'#profil':md==='leader'?'#reyting':md==='learn'?'#organish':location.pathname+location.search)}catch(e){}
    G.fromOnline=false;if(md==='puzzle')startPuzzle();else if(md==='learn'){if(window.LEARN)window.LEARN.open()}else if(md==='train'){if(window.TRAIN)window.TRAIN.open()}else if(md==='leader'){if(window.FZ.on)window.FZ.on.openLeader();else{setPhase('leader');$('#leaderPage').innerHTML='<p class="pnote">Yuklanmoqda…</p>'}}else if(md==='profile'){if(window.FZ.on)window.FZ.on.openProfile();else{setPhase('profile');$('#profilePage').innerHTML='<p class="pnote">Yuklanmoqda…</p>'}}else if(md==='online'){if(window.FZ.on)window.FZ.on.open();else{setPhase('online');$('#online').innerHTML='<p class="pnote">Onlayn modul yuklanmoqda…</p>'}}else toSetup()};
  if(G.phase==='online'&&window.FZ.on&&window.FZ.on.busy()){if(md!=='online')say('Avval joriy onlayn o‘yinni yakunlang (taslim bo‘lish yoki durang).','bad');return}
  if(G.phase==='game'&&!G.over&&G.moves.length)modal('O‘yinni tark etasizmi?','Joriy o‘yin yakunlanmay qoladi.',[['Yo‘q',null],['Ha, chiqish',go,1]]);
  else go()};

/* ---- PWA: telefonga o'rnatish ---- */
let instEv=null;
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function instUI(){const can=!standalone&&(!!instEv||isIOS);let x=false;try{x=localStorage.getItem('ace-inst-x')==='1'}catch(e){}
  $('#instBtn').hidden=!can;$('#ibar').hidden=!can||x}
async function doInstall(){
  if(instEv){instEv.prompt();try{await instEv.userChoice}catch(e){}instEv=null;instUI()}
  else if(isIOS)modal('Telefonga o‘rnatish','Safari brauzerida pastdagi «Ulashish» tugmasini bosing (kvadrat va yuqoriga strelka). Keyin «Add to Home Screen» («На экран Домой») bandini tanlang. Ace Chess belgisi telefon ekraningizda paydo bo‘ladi.',[['Tushunarli',null,1]])}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();instEv=e;instUI()});
addEventListener('appinstalled',()=>{instEv=null;instUI();say('Ace Chess telefoningizga o‘rnatildi! Endi uni ekrandagi belgidan ochishingiz mumkin.','good')});
$('#instBtn').onclick=doInstall;$('#ibarOk').onclick=doInstall;
$('#ibarX').onclick=()=>{try{localStorage.setItem('ace-inst-x','1')}catch(e){}instUI()};
instUI();
if('serviceWorker' in navigator&&location.protocol!=='file:')addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));

say('Salom! Men murabbiy Kamolaman. Birga o‘ynaymiz va yo‘l-yo‘lakay strategiyani o‘rgataman. Tayyor bo‘lsangiz, rang va darajani tanlang.');
renderSetup();setPhase('setup');render();
if(location.hash==='#masalalar')startPuzzle();
else if(!['#onlayn','#profil','#organish','#reyting'].includes(location.hash)&&!new URLSearchParams(location.search).get('o'))restoreGame();
window.__P=P;
window.FZ={runPre,canMove:()=>canMove(),pvSan,sfGo,sfMulti,SF,wp,sanU,toFen,CLS,ACC,LEVELS,startGame,archAdd,endGame,remain,get custom(){return G.custom},gen,parseFen,arrowsSvg,pimg,G,P,pSave,renderPuzzle,$,say,render,setPhase,toSetup,modal,snd,legal,make,fromFen,fromUci,uciOf,san,fig,key,endState,inCheck,startReview,TCS,START,pickR,on:null};
window.__T={fromFen,legal,make,think,G};
}
