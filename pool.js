import { useState, useEffect, useRef } from "react";

const W=360,H=600,BALL_R=11,FRICTION=0.980;
const WALL={left:40,right:W-40,top:36,bottom:H-36};
const POCKET_R=19;
const POCKETS=[
  {x:WALL.left,y:WALL.top},{x:WALL.right,y:WALL.top},
  {x:WALL.left,y:H/2},{x:WALL.right,y:H/2},
  {x:WALL.left,y:WALL.bottom},{x:WALL.right,y:WALL.bottom},
];
const BCOLORS=['#fff','#f59e0b','#3b82f6','#ef4444','#7c3aed','#f97316','#10b981','#dc2626','#222','#fde68a','#93c5fd','#fca5a5','#c4b5fd','#fed7aa','#6ee7b7','#fecaca'];

const AI_LEVELS=[
  {id:'easy',  name:'쉬움',  color:'#10b981',err:0.55,minPow:30,maxPow:55,coin:10},
  {id:'normal',name:'보통',  color:'#f59e0b',err:0.28,minPow:45,maxPow:70,coin:25},
  {id:'hard',  name:'어려움',color:'#ef4444',err:0.10,minPow:58,maxPow:85,coin:50},
  {id:'expert',name:'전문가',color:'#a855f7',err:0.04,minPow:65,maxPow:92,coin:100},
  {id:'master',name:'마스터',color:'#f97316',err:0.01,minPow:70,maxPow:95,coin:200},
  {id:'legend',name:'레전드',color:'#fff',   err:0.003,minPow:75,maxPow:98,coin:500},
];

const RARITY_INFO={
  trash: {name:'쓰레기',color:'#4b5563',glow:'rgba(75,85,99,0.2)'},
  common:{name:'일반',  color:'#9ca3af',glow:'rgba(156,163,175,0.2)'},
  rare:  {name:'레어',  color:'#3b82f6',glow:'rgba(59,130,246,0.4)'},
  epic:  {name:'에픽',  color:'#a855f7',glow:'rgba(168,85,247,0.5)'},
  legend:{name:'레전드',color:'#fbbf24',glow:'rgba(251,191,36,0.6)'},
};

const SKINS=[
  {id:'dirt',   name:'흙탕물',   rarity:'trash', table:'#3d2b1a',cloth:'#2a1a0a',cushion:'#4a3020',cue:'#8B4513',tableEff:'none',hitEff:'dust',   desc:'그냥 흙이다'},
  {id:'rust',   name:'녹슨 철판',rarity:'trash', table:'#4a2a00',cloth:'#3a1a00',cushion:'#5a3a10',cue:'#8B4513',tableEff:'none',hitEff:'dust',   desc:'녹이 슬었다'},
  {id:'classic',name:'클래식',   rarity:'common',table:'#065f46',cloth:'#064e3b',cushion:'#78350f',cue:'#d4a574',tableEff:'none',hitEff:'normal', desc:'기본 당구대'},
  {id:'wood',   name:'원목',     rarity:'common',table:'#7c3a00',cloth:'#5c2800',cushion:'#3d1900',cue:'#c8a87c',tableEff:'none',hitEff:'normal', desc:'자연 원목'},
  {id:'ocean',  name:'오션',     rarity:'rare',  table:'#0c4a6e',cloth:'#082f49',cushion:'#075985',cue:'#38bdf8',tableEff:'wave',hitEff:'splash', desc:'파도가 치는 테이블'},
  {id:'fire',   name:'파이어',   rarity:'rare',  table:'#7f1d1d',cloth:'#450a0a',cushion:'#991b1b',cue:'#f97316',tableEff:'fire',hitEff:'fire',   desc:'불꽃 당구대'},
  {id:'forest', name:'포레스트', rarity:'rare',  table:'#14532d',cloth:'#052e16',cushion:'#166534',cue:'#4ade80',tableEff:'none',hitEff:'normal', desc:'숲 속 당구대'},
  {id:'neon',   name:'네온',     rarity:'epic',  table:'#0a0a1a',cloth:'#030314',cushion:'#4c1d95',cue:'#a855f7',tableEff:'neon',hitEff:'neon',   desc:'사이버 네온'},
  {id:'galaxy', name:'갤럭시',   rarity:'epic',  table:'#0f0c29',cloth:'#09061c',cushion:'#302b63',cue:'#818cf8',tableEff:'stars',hitEff:'star',  desc:'우주 테이블'},
  {id:'gold',   name:'황금',     rarity:'epic',  table:'#451a03',cloth:'#3b1500',cushion:'#92400e',cue:'#fbbf24',tableEff:'sparkle',hitEff:'gold',desc:'황금 당구대'},
  {id:'diamond',name:'다이아몬드',rarity:'legend',table:'#1a1a2e',cloth:'#0d0d1a',cushion:'#00d4ff',cue:'#00d4ff',tableEff:'diamond',hitEff:'diamond',desc:'전설의 다이아'},
  {id:'godly',  name:'신의 당구대',rarity:'legend',table:'#000',cloth:'#000',cushion:'#fff',cue:'#fff',tableEff:'godly',hitEff:'godly',desc:'신이 사용하는 테이블'},
];

const BOXES=[
  {id:'normal', name:'일반 상자',   emoji:'📦',price:50, color:'#6b7280',
   rates:{trash:40,common:35,rare:20,epic:4,legend:1}},
  {id:'premium',name:'프리미엄 상자',emoji:'💎',price:200,color:'#a855f7',
   rates:{trash:0,common:10,rare:35,epic:40,legend:15}},
];

const TUT=[
  {img:'🎱',title:'기본 규칙',desc:'흰공으로 공을 쳐서 6개 포켓에 넣어요\n\n단색(1~7) vs 줄무늬(9~15)\n처음 넣은 공 종류가 내 타입\n내 공 다 넣고 마지막에 8번 넣으면 승리!'},
  {img:'🎯',title:'조준',desc:'화면 터치 드래그로 큐스틱 방향 조절\n조준선이 공 방향을 보여줘요'},
  {img:'💥',title:'파워',desc:'POWER 버튼 꾹 누르면 충전\n손 떼면 슛!\n\n초록→노랑→빨강 순으로 강해져요'},
  {img:'⚠️',title:'파울',desc:'흰공이 포켓에 들어가면 파울!\n상대방이 흰공 위치 선택\n\n8번 공 일찍 넣으면 즉시 패배'},
  {img:'💰',title:'코인과 상자',desc:'AI 이기면 코인 획득!\n난이도 높을수록 많이 받아요\n\n코인으로 상자 구매 후 스킨 뽑기\n레전드 스킨은 화려한 이펙트!'},
];

const K='pool_v7';
async function sGet(k){try{const r=await window.storage.get(k,true);return r?r.value:null;}catch{return null;}}
async function sSet(k,v){try{await window.storage.set(k,v,true);}catch{}}
function hashPw(pw){let h=0;for(let i=0;i<pw.length;i++)h=(Math.imul(31,h)+pw.charCodeAt(i))|0;return h.toString(36);}
function dd(a,b){return Math.sqrt((a.x-b.x)**2+(a.y-b.y)**2);}
function shade(c,p){try{const n=parseInt(c.slice(1),16);const r=Math.max(0,Math.min(255,((n>>16)&0xff)+p));const g=Math.max(0,Math.min(255,((n>>8)&0xff)+p));const b=Math.max(0,Math.min(255,(n&0xff)+p));return '#'+((r<<16)|(g<<8)|b).toString(16).padStart(6,'0');}catch{return c;}}

function rollSkin(boxId){
  const box=BOXES.find(b=>b.id===boxId);
  const total=Object.values(box.rates).reduce((a,b)=>a+b,0);
  let r=Math.random()*total;
  let rarity='common';
  for(const [k,v] of Object.entries(box.rates)){r-=v;if(r<=0){rarity=k;break;}}
  const pool=SKINS.filter(s=>s.rarity===rarity);
  if(pool.length===0)return SKINS[2];
  return pool[Math.floor(Math.random()*pool.length)];
}

function resolveCol(a,b){
  const dx=b.x-a.x,dy=b.y-a.y,d=Math.sqrt(dx*dx+dy*dy);
  if(d<0.001||d>=BALL_R*2)return;
  const nx=dx/d,ny=dy/d,ov=BALL_R*2-d;
  a.x-=nx*ov*0.5;a.y-=ny*ov*0.5;b.x+=nx*ov*0.5;b.y+=ny*ov*0.5;
  const tx=-ny,ty=nx;
  const at=a.vx*tx+a.vy*ty,bt=b.vx*tx+b.vy*ty;
  const an=a.vx*nx+a.vy*ny,bn=b.vx*nx+b.vy*ny;
  const e=0.96;
  a.vx=tx*at+nx*bn*e;a.vy=ty*at+ny*bn*e;
  b.vx=tx*bt+nx*an*e;b.vy=ty*bt+ny*an*e;
}

function wallBounce(b){
  const r=BALL_R,e=0.82;
  if(b.x-r<WALL.left){b.x=WALL.left+r;b.vx=Math.abs(b.vx)*e;}
  if(b.x+r>WALL.right){b.x=WALL.right-r;b.vx=-Math.abs(b.vx)*e;}
  if(b.y-r<WALL.top){b.y=WALL.top+r;b.vy=Math.abs(b.vy)*e;}
  if(b.y+r>WALL.bottom){b.y=WALL.bottom-r;b.vy=-Math.abs(b.vy)*e;}
}

function isMoving(balls){return balls.some(b=>!b.sunk&&(Math.abs(b.vx)>0.04||Math.abs(b.vy)>0.04));}

function makeBalls(){
  const balls=[];
  balls.push({id:0,x:W/2,y:H*0.75,vx:0,vy:0,color:'#fff',num:0,sunk:false,stripe:false});
  const sy=H*0.18,gap=BALL_R*2.08;
  const order=[1,9,2,10,8,3,11,4,12,5,13,6,14,7,15];
  const pos=[[-2,0],[-1,0],[0,0],[1,0],[2,0],[-1.5,1],[-0.5,1],[0.5,1],[1.5,1],[-1,2],[0,2],[1,2],[-0.5,3],[0.5,3],[0,4]];
  pos.forEach(([c,r],i)=>{
    const n=order[i];
    balls.push({id:n,x:W/2+c*gap,y:sy+r*gap,vx:0,vy:0,color:BCOLORS[n],num:n,sunk:false,stripe:n>=9});
  });
  return balls;
}

function aiShoot(balls,aiType,level){
  const wb=balls.find(b=>b.id===0&&!b.sunk);
  if(!wb)return{angle:-Math.PI/2,power:50};
  const lv=AI_LEVELS.find(l=>l.id===level)||AI_LEVELS[1];
  const targets=balls.filter(b=>!b.sunk&&(aiType==='solid'?(b.id>=1&&b.id<=7):(b.id>=9&&b.id<=15)));
  let target=null;
  if(targets.length===0){target=balls.find(b=>b.id===8&&!b.sunk);}
  else if(lv.id==='easy'&&Math.random()<0.5){target=targets[Math.floor(Math.random()*targets.length)];}
  else{let best=9999;targets.forEach(t=>{const s=Math.min(...POCKETS.map(p=>dd(t,p)))+dd(wb,t)*0.3;if(s<best){best=s;target=t;}});}
  if(!target)return{angle:Math.random()*Math.PI*2,power:lv.minPow};
  if(lv.id==='easy'&&Math.random()<0.45){
    return{angle:Math.atan2(target.y-wb.y,target.x-wb.x)+(Math.random()-.5)*lv.err*2,power:lv.minPow+Math.random()*(lv.maxPow-lv.minPow)};
  }
  const sorted=[...POCKETS].sort((a,b)=>dd(target,a)-dd(target,b));
  const pocket=sorted[lv.id==='normal'&&Math.random()<0.3?1:0];
  const pa=Math.atan2(pocket.y-target.y,pocket.x-target.x);
  const hx=target.x-Math.cos(pa)*(BALL_R*2),hy=target.y-Math.sin(pa)*(BALL_R*2);
  return{angle:Math.atan2(hy-wb.y,hx-wb.x)+(Math.random()-.5)*lv.err*2,power:lv.minPow+Math.random()*(lv.maxPow-lv.minPow)};
}

const CSS=`
  @keyframes tw{0%,100%{opacity:.35}50%{opacity:.04}}
  @keyframes gachaIn{0%{transform:scale(0);opacity:0}60%{transform:scale(1.15)}100%{transform:scale(1);opacity:1}}
  @keyframes gachaShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}
  @keyframes legendPulse{0%,100%{opacity:.4}50%{opacity:.8}}
  @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
`;

export default function App(){
  const [screen,setScreen]=useState('loading');
  const [accounts,setAccounts]=useState({});
  const [lm,setLm]=useState('login');
  const [inpId,setInpId]=useState('');
  const [inpPw,setInpPw]=useState('');
  const [lerr,setLerr]=useState('');
  const [user,setUser]=useState('');
  const [stats,setStats]=useState({win:0,lose:0,games:0,coins:100,ownedSkins:['classic'],activeSkin:'classic'});
  const [aiLevel,setAiLevel]=useState('normal');
  const [uiTurn,setUiTurn]=useState('player');
  const [uiPhase,setUiPhase]=useState('aim');
  const [uiMsg,setUiMsg]=useState('');
  const [uiPower,setUiPower]=useState(0);
  const [uiType,setUiType]=useState(null);
  const [tutStep,setTutStep]=useState(0);
  const [won,setWon]=useState(false);
  const [coinEarned,setCoinEarned]=useState(0);
  const [gacha,setGacha]=useState(null);

  const canvasRef=useRef(null);
  const G=useRef(null);
  const rafRef=useRef(null);
  const powering=useRef(false);
  const powerVal=useRef(0);
  const powerDir=useRef(1);
  const aimAngle=useRef(Math.PI/2);
  const aiTimer=useRef(null);
  const particles=useRef([]);
  const tTime=useRef(0);
  const accsRef=useRef(accounts);accsRef.current=accounts;
  const userRef=useRef(user);userRef.current=user;
  const statsRef=useRef(stats);statsRef.current=stats;
  const aiLvRef=useRef(aiLevel);aiLvRef.current=aiLevel;

  useEffect(()=>{
    sGet(K).then(d=>{
      try{
        if(d){const p=JSON.parse(d);const a=p.accounts||{};setAccounts(a);
          if(p.lastUser&&a[p.lastUser]){
            const st=a[p.lastUser].stats||{};
            setUser(p.lastUser);
            setStats({win:st.win||0,lose:st.lose||0,games:st.games||0,coins:st.coins==null?100:st.coins,ownedSkins:st.ownedSkins||['classic'],activeSkin:st.activeSkin||'classic'});
            setScreen('menu');return;
          }
        }
      }catch{}
      setScreen('login');
    });
  },[]);

  function saveAll(a,uid){sSet(K,JSON.stringify({accounts:a,lastUser:uid}));}

  function doAuth(){
    const id=inpId.trim();
    if(id.length<2){setLerr('아이디 2자 이상');return;}
    if(inpPw.length<4){setLerr('비밀번호 4자 이상');return;}
    const a={...accsRef.current},hash=hashPw(inpPw);
    if(lm==='signup'){
      if(a[id]){setLerr('이미 있는 아이디');return;}
      a[id]={pw:hash,stats:{win:0,lose:0,games:0,coins:100,ownedSkins:['classic'],activeSkin:'classic'}};
      setAccounts(a);setUser(id);setStats(a[id].stats);saveAll(a,id);setLerr('');setScreen('menu');
    }else{
      if(!a[id]){setLerr('없는 아이디');return;}
      if(a[id].pw!==hash){setLerr('비밀번호 틀림');return;}
      const st=a[id].stats||{};
      setUser(id);setStats({win:st.win||0,lose:st.lose||0,games:st.games||0,coins:st.coins==null?100:st.coins,ownedSkins:st.ownedSkins||['classic'],activeSkin:st.activeSkin||'classic'});
      saveAll(a,id);setLerr('');setScreen('menu');
    }
  }
  function logout(){setUser('');saveAll(accsRef.current,'');setScreen('login');}

  function saveStats(ns){
    setStats(ns);
    const a={...accsRef.current};
    if(a[userRef.current]){a[userRef.current].stats=ns;setAccounts(a);saveAll(a,userRef.current);}
  }

  function startGame(){
    G.current={balls:makeBalls(),phase:'aim',turn:'player',playerType:null,aiType:null,sunkThisTurn:[],score:{solid:0,stripe:0}};
    aimAngle.current=Math.PI/2;powerVal.current=0;powering.current=false;
    particles.current=[];tTime.current=0;
    setUiTurn('player');setUiPhase('aim');setUiMsg('');setUiPower(0);setUiType(null);
    setScreen('game');
  }

  function physStep(){
    const g=G.current;if(!g)return;
    const alive=g.balls.filter(b=>!b.sunk);
    alive.forEach(b=>{
      b.x+=b.vx;b.y+=b.vy;b.vx*=FRICTION;b.vy*=FRICTION;
      if(Math.abs(b.vx)<0.015)b.vx=0;if(Math.abs(b.vy)<0.015)b.vy=0;
      wallBounce(b);
    });
    alive.forEach(b=>{
      if(b.sunk)return;
      POCKETS.forEach(p=>{if(dd(b,p)<POCKET_R*1.1){b.sunk=true;b.vx=0;b.vy=0;g.sunkThisTurn.push(b.id);}});
    });
    const active=alive.filter(b=>!b.sunk);
    for(let i=0;i<active.length;i++)for(let j=i+1;j<active.length;j++)resolveCol(active[i],active[j]);
  }

  function spawnParticles(x,y,sk){
    const colMap={dust:['#a16207','#92400e'],normal:['#fff','#fbbf24'],splash:['#38bdf8','#7dd3fc'],fire:['#f97316','#ef4444'],neon:['#a855f7','#c084fc'],star:['#818cf8','#fff'],gold:['#fbbf24','#fde68a'],diamond:['#00d4ff','#fff'],godly:['#fff','#fbbf24']};
    const cols=colMap[sk.hitEff]||['#fff'];
    for(let i=0;i<10;i++){
      const a=Math.random()*Math.PI*2,s=2+Math.random()*4;
      particles.current.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:1,color:cols[Math.floor(Math.random()*cols.length)],size:2+Math.random()*4});
    }
  }

  function afterShot(){
    const g=G.current;if(!g)return;
    const wb=g.balls.find(b=>b.id===0);
    const ws=g.sunkThisTurn.includes(0);
    const e8=g.sunkThisTurn.includes(8);
    const ss=g.sunkThisTurn.filter(id=>id>=1&&id<=7).length;
    const rs=g.sunkThisTurn.filter(id=>id>=9&&id<=15).length;
    if(!g.playerType&&(ss>0||rs>0)){
      if(g.turn==='player'){g.playerType=ss>0?'solid':'stripe';g.aiType=g.playerType==='solid'?'stripe':'solid';}
      else{g.aiType=ss>0?'solid':'stripe';g.playerType=g.aiType==='solid'?'stripe':'solid';}
      setUiType(g.playerType);
    }
    if(e8){
      const ms=g.balls.filter(b=>b.id>=1&&b.id<=7&&!b.sunk).length;
      const mr=g.balls.filter(b=>b.id>=9&&b.id<=15&&!b.sunk).length;
      let pw=false;
      if(g.turn==='player'){if(g.playerType==='solid')pw=ms===0&&!ws;else if(g.playerType==='stripe')pw=mr===0&&!ws;}
      endGame(pw);return;
    }
    if(ws&&wb){
      wb.sunk=false;wb.vx=0;wb.vy=0;
      if(g.turn==='ai'){
        wb.x=W/2;wb.y=H*0.78;g.phase='placing';g.turn='player';g.sunkThisTurn=[];
        setUiPhase('placing');setUiTurn('player');setUiMsg('AI 파울! 흰공 위치 탭');return;
      }else{
        let ax,ay,t=0;
        do{ax=WALL.left+BALL_R*2+Math.random()*(WALL.right-WALL.left-BALL_R*4);ay=WALL.top+BALL_R*2+Math.random()*(WALL.bottom-WALL.top-BALL_R*4);t++;}
        while(t<100&&g.balls.filter(b=>!b.sunk&&b.id!==0).some(b=>dd({x:ax,y:ay},b)<BALL_R*2.2));
        wb.x=ax;wb.y=ay;setUiMsg('파울!');
      }
    }
    g.sunkThisTurn=[];
    const myType=g.turn==='player'?g.playerType:g.aiType;
    const scored=(myType==='solid'&&ss>0)||(myType==='stripe'&&rs>0);
    if(!scored||ws)g.turn=g.turn==='player'?'ai':'player';
    g.phase='aim';
    setUiTurn(g.turn);setUiPhase('aim');
    if(!ws&&!e8)setUiMsg(ss+rs>0?'🎱 '+(ss+rs)+'개!':'');
    if(g.turn==='ai')aiTimer.current=setTimeout(()=>doAiShot(),1000);
  }

  function endGame(playerWon){
    const g=G.current;if(!g)return;g.phase='ended';
    const lv=AI_LEVELS.find(l=>l.id===aiLvRef.current)||AI_LEVELS[1];
    const earned=playerWon?lv.coin:0;
    const st=statsRef.current;
    const ns={...st,win:st.win+(playerWon?1:0),lose:st.lose+(playerWon?0:1),games:st.games+1,coins:(st.coins||0)+earned};
    saveStats(ns);setCoinEarned(earned);setWon(playerWon);setScreen('result');
  }

  function doShoot(angle,power){
    const g=G.current;if(!g||g.phase!=='aim')return;
    const wb=g.balls.find(b=>b.id===0&&!b.sunk);if(!wb)return;
    wb.vx=Math.cos(angle)*power*0.17;wb.vy=Math.sin(angle)*power*0.17;
    g.phase='moving';g.sunkThisTurn=[];powerVal.current=0;
    setUiPhase('moving');setUiPower(0);
    const sk=SKINS.find(s=>s.id===(statsRef.current.activeSkin||'classic'))||SKINS[2];
    spawnParticles(wb.x,wb.y,sk);
  }

  function doAiShot(){
    const g=G.current;if(!g||g.phase!=='aim'||g.turn!=='ai')return;
    if(isMoving(g.balls)){aiTimer.current=setTimeout(()=>doAiShot(),300);return;}
    const type=g.aiType||(Math.random()<0.5?'solid':'stripe');
    const {angle,power}=aiShoot(g.balls,type,aiLvRef.current);
    const wb=g.balls.find(b=>b.id===0&&!b.sunk);
    if(wb){const sk=SKINS.find(s=>s.id===(statsRef.current.activeSkin||'classic'))||SKINS[2];spawnParticles(wb.x,wb.y,sk);}
    doShoot(angle,power);
  }

  function openBox(boxId){
    const box=BOXES.find(b=>b.id===boxId);
    if((stats.coins||0)<box.price)return;
    const result=rollSkin(boxId);
    const ns={...stats,coins:(stats.coins||0)-box.price};
    if(!ns.ownedSkins.includes(result.id))ns.ownedSkins=[...ns.ownedSkins,result.id];
    saveStats(ns);
    setGacha({result,boxId});
  }

  useEffect(()=>{
    if(screen!=='game')return;
    let running=true;
    function loop(){
      if(!running)return;
      const g=G.current;
      if(g&&g.phase==='moving'){physStep();if(!isMoving(g.balls))afterShot();}
      if(g&&g.phase==='aim'&&g.turn==='player'&&powering.current){
        powerVal.current=Math.min(100,Math.max(0,powerVal.current+powerDir.current*2));
        if(powerVal.current>=100)powerDir.current=-1;
        if(powerVal.current<=0)powerDir.current=1;
        setUiPower(Math.round(powerVal.current));
      }
      tTime.current+=0.02;
      particles.current=particles.current.filter(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=0.15;p.life-=0.04;p.vx*=0.92;return p.life>0;});
      drawCanvas();
      rafRef.current=requestAnimationFrame(loop);
    }
    rafRef.current=requestAnimationFrame(loop);
    return()=>{running=false;cancelAnimationFrame(rafRef.current);clearTimeout(aiTimer.current);};
  },[screen]);

  function drawCanvas(){
    const c=canvasRef.current;if(!c)return;
    const ctx=c.getContext('2d');
    const g=G.current;if(!g)return;
    const sk=SKINS.find(s=>s.id===(statsRef.current.activeSkin||'classic'))||SKINS[2];
    const t=tTime.current;
    ctx.clearRect(0,0,W,H);
    ctx.fillStyle=sk.cloth;ctx.fillRect(0,0,W,H);

    // 테이블 이펙트
    if(sk.tableEff==='wave'){
      for(let i=0;i<4;i++){
        const y=(t*25+i*90)%H;
        ctx.strokeStyle='rgba(56,189,248,'+(0.06-i*0.01)+')';ctx.lineWidth=2;
        ctx.beginPath();ctx.moveTo(WALL.left,y);
        for(let x=WALL.left;x<=WALL.right;x+=6)ctx.lineTo(x,y+Math.sin(x*0.05+t)*7);
        ctx.stroke();
      }
    }
    if(sk.tableEff==='fire'){
      for(let i=0;i<6;i++){
        const fx=WALL.left+((i*113+t*20)%(WALL.right-WALL.left));
        const fy=WALL.bottom-20-Math.abs(Math.sin(t*2+i))*30;
        const grad=ctx.createRadialGradient(fx,fy,0,fx,fy,18);
        grad.addColorStop(0,'rgba(251,146,60,0.12)');grad.addColorStop(1,'transparent');
        ctx.fillStyle=grad;ctx.fillRect(fx-18,fy-18,36,36);
      }
    }
    if(sk.tableEff==='neon'){
      ctx.strokeStyle='rgba(168,85,247,'+(0.12+Math.sin(t)*0.04)+')';ctx.lineWidth=2;
      ctx.strokeRect(WALL.left+8,WALL.top+8,WALL.right-WALL.left-16,WALL.bottom-WALL.top-16);
    }
    if(sk.tableEff==='stars'){
      for(let i=0;i<18;i++){
        const sx=WALL.left+((i*137+t*4)%(WALL.right-WALL.left));
        const sy=WALL.top+((i*97+t*3)%(WALL.bottom-WALL.top));
        ctx.fillStyle='rgba(199,210,254,'+(Math.sin(t*2+i)*0.15+0.15)+')';
        ctx.beginPath();ctx.arc(sx,sy,1+Math.sin(t+i)*0.5,0,Math.PI*2);ctx.fill();
      }
    }
    if(sk.tableEff==='sparkle'){
      for(let i=0;i<5;i++){
        const sx=WALL.left+((i*113+t*7)%(WALL.right-WALL.left));
        const sy=WALL.top+((i*89+t*5)%(WALL.bottom-WALL.top));
        ctx.fillStyle='rgba(251,191,36,'+(Math.sin(t*3+i)*0.2+0.25)+')';
        ctx.beginPath();ctx.arc(sx,sy,2,0,Math.PI*2);ctx.fill();
      }
    }
    if(sk.tableEff==='diamond'){
      ctx.strokeStyle='rgba(0,212,255,'+(0.08+Math.sin(t)*0.04)+')';ctx.lineWidth=1;
      for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(W/2,H/2,60+i*40,0,Math.PI*2);ctx.stroke();}
    }
    if(sk.tableEff==='godly'){
      const gr=ctx.createRadialGradient(W/2,H/2,0,W/2,H/2,200);
      gr.addColorStop(0,'rgba(255,255,255,'+(0.04+Math.sin(t)*0.02)+')');
      gr.addColorStop(1,'transparent');
      ctx.fillStyle=gr;ctx.fillRect(0,0,W,H);
    }

    // 쿠션
    ctx.fillStyle=sk.cushion;
    ctx.fillRect(0,0,W,WALL.top-POCKET_R+2);
    ctx.fillRect(0,WALL.bottom+POCKET_R-2,W,H);
    ctx.fillRect(0,0,WALL.left-POCKET_R+2,H);
    ctx.fillRect(WALL.right+POCKET_R-2,0,W,H);

    // 포켓
    POCKETS.forEach(p=>{
      ctx.fillStyle='#000';ctx.beginPath();ctx.arc(p.x,p.y,POCKET_R,0,Math.PI*2);ctx.fill();
      if(sk.rarity==='legend'){
        ctx.strokeStyle=RARITY_INFO[sk.rarity].color;ctx.lineWidth=1.5;
        ctx.shadowColor=RARITY_INFO[sk.rarity].color;ctx.shadowBlur=8;
        ctx.beginPath();ctx.arc(p.x,p.y,POCKET_R,0,Math.PI*2);ctx.stroke();
        ctx.shadowBlur=0;
      }
    });

    // 큐스틱
    const wb=g.balls.find(b=>b.id===0&&!b.sunk);
    if(wb&&g.phase==='aim'&&g.turn==='player'){
      const ang=aimAngle.current;
      ctx.setLineDash([5,5]);ctx.strokeStyle='rgba(255,255,255,0.2)';ctx.lineWidth=1;
      ctx.beginPath();ctx.moveTo(wb.x,wb.y);ctx.lineTo(wb.x+Math.cos(ang)*160,wb.y+Math.sin(ang)*160);ctx.stroke();
      ctx.setLineDash([]);
      const pull=26+powerVal.current*0.38;
      const x1=wb.x-Math.cos(ang)*(BALL_R+pull),y1=wb.y-Math.sin(ang)*(BALL_R+pull);
      const x2=wb.x-Math.cos(ang)*(BALL_R+pull+170),y2=wb.y-Math.sin(ang)*(BALL_R+pull+170);
      const cg=ctx.createLinearGradient(x1,y1,x2,y2);
      cg.addColorStop(0,sk.cue);cg.addColorStop(0.3,shade(sk.cue,-30));cg.addColorStop(1,'#1a0a00');
      ctx.strokeStyle=cg;ctx.lineWidth=7;ctx.lineCap='round';
      if(sk.rarity==='legend'||sk.rarity==='epic'){ctx.shadowColor=sk.cue;ctx.shadowBlur=10;}
      ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
      ctx.shadowBlur=0;ctx.lineWidth=1;ctx.lineCap='butt';
    }

    // 공
    g.balls.filter(b=>!b.sunk).forEach(b=>{
      ctx.fillStyle='rgba(0,0,0,0.2)';
      ctx.beginPath();ctx.ellipse(b.x+2,b.y+3,BALL_R,BALL_R*0.3,0,0,Math.PI*2);ctx.fill();
      const bg=ctx.createRadialGradient(b.x-BALL_R*0.35,b.y-BALL_R*0.35,1,b.x,b.y,BALL_R);
      bg.addColorStop(0,'rgba(255,255,255,0.65)');bg.addColorStop(0.35,b.color);bg.addColorStop(1,b.color==='#fff'?'#ccc':shade(b.color,-30));
      ctx.fillStyle=bg;
      if(sk.rarity==='legend'){ctx.shadowColor=b.color;ctx.shadowBlur=7;}
      ctx.beginPath();ctx.arc(b.x,b.y,BALL_R,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
      if(b.stripe){
        ctx.save();ctx.beginPath();ctx.arc(b.x,b.y,BALL_R,0,Math.PI*2);ctx.clip();
        ctx.fillStyle='rgba(255,255,255,0.85)';ctx.fillRect(b.x-BALL_R,b.y-BALL_R*0.42,BALL_R*2,BALL_R*0.84);ctx.restore();
      }
      if(b.num>0){
        if(b.stripe){ctx.fillStyle='rgba(0,0,0,0.65)';ctx.beginPath();ctx.arc(b.x,b.y,BALL_R*0.48,0,Math.PI*2);ctx.fill();}
        ctx.fillStyle='#fff';ctx.font='bold '+(BALL_R*0.85)+'px sans-serif';
        ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(b.num,b.x,b.y+0.5);
      }
    });

    // 파티클
    particles.current.forEach(p=>{
      ctx.globalAlpha=p.life;ctx.fillStyle=p.color;
      ctx.beginPath();ctx.arc(p.x,p.y,p.size*p.life,0,Math.PI*2);ctx.fill();
    });
    ctx.globalAlpha=1;

    // 파워 바
    if(g.phase==='aim'&&g.turn==='player'){
      const bx=WALL.left,by=H-20,bw=WALL.right-WALL.left;
      ctx.fillStyle='rgba(0,0,0,0.35)';ctx.beginPath();ctx.roundRect(bx,by,bw,7,4);ctx.fill();
      const pg=ctx.createLinearGradient(bx,0,bx+bw,0);
      pg.addColorStop(0,'#10b981');pg.addColorStop(0.55,'#f59e0b');pg.addColorStop(1,'#ef4444');
      ctx.fillStyle=pg;ctx.beginPath();ctx.roundRect(bx,by,bw*(powerVal.current/100),7,4);ctx.fill();
    }
    if(g.phase==='placing'){
      ctx.fillStyle='rgba(0,212,255,0.1)';ctx.fillRect(0,0,W,H);
      ctx.fillStyle='#00d4ff';ctx.font='bold 12px monospace';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillText('탭해서 흰공 위치 선택',W/2,WALL.top-14);
    }
    if(g.phase==='aim'&&g.turn==='ai'){
      ctx.fillStyle='rgba(0,0,0,0.4)';ctx.fillRect(0,0,W,H);
      ctx.fillStyle='#f59e0b';ctx.font='bold 15px monospace';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillText('AI 생각중...',W/2,H/2);
    }
  }

  useEffect(()=>{
    if(screen!=='game')return;
    const c=canvasRef.current;if(!c)return;
    function gp(e){const r=c.getBoundingClientRect();const t=e.touches?e.touches[0]:e;return{x:(t.clientX-r.left)*(W/r.width),y:(t.clientY-r.top)*(H/r.height)};}
    function onStart(e){
      e.preventDefault();const g=G.current;if(!g||g.turn!=='player')return;
      const {x,y}=gp(e);
      if(g.phase==='placing'){
        const wb=g.balls.find(b=>b.id===0);if(!wb)return;
        const nx=Math.max(WALL.left+BALL_R,Math.min(WALL.right-BALL_R,x));
        const ny=Math.max(WALL.top+BALL_R,Math.min(WALL.bottom-BALL_R,y));
        if(g.balls.filter(b=>!b.sunk&&b.id!==0).every(b=>dd({x:nx,y:ny},b)>BALL_R*2.1)){
          wb.x=nx;wb.y=ny;g.phase='aim';g.turn='player';setUiPhase('aim');setUiMsg('');setUiTurn('player');
        }else setUiMsg('다른 공과 겹쳐요!');
        return;
      }
      if(g.phase!=='aim')return;
      const wb=g.balls.find(b=>b.id===0&&!b.sunk);
      if(wb)aimAngle.current=Math.atan2(y-wb.y,x-wb.x);
    }
    function onMove(e){
      e.preventDefault();const g=G.current;if(!g||g.phase!=='aim'||g.turn!=='player'||powering.current)return;
      const {x,y}=gp(e);const wb=g.balls.find(b=>b.id===0&&!b.sunk);
      if(wb)aimAngle.current=Math.atan2(y-wb.y,x-wb.x);
    }
    function onEnd(e){e.preventDefault();}
    c.addEventListener('touchstart',onStart,{passive:false});
    c.addEventListener('touchmove',onMove,{passive:false});
    c.addEventListener('touchend',onEnd,{passive:false});
    return()=>{c.removeEventListener('touchstart',onStart);c.removeEventListener('touchmove',onMove);c.removeEventListener('touchend',onEnd);};
  },[screen]);

  const solidLeft=G.current?G.current.balls.filter(b=>b.id>=1&&b.id<=7&&!b.sunk).length:7;
  const stripeLeft=G.current?G.current.balls.filter(b=>b.id>=9&&b.id<=15&&!b.sunk).length:7;
  const lv=AI_LEVELS.find(l=>l.id===aiLevel)||AI_LEVELS[1];
  const activeSkin=SKINS.find(s=>s.id===(stats.activeSkin||'classic'))||SKINS[2];
  const rar=RARITY_INFO[activeSkin.rarity];

  const S={
    page:{width:'100%',height:'100dvh',background:'#04050f',color:'#c8d8f0',fontFamily:'system-ui,sans-serif',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:16,overflowY:'auto'},
    inp:{width:'100%',padding:'11px',background:'#111',border:'1px solid #333',borderRadius:8,color:'#fff',fontSize:'0.9rem',outline:'none',marginBottom:9,boxSizing:'border-box'},
    btn:(bg,col)=>({width:'100%',padding:'12px',background:bg,border:'none',borderRadius:10,color:col||'#fff',fontFamily:'monospace',fontSize:'0.88rem',fontWeight:700,cursor:'pointer',touchAction:'manipulation',WebkitTapHighlightColor:'transparent'}),
  };

  if(screen==='loading')return <div style={{width:'100%',height:'100dvh',background:'#064e3b',display:'flex',alignItems:'center',justifyContent:'center'}}><style>{CSS}</style><div style={{fontFamily:'monospace',color:'#10b981',fontSize:'1rem',letterSpacing:3}}>🎱 로딩중...</div></div>;

  if(screen==='login')return(
    <div style={S.page}>
      <style>{CSS}</style>
      <div style={{width:'100%',maxWidth:300}}>
        <div style={{textAlign:'center',marginBottom:20}}>
          <div style={{fontSize:'3rem',marginBottom:6}}>🎱</div>
          <div style={{fontFamily:'monospace',fontSize:'1.3rem',fontWeight:900,color:'#d97706',letterSpacing:4}}>POOL</div>
          <div style={{fontSize:'0.65rem',color:'#333',letterSpacing:3}}>made by jihoo</div>
        </div>
        <div style={{display:'flex',background:'#111',border:'1px solid #333',borderRadius:8,overflow:'hidden',marginBottom:12}}>
          {['login','signup'].map(m=>(
            <div key={m} style={{flex:1,padding:'9px',textAlign:'center',fontSize:'0.78rem',color:lm===m?'#d97706':'#444',background:lm===m?'#1a0f00':'transparent',cursor:'pointer',fontFamily:'monospace',touchAction:'manipulation',WebkitTapHighlightColor:'transparent'}}
              onTouchStart={e=>{e.preventDefault();setLm(m);setLerr('');}}>
              {m==='login'?'로그인':'회원가입'}
            </div>
          ))}
        </div>
        <input style={S.inp} placeholder="아이디" value={inpId} onChange={e=>setInpId(e.target.value)} autoCorrect="off" autoCapitalize="off"/>
        <input style={S.inp} type="password" placeholder="비밀번호 4자 이상" value={inpPw} onChange={e=>setInpPw(e.target.value)} onKeyDown={e=>e.key==='Enter'&&doAuth()}/>
        {lerr&&<div style={{color:'#ef4444',fontSize:'0.72rem',marginBottom:8,textAlign:'center'}}>{lerr}</div>}
        <button style={S.btn('linear-gradient(135deg,#78350f,#d97706)')} onTouchStart={e=>{e.preventDefault();doAuth();}}>
          {lm==='login'?'로그인 →':'회원가입 →'}
        </button>
      </div>
    </div>
  );

  if(screen==='menu')return(
    <div style={{...S.page,justifyContent:'flex-start',paddingTop:20}}>
      <style>{CSS}</style>
      <div style={{fontSize:'2rem',marginBottom:4}}>🎱</div>
      <div style={{fontFamily:'monospace',fontSize:'1.2rem',fontWeight:900,color:'#d97706',letterSpacing:3,marginBottom:2}}>POOL</div>
      <div style={{fontSize:'0.65rem',color:'#555',marginBottom:10}}>👤 {user} · 💰 {stats.coins||0}코인</div>
      <div style={{width:'100%',maxWidth:300,background:'linear-gradient(135deg,'+activeSkin.cloth+','+activeSkin.table+')',border:'2px solid '+rar.color,borderRadius:10,padding:'8px 12px',marginBottom:10,display:'flex',justifyContent:'space-between',alignItems:'center'}}>
        <div>
          <div style={{fontFamily:'monospace',fontSize:'0.75rem',color:rar.color,fontWeight:700}}>{activeSkin.name}</div>
          <div style={{fontSize:'0.6rem',color:rar.color+'88'}}>{rar.name}</div>
        </div>
        <div style={{fontSize:'0.6rem',color:'#555'}}>{activeSkin.desc}</div>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:6,marginBottom:10,width:'100%',maxWidth:300}}>
        {[['승',stats.win,'#10b981'],['패',stats.lose,'#ef4444'],['코인',stats.coins||0,'#f59e0b']].map(([l,v,c])=>(
          <div key={l} style={{background:'rgba(255,255,255,.04)',border:'1px solid #222',borderRadius:8,padding:'7px',textAlign:'center'}}>
            <div style={{fontFamily:'monospace',fontSize:'0.88rem',fontWeight:700,color:c}}>{v}</div>
            <div style={{fontSize:9,color:'#333',marginTop:1}}>{l}</div>
          </div>
        ))}
      </div>
      <div style={{width:'100%',maxWidth:300,marginBottom:10}}>
        <div style={{fontSize:'0.62rem',color:'#555',letterSpacing:2,marginBottom:5,fontFamily:'monospace',textAlign:'center'}}>AI 난이도</div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:4,marginBottom:4}}>
          {AI_LEVELS.slice(0,3).map(l=>(
            <div key={l.id} style={{padding:'6px 4px',textAlign:'center',background:aiLevel===l.id?l.color+'22':'#0a0a0a',border:'1px solid '+(aiLevel===l.id?l.color:'#222'),borderRadius:7,cursor:'pointer',touchAction:'manipulation',WebkitTapHighlightColor:'transparent'}}
              onTouchStart={e=>{e.preventDefault();setAiLevel(l.id);}}>
              <div style={{fontFamily:'monospace',fontSize:'0.65rem',fontWeight:700,color:aiLevel===l.id?l.color:'#555'}}>{l.name}</div>
              <div style={{fontSize:'0.52rem',color:'#f59e0b'}}>+{l.coin}</div>
            </div>
          ))}
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:4}}>
          {AI_LEVELS.slice(3).map(l=>(
            <div key={l.id} style={{padding:'6px 4px',textAlign:'center',background:aiLevel===l.id?l.color+'22':'#0a0a0a',border:'1px solid '+(aiLevel===l.id?l.color:'#222'),borderRadius:7,cursor:'pointer',touchAction:'manipulation',WebkitTapHighlightColor:'transparent'}}
              onTouchStart={e=>{e.preventDefault();setAiLevel(l.id);}}>
              <div style={{fontFamily:'monospace',fontSize:'0.65rem',fontWeight:700,color:aiLevel===l.id?l.color:'#555'}}>{l.name}</div>
              <div style={{fontSize:'0.52rem',color:'#f59e0b'}}>+{l.coin}</div>
            </div>
          ))}
        </div>
      </div>
      <div style={{display:'flex',flexDirection:'column',gap:6,width:'100%',maxWidth:280}}>
        <button style={S.btn('linear-gradient(135deg,#78350f,#d97706)')} onTouchStart={e=>{e.preventDefault();startGame();}}>🎱 AI 대전 ({lv.name})</button>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:6}}>
          <button style={S.btn('linear-gradient(135deg,#1a0030,#3a0060)','#d8b4fe')} onTouchStart={e=>{e.preventDefault();setScreen('shop');}}>🎰 상자</button>
          <button style={S.btn('linear-gradient(135deg,#0a1a00,#1a3a00)','#6ee7b7')} onTouchStart={e=>{e.preventDefault();setScreen('collection');}}>🎨 컬렉션</button>
          <button style={S.btn('linear-gradient(135deg,#001a30,#003060)','#93c5fd')} onTouchStart={e=>{e.preventDefault();setTutStep(0);setScreen('tutorial');}}>📖 규칙</button>
        </div>
        <button style={S.btn('transparent','#555')} onTouchStart={e=>{e.preventDefault();logout();}}>로그아웃</button>
      </div>
    </div>
  );

  if(screen==='shop')return(
    <div style={S.page}>
      <style>{CSS}</style>
      {gacha&&(
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.93)',zIndex:100,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:12}}
          onTouchStart={e=>{e.preventDefault();setGacha(null);}}>
          {gacha.result.rarity==='trash'?(
            <>
              <div style={{fontSize:'3rem',animation:'gachaShake 0.4s ease-in-out infinite'}}>😭</div>
              <div style={{fontFamily:'monospace',fontSize:'0.85rem',color:'#4b5563',letterSpacing:2}}>쓰레기 등급...</div>
              <div style={{background:'#0a0a0a',border:'2px dashed #2a2a2a',borderRadius:12,padding:'16px 20px',textAlign:'center',filter:'grayscale(0.7)'}}>
                <div style={{fontSize:'2rem',marginBottom:4}}>🗑️</div>
                <div style={{fontFamily:'monospace',fontSize:'0.9rem',color:'#4b5563',marginBottom:4}}>{gacha.result.name}</div>
                <div style={{fontSize:'0.62rem',color:'#333'}}>{gacha.result.desc}</div>
              </div>
              <div style={{fontSize:'0.68rem',color:'#333',fontFamily:'monospace'}}>ㅜㅜ 꽝...</div>
            </>
          ):gacha.result.rarity==='common'?(
            <>
              <div style={{fontSize:'2rem'}}>😐</div>
              <div style={{fontFamily:'monospace',fontSize:'0.82rem',color:'#9ca3af',letterSpacing:2}}>일반 등급</div>
              <div style={{background:'#111',border:'1px solid #333',borderRadius:12,padding:'16px 20px',textAlign:'center',animation:'gachaIn .4s ease'}}>
                <div style={{fontFamily:'monospace',fontSize:'0.9rem',fontWeight:700,color:'#9ca3af',marginBottom:4}}>{gacha.result.name}</div>
                <div style={{fontSize:'0.62rem',color:'#444',marginBottom:8}}>{gacha.result.desc}</div>
                <div style={{display:'flex',gap:6,justifyContent:'center'}}>
                  <div style={{width:40,height:22,background:gacha.result.table,borderRadius:3,border:'1px solid #444'}}/>
                  <div style={{width:5,height:22,background:gacha.result.cue,borderRadius:2}}/>
                </div>
              </div>
              <div style={{fontSize:'0.65rem',color:'#555',fontFamily:'monospace'}}>그냥 그렇다...</div>
            </>
          ):(
            <>
              {gacha.result.rarity==='legend'&&(
                <div style={{position:'absolute',inset:0,background:'radial-gradient(ellipse at center,rgba(251,191,36,0.12),transparent)',animation:'legendPulse 1.5s ease-in-out infinite',pointerEvents:'none'}}/>
              )}
              <div style={{fontFamily:'monospace',fontSize:'1rem',color:RARITY_INFO[gacha.result.rarity].color,fontWeight:700,letterSpacing:3,zIndex:1}}>
                {RARITY_INFO[gacha.result.rarity].name}
              </div>
              <div style={{background:'linear-gradient(135deg,'+gacha.result.cloth+','+gacha.result.table+')',border:'3px solid '+RARITY_INFO[gacha.result.rarity].color,borderRadius:14,padding:'18px 22px',textAlign:'center',animation:'gachaIn .5s ease',zIndex:1}}>
                <div style={{fontFamily:'monospace',fontSize:'1rem',fontWeight:700,color:RARITY_INFO[gacha.result.rarity].color,marginBottom:4}}>{gacha.result.name}</div>
                <div style={{fontSize:'0.65rem',color:'#aaa',marginBottom:10}}>{gacha.result.desc}</div>
                <div style={{display:'flex',gap:8,justifyContent:'center',alignItems:'center'}}>
                  <div style={{width:46,height:28,background:gacha.result.table,borderRadius:4,border:'2px solid '+gacha.result.cushion}}/>
                  <div style={{width:5,height:28,background:gacha.result.cue,borderRadius:3}}/>
                </div>
              </div>
              <div style={{fontSize:'0.68rem',color:RARITY_INFO[gacha.result.rarity].color,fontFamily:'monospace',zIndex:1}}>
                {(stats.ownedSkins||[]).includes(gacha.result.id)?'이미 보유중':'새 스킨 획득!'}
              </div>
            </>
          )}
          <div style={{fontSize:'0.6rem',color:'#333',letterSpacing:3,zIndex:1}}>탭해서 닫기</div>
        </div>
      )}
      <div style={{width:'100%',maxWidth:320}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:12}}>
          <div style={{fontFamily:'monospace',fontSize:'0.95rem',color:'#d97706',fontWeight:700}}>🎰 상자 뽑기</div>
          <div style={{fontFamily:'monospace',fontSize:'0.8rem',color:'#f59e0b'}}>💰 {stats.coins||0}</div>
        </div>
        {BOXES.map(box=>(
          <div key={box.id} style={{background:'#080810',border:'2px solid '+box.color,borderRadius:12,padding:'12px',marginBottom:10}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:8}}>
              <div>
                <div style={{fontFamily:'monospace',fontSize:'0.95rem',fontWeight:700,color:box.color}}>{box.emoji} {box.name}</div>
                <div style={{fontSize:'0.68rem',color:'#555',marginTop:2}}>💰 {box.price}코인</div>
              </div>
              <button style={{padding:'9px 14px',background:box.color+'22',border:'2px solid '+box.color,borderRadius:8,color:box.color,fontFamily:'monospace',fontSize:'0.8rem',fontWeight:700,cursor:'pointer',touchAction:'manipulation',WebkitTapHighlightColor:'transparent',opacity:(stats.coins||0)>=box.price?1:0.4}}
                onTouchStart={e=>{e.preventDefault();openBox(box.id);}}>뽑기</button>
            </div>
            <div style={{display:'flex',gap:4,flexWrap:'wrap'}}>
              {Object.entries(box.rates).filter(([_,v])=>v>0).map(([r,v])=>(
                <div key={r} style={{padding:'2px 6px',background:RARITY_INFO[r].color+'22',border:'1px solid '+RARITY_INFO[r].color+'55',borderRadius:20,fontSize:'0.56rem',color:RARITY_INFO[r].color}}>
                  {RARITY_INFO[r].name} {v}%
                </div>
              ))}
            </div>
          </div>
        ))}
        <button style={S.btn('rgba(255,255,255,.05)','#888')} onTouchStart={e=>{e.preventDefault();setGacha(null);setScreen('menu');}}>← 뒤로</button>
      </div>
    </div>
  );

  if(screen==='collection')return(
    <div style={{...S.page,justifyContent:'flex-start',paddingTop:14}}>
      <style>{CSS}</style>
      <div style={{width:'100%',maxWidth:340}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:10}}>
          <div style={{fontFamily:'monospace',fontSize:'0.9rem',color:'#d97706',fontWeight:700}}>🎨 컬렉션</div>
          <div style={{fontSize:'0.65rem',color:'#555'}}>{(stats.ownedSkins||[]).length}/{SKINS.length}</div>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:7,marginBottom:10}}>
          {SKINS.map(sk=>{
            const owned=(stats.ownedSkins||[]).includes(sk.id);
            const active=(stats.activeSkin||'classic')===sk.id;
            const r=RARITY_INFO[sk.rarity];
            return(
              <div key={sk.id} style={{background:owned?(sk.rarity==='trash'?'#0a0a0a':'linear-gradient(135deg,'+sk.cloth+','+sk.table+')'):'#060608',border:'2px solid '+(owned?r.color:'#111'),borderRadius:9,padding:'9px',opacity:owned?1:0.3,position:'relative',filter:sk.rarity==='trash'&&owned?'grayscale(0.5)':'none'}}>
                {active&&<div style={{position:'absolute',top:3,right:5,fontSize:'0.5rem',color:r.color,fontFamily:'monospace',fontWeight:700}}>장착</div>}
                {!owned&&<div style={{position:'absolute',top:3,left:5,fontSize:'0.55rem',color:'#333'}}>🔒</div>}
                <div style={{display:'flex',gap:5,alignItems:'center',marginBottom:5}}>
                  <div style={{width:30,height:18,background:sk.table,borderRadius:3,border:'1.5px solid '+sk.cushion}}/>
                  <div style={{width:4,height:18,background:sk.cue,borderRadius:2}}/>
                </div>
                <div style={{fontFamily:'monospace',fontSize:'0.68rem',fontWeight:700,color:owned?r.color:'#333'}}>{sk.name}</div>
                <div style={{fontSize:'0.56rem',color:owned?r.color+'88':'#222',marginTop:1}}>{r.name}</div>
                {owned&&!active&&(
                  <button style={{width:'100%',marginTop:5,padding:'3px',background:r.color+'22',border:'1px solid '+r.color,borderRadius:4,color:r.color,fontFamily:'monospace',fontSize:'0.56rem',cursor:'pointer',touchAction:'manipulation'}}
                    onTouchStart={e=>{e.preventDefault();saveStats({...stats,activeSkin:sk.id});}}>
                    착용
                  </button>
                )}
              </div>
            );
          })}
        </div>
        <button style={S.btn('rgba(255,255,255,.05)','#888')} onTouchStart={e=>{e.preventDefault();setScreen('menu');}}>← 뒤로</button>
      </div>
    </div>
  );

  if(screen==='tutorial')return(
    <div style={S.page}>
      <style>{CSS}</style>
      <div style={{width:'100%',maxWidth:300}}>
        <div style={{fontSize:'0.62rem',color:'#333',letterSpacing:3,marginBottom:8,textAlign:'center',fontFamily:'monospace'}}>{tutStep+1}/{TUT.length}</div>
        <div style={{height:3,background:'rgba(255,255,255,.05)',borderRadius:2,overflow:'hidden',marginBottom:14}}>
          <div style={{height:'100%',width:((tutStep+1)/TUT.length*100)+'%',background:'#d97706',transition:'width .3s'}}/>
        </div>
        <div style={{textAlign:'center',marginBottom:18}}>
          <div style={{fontSize:'3rem',marginBottom:8}}>{TUT[tutStep].img}</div>
          <div style={{fontFamily:'monospace',fontSize:'0.9rem',fontWeight:700,color:'#d97706',marginBottom:8}}>{TUT[tutStep].title}</div>
          <div style={{fontSize:'0.78rem',color:'#aaa',lineHeight:1.9,whiteSpace:'pre-line'}}>{TUT[tutStep].desc}</div>
        </div>
        <div style={{display:'flex',gap:8}}>
          {tutStep>0&&<button style={{...S.btn('rgba(255,255,255,.05)','#666'),flex:1}} onTouchStart={e=>{e.preventDefault();setTutStep(t=>t-1);}}>← 이전</button>}
          <button style={{...S.btn('linear-gradient(135deg,#78350f,#d97706)'),flex:2}} onTouchStart={e=>{e.preventDefault();if(tutStep<TUT.length-1)setTutStep(t=>t+1);else setScreen('menu');}}>
            {tutStep<TUT.length-1?'다음 →':'완료!'}
          </button>
        </div>
      </div>
    </div>
  );

  if(screen==='result')return(
    <div style={S.page}>
      <style>{CSS}</style>
      <div style={{fontSize:'3.5rem',marginBottom:8}}>{won?'🏆':'💀'}</div>
      <div style={{fontFamily:'monospace',fontSize:'1.3rem',fontWeight:700,color:won?'#d97706':'#ef4444',letterSpacing:3,marginBottom:8}}>{won?'승리!':'패배!'}</div>
      {won&&coinEarned>0&&<div style={{fontFamily:'monospace',fontSize:'0.88rem',color:'#f59e0b',marginBottom:10,background:'rgba(245,158,11,.1)',border:'1px solid #f59e0b',borderRadius:8,padding:'6px 14px'}}>💰 +{coinEarned}코인!</div>}
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:6,marginBottom:18,width:'100%',maxWidth:260}}>
        {[['승',stats.win,'#10b981'],['패',stats.lose,'#ef4444'],['코인',stats.coins||0,'#f59e0b']].map(([l,v,c])=>(
          <div key={l} style={{background:'rgba(255,255,255,.04)',border:'1px solid #222',borderRadius:8,padding:'8px',textAlign:'center'}}>
            <div style={{fontFamily:'monospace',fontSize:'0.88rem',fontWeight:700,color:c}}>{v}</div>
            <div style={{fontSize:8,color:'#333',marginTop:1}}>{l}</div>
          </div>
        ))}
      </div>
      <div style={{display:'flex',gap:8,width:'100%',maxWidth:260}}>
        <button style={{...S.btn('linear-gradient(135deg,#78350f,#d97706)'),flex:1}} onTouchStart={e=>{e.preventDefault();startGame();}}>🔄 다시</button>
        <button style={{...S.btn('rgba(255,255,255,.05)','#888'),flex:1}} onTouchStart={e=>{e.preventDefault();setScreen('menu');}}>메뉴</button>
      </div>
    </div>
  );

  return(
    <div style={{width:'100%',height:'100dvh',background:'#1a0a00',display:'flex',flexDirection:'column',alignItems:'center',overflow:'hidden',userSelect:'none'}}>
      <style>{CSS}</style>
      <div style={{width:W,display:'flex',justifyContent:'space-between',alignItems:'center',padding:'5px 8px',flexShrink:0}}>
        <div style={{display:'flex',alignItems:'center',gap:4}}>
          <div style={{width:10,height:10,borderRadius:'50%',background:'#f59e0b'}}/>
          <span style={{fontFamily:'monospace',fontSize:'0.62rem',color:'#f59e0b'}}>단색 {solidLeft}</span>
          {uiType==='solid'&&<span style={{fontSize:'0.5rem',color:'#10b981',background:'rgba(16,185,129,.15)',padding:'1px 4px',borderRadius:5}}>나</span>}
        </div>
        <div style={{textAlign:'center'}}>
          <div style={{fontFamily:'monospace',fontSize:'0.6rem',color:uiTurn==='player'?'#10b981':'#f59e0b'}}>{uiTurn==='player'?'내 차례':'AI '+lv.name}</div>
          {uiMsg&&<div style={{fontSize:'0.55rem',color:'#fbbf24'}}>{uiMsg}</div>}
        </div>
        <div style={{display:'flex',alignItems:'center',gap:4}}>
          {uiType==='stripe'&&<span style={{fontSize:'0.5rem',color:'#10b981',background:'rgba(16,185,129,.15)',padding:'1px 4px',borderRadius:5}}>나</span>}
          <span style={{fontFamily:'monospace',fontSize:'0.62rem',color:'#3b82f6'}}>줄무늬 {stripeLeft}</span>
          <div style={{width:10,height:10,borderRadius:'50%',background:'#3b82f6',border:'2px solid #fff'}}/>
        </div>
      </div>
      <canvas ref={canvasRef} width={W} height={H}
        style={{display:'block',borderRadius:6,border:'3px solid '+activeSkin.cushion,touchAction:'none',maxHeight:'74dvh',maxWidth:'100%',flexShrink:0}}
      />
      <div style={{width:'100%',maxWidth:W,padding:'5px 10px',flexShrink:0}}>
        <div style={{height:6,background:'rgba(255,255,255,.06)',borderRadius:3,overflow:'hidden',marginBottom:4}}>
          <div style={{height:'100%',width:uiPower+'%',background:uiPower>70?'#ef4444':uiPower>40?'#f59e0b':'#10b981',borderRadius:3,transition:'width .05s'}}/>
        </div>
        {uiTurn==='player'&&uiPhase==='aim'?(
          <button style={{width:'100%',padding:'10px',background:'linear-gradient(135deg,'+activeSkin.cloth+','+activeSkin.table+')',border:'2px solid '+rar.color,borderRadius:9,color:rar.color,fontFamily:'monospace',fontSize:'0.85rem',fontWeight:700,cursor:'pointer',touchAction:'none',WebkitTapHighlightColor:'transparent',userSelect:'none'}}
            onTouchStart={e=>{e.preventDefault();powering.current=true;powerDir.current=1;}}
            onTouchEnd={e=>{e.preventDefault();if(powering.current){powering.current=false;doShoot(aimAngle.current,powerVal.current);}}}>
            POWER {uiPower>0?uiPower+'%':'(꾹 누르기)'}
          </button>
        ):(
          <div style={{padding:'10px',textAlign:'center',fontFamily:'monospace',fontSize:'0.68rem',color:'#333'}}>
            {uiTurn==='ai'?'AI 차례...':uiPhase==='placing'?'위치 탭':'이동중...'}
          </div>
        )}
      </div>
      <button style={{position:'fixed',top:8,right:8,padding:'4px 10px',background:'rgba(0,0,0,.6)',border:'1px solid #333',borderRadius:6,color:'#555',fontFamily:'monospace',fontSize:'0.6rem',cursor:'pointer',touchAction:'manipulation',WebkitTapHighlightColor:'transparent',zIndex:10}}
        onTouchStart={e=>{e.preventDefault();clearTimeout(aiTimer.current);cancelAnimationFrame(rafRef.current);setScreen('menu');}}>
        메뉴
      </button>
    </div>
  );
}
