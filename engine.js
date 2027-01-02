'use strict';
/* 게임 규칙. 화면과 통신을 모르며, 모든 판정은 서버에서만 한다. */
const{tr}=require('./lang'),chatter=require('./bots');
module.exports=function createGame(names,total,onSay=()=>{},talkSec=180,lang='ko',hist=[]){
const _=(k,...a)=>tr(lang,k,...a);
const R=n=>Math.floor(Math.random()*n),any=a=>a[R(a.length)];
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=R(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ROLE={
ench:[_('인챈트리스'),'악',_('주문카드를 배달하면, 받은 사람이 다음 날 아침부터 악의 편이 돼요. 첫날 막히면 셋째 날 한 번 더 기회가 와요.')],
mirror:[_('리플렉션'),'선',_('돋보기로 확인하면 악으로 보여요. 누명을 쓰면 말로 풀어야 해요.')],
puppet:[_('인형술사'),'악',_('밤마다 한 명을 골라 다음 날 투표를 대신 정해요.')],
exo:[_('퇴마사'),'선',_('밤에 한 명의 주문을 막거나 풀어요. 주문이 없는 사람을 고르면 다음 밤은 쉬어요.')],
grave:[_('묘지기'),'선',_('죽은 사람에게 카드로 질문해요. 카드 3장은 각각 한 번만 쓸 수 있어요.')],
bell:[_('종지기'),'선',_('투표 결과가 나온 뒤 종을 울려 처형을 취소해요. 게임당 한 번이에요. 누가 울렸는지는 아무도 몰라요.')],
post:[_('우체부'),'선',_('밤마다 한 명을 골라, 그 사람이 그날 어떤 카드를 누구에게 보냈는지 몰래 봐요.')],
twin:[_('쌍둥이'),'선',_('서로를 알고 시작해요. 한 명이 죽으면 남은 쪽의 투표가 2표가 돼요.')],
gamb:[_('도박꾼'),'중립',_('다음 날 처형될 사람을 맞히는 것이 목표예요.')],
plague:[_('역병의사'),'중립',_('모두가 쓰러지기를 기다려요. 많은 사람이 죽을 때까지 살아남으면 혼자 이겨요.')],
heir:[_('상속자'),'중립',_('첫날 밤에 고른 사람이 죽으면 직업과 진영을 물려받아요. 물려받지 못하면 끝까지 살아남아야 이겨요.')]};
const CARD={letter:[_('일반 편지'),_('아무 효과가 없어요.')],lens:[_('돋보기'),_('받은 날 밤, 한 명의 진영을 확인해요.')],shield:[_('방패'),_('받은 날 밤, 공격을 막아요.')],mega:[_('확성기'),_('다음 날 투표가 1표 늘어나요.')],gag:[_('재갈'),_('다음 날 말할 수 없어요. 투표는 할 수 있어요.')],spell:[_('주문카드'),_('막지 못하면 다음 날 아침부터 악의 편이 돼요.')]};
const ASK=[_('당신을 죽인 사람이 누군지 아나요?'),_('어제 처형은 옳았다고 생각하나요?'),_('살아 있을 때 숨긴 것이 있나요?')],ANS=[_('예'),_('아니오'),_('모르겠다')];
/* 이번 판에 나올 직업. 인챈트리스 1명과 중립 NEU명은 꼭 나오고, 나머지는 선 직업에서 무작위로 뽑는다. 리플렉션은 8명부터 나온다. 쌍둥이는 늘 둘이 함께 나온다. */
const NEU={5:1,6:2,7:1,8:1,9:2,10:2};
function pickSet(n){const c=n-1-NEU[n],one=['exo','grave','bell','post',...(n<8?[]:['mirror'])],tw=c>one.length||(c>=3&&Math.random()<(c<4?.3:.6));
 return['ench',...shuf(['gamb','heir','plague']).slice(0,NEU[n]),...(tw?['twin','twin']:[]),...shuf(one).slice(0,c-(tw?2:0))]}
const AB={5:[1,1,2,1],6:[1,1,2,2],7:[2,1,2,2],8:[2,1,3,2],9:[2,1,3,3],10:[2,1,4,3]};
/* 역병의사는 살아남은 사람이 이 수 이하가 되면 이긴다 (자신 포함) */
const DOOM={5:3,6:3,7:4,8:4,9:4,10:5};
const hand=n=>n<7?3:n<9?4:5,goal=n=>n<7?1:n<9?2:3;
let S={n:total,h:names.length,names},uid=0;
const N=i=>esc(S.P[i].name),P=i=>S.P[i],ids=f=>S.P.map((_,i)=>i).filter(i=>f(S.P[i],i)),alive=()=>ids(p=>p.alive);
const side=p=>p.evil||p.conv?'악':ROLE[p.r][1],bad=p=>p.evil||p.conv;
const max=(a,f)=>{let b=null,m=-1e9;for(const x of a){const v=f(x);if(v>m){m=v;b=x}}return b};

/* 방어진 문양 */
const X=d=>20+d%3*30,Y=d=>20+Math.floor(d/3)*30;
const mid=(a,b)=>(a%3+b%3)%2===0&&(Math.floor(a/3)+Math.floor(b/3))%2===0?(a+b)/2:-1;
const gen=()=>{for(;;){const p=[R(9)];while(p.length<4){const o=[...Array(9).keys()].filter(d=>!p.includes(d)&&mid(p[p.length-1],d)<0);if(!o.length)break;p.push(any(o))}if(p.length===4)return p}};
const key=p=>p.slice(1).map((d,i)=>[p[i],d].sort().join('')).sort().join('|'),same=(a,b)=>key(a)===key(b);
const sealed=()=>S.ok&&S.day<4;
const wrong=i=>!same(S.drawn[i],S.pat[i]);

/* 직업 나누기. hist[i]=[지난 직업,연속 횟수]. 같은 직업이 이어질 확률을 낮추고, 인챈트리스는 세 번 연속 나오지 않는다. */
function deal(n){let d;for(let k=0;k<500;k++){d=shuf(pickSet(n));if(hist.every((x,i)=>{if(!x||d[i]!==x[0])return true;return Math.random()<(x[0]==='ench'?(x[1]>1?0:.2):.4)}))break}return d}
/* 게임 규칙 */
function newGame(){
 const {n,h,names}=S,a=AB[n],ab=shuf(['lens','shield','mega','gag'].flatMap((c,i)=>Array(a[i]).fill(c)));
 S={n,h,names,hl:[],pt:{},why:{},qs:Array.from({length:n},()=>[]),said:{},day:0,used:[],bell:false,ok:null,last:null,heat:Array(n).fill(0),q:[],turns:[],next:'',
 P:deal(n).map((r,i)=>({name:i<h?(names[i]):_('컴퓨터 {0}',i+1),r,evil:ROLE[r][1]==='악',conv:false,alive:true,bot:i>=h,hand:[ab[i],...Array(hand(n)-1).fill('letter')],news:[],got:[],ans:{},susp:Array.from({length:n},()=>Math.random()*.4),mega:0,gag:false,shield:false,lens:0,spell:false,hits:0,rest:0,inh:false,pick:null}))};
 const e=S.P.find(p=>p.r==='ench');e.hand[1]='spell';
 S.say=(i,m,dead)=>onSay(i,m,S.P[i].name,!!dead);begin('night');adv()}
/* 끝난 뒤에 보여줄 하이라이트와 MVP 점수. w: 장면의 중요도, who: 점수를 받을 사람, p: 점수 */
function mark(w,t,who,p){if(S.hl.some(h=>h.t===t))return;S.hl.push({d:S.day,n:S.next==='dawn',w,t,o:S.hl.length});if(who!=null)credit(who,p,t)}
function credit(i,p,t){S.pt[i]=(S.pt[i]||0)+p;if(t&&!(S.why[i]?.p>=p))S.why[i]={p,t}}
function mvp(win,solo){const f=i=>(S.pt[i]||0)+(win.includes(i)?6:0)+(P(i).alive?1:0)+(P(i).bot?0:.5)+(i===solo?8:0),i=max(S.P.map((_,i)=>i),f),p=P(i);
 return{name:N(i),rk:p.r,role:ROLE[p.r][0],side:side(p),t:i===solo?p.r==='plague'?_('많은 사람이 죽을 때까지 살아남아 혼자 이겼어요.'):_('처형될 사람을 정확히 예측해서 혼자 이겼어요.'):S.why[i]?.t||(win.includes(i)&&p.alive?_('끝까지 살아남아 승리했어요.'):_('이긴 편에 힘을 보탰어요.'))}}
/* 화면을 덮는 알림. k: sent 주문카드 받음, hexed 저주에 걸림, safe 막아줌, free 풀림 */
function pop(p,k,n){p.pop={id:Math.random().toString(36).slice(2),k,n}}
/* 살아 있는 사람만 풀린다. 저주에 걸린 채 죽은 사람은 끝까지 악의 편이다. */
function release(){S.P.forEach(p=>{if(p.conv&&p.alive){p.conv=false;pop(p,'free');p.news.push(_('주문이 풀렸어요. 원래 진영으로 돌아왔어요.'))}p.spell=false})}
function kill(i){const d=P(i);d.alive=false;d.pop=null;d.hand=[];if(d.r==='ench')release();
 S.P.forEach(p=>{if(p.alive&&p.r==='heir'&&p.pick===i){mark(3,_('{0}님이 죽은 {1}님의 직업을 물려받았어요.',esc(p.name),N(i)),S.P.indexOf(p),2);p.r=d.r;p.evil=d.evil;p.inh=true;if(p.evil)p.conv=false;p.news.push(_('{0}의 직업을 물려받았어요. 새 직업은 {1}!',N(i),ROLE[p.r][0]));if(p.evil)S.P.forEach(x=>{if(x!==p&&x.alive&&x.evil)x.news.push(_('{0}도 이제 악이에요.',esc(p.name)))})}})}
function over(w,solo){S.next='';S.turns=[];const win=ids((p,i)=>solo!=null?i===solo:side(p)===w||(p.r==='gamb'&&!p.conv&&S.n<7&&p.alive&&p.hits>0)||(p.r==='heir'&&!p.conv&&p.alive));
 S.q=[{k:'over',w,by:solo!=null?ROLE[P(solo).r][0]:'',win,mvp:mvp(win,solo),hl:[...S.hl].sort((a,b)=>b.w-a.w).slice(0,5).sort((a,b)=>a.o-b.o).map(({d,n,t})=>({d,n,t}))}];return true}
function won(){const d=S.P.findIndex(p=>p.alive&&p.r==='plague'&&!p.conv);if(d>=0&&alive().length<=DOOM[S.n]){mark(6,_('{0}님은 모두가 쓰러질 때까지 끝내 살아남았어요.',N(d)),d,4);return over('중립',d)}const e=ids(p=>p.alive&&p.evil).length,o=alive().length-e;return !e?over('선'):e>=o?over('악'):false}
const pub=(t,lines,x)=>S.q.push({k:'pub',t,lines,...x});
const B={
night(){S.day++;S.atk=null;S.pup=null;S.pred={};S.turns=alive();S.next='dawn'},
dawn(){const t=S.atk,L=[];S.fell=null;if(t!=null&&P(t).alive&&!P(t).shield){if(S.atkBy!=null){if(P(t).r==='exo')mark(3,_('{0}님이 밤에 퇴마사 {1}님을 없앴어요.',N(S.atkBy),N(t)),S.atkBy,3);else credit(S.atkBy,1.5)}kill(t);S.fell=t;L.push(_('{0}님이 밤에 죽었어요.',N(t)))}else if(S.day===1)L.push(_('서늘한 공기가 마을을 둘러쌉니다.'),_('소름 끼치는 소리들이 스산하게 들려옵니다…'),_('어디선가 인챈트리스의 저주 주문 소리가 들려옵니다…'));
 else{if(t!=null&&P(t).alive&&P(t).shBy!=null)mark(6,_('{0}님이 보낸 방패가 {1}님을 공격에서 지켰어요!',N(P(t).shBy),N(t)),P(t).shBy,5);L.push(...any([[_('누군가 문고리를 돌리는 소리가 들렸습니다.'),_('하지만 아침이 되자, 모두 무사히 눈을 떴습니다.')],[_('창밖으로 검은 그림자가 스쳐 지나갔습니다.'),_('다행히 아무도 목숨을 잃지 않았습니다.')],[_('밤새 까마귀 떼가 지붕 위를 맴돌았습니다.'),_('이상하게도, 사라진 사람은 없습니다.')]]))}
 const e=S.P.some(p=>p.alive&&p.r==='ench');
 S.P.forEach(p=>{if(p.spell&&p.alive&&!p.evil&&e){if(!p.conv){pop(p,'hexed',S.P.filter(x=>x.alive&&x.evil).map(x=>x.name).join(', '));if(S.hexBy!=null)mark(5,_('{0}님의 저주에 걸려 {1}님이 악의 편이 됐어요.',N(S.hexBy),esc(p.name)),S.hexBy,4)}p.conv=true;p.news.push(_('주문에 걸렸어요. 이제 악이 이겨야 당신도 이겨요. 원래 능력은 그대로예요.'));const es=ids(x=>x.alive&&x.evil);p.news.push(_('인챈트리스는 {0}님이에요. 이제 한편이에요.',es.map(N).join(', ')));es.forEach(j=>{pop(P(j),'ally',p.name);P(j).news.push(_('저주가 통했어요. {0}님이 이제 당신 편이에요.',esc(p.name)))})}p.spell=false;p.shield=false;p.shBy=null;p.lens=0;p.had=p.got;p.got=[]});
 pub(_('{0}일째 아침',S.day),L);if(won()){S.q.unshift({k:'pub',t:_('{0}일째 아침',S.day),lines:L});return}S.next=S.day===1||(S.day===3&&S.redo)?'mission':'talk'},
mission(){const again=S.day>1;if(again&&S.back){const e=S.P.find(p=>p.alive&&p.r==='ench');if(e&&!e.hand.includes('spell'))e.hand.push('spell')}const a=shuf(alive()),h=Math.floor(a.length/2);S.teams=[a.slice(0,h),a.slice(h)];S.pat=S.P.map(gen);S.drawn=[];pub(again?_('다시 그리는 방어진'):_('주문 방어진'),[...(again?[_('첫 저주가 막히자 인챈트리스가 다시 주문을 외워요.'),_('방어진이 깨지면 오늘 주문카드를 보낼 수 있어요. 투표는 그대로 해요.')]:[_('오늘은 처형이 없어요. 다 함께 주문을 막을 방어진을 그려요.')]),_('각자 문양을 5초 동안 외운 뒤 그대로 그리세요.')]);S.turns=alive();S.next='misres'},
misres(){S.slots=S.teams.map(shuf);const c=S.teams.map(t=>t.filter(wrong).length);S.ok=!(c[0]+c[1]);if(S.day===1)S.redo=S.ok;if(S.ok)mark(1,_('다 함께 방어진을 완성해 하루 동안 저주를 막았어요.'));else{const e=S.teams.flat().filter(i=>P(i).evil&&wrong(i))[0];if(e!=null)mark(2,_('{0}님이 정체를 숨기고 방어진을 망쳤어요.',N(e)),e,2)}S.teams.forEach((t,j)=>{if(c[j])S.P.forEach(p=>t.forEach(i=>p.susp[i]+=.25))});S.q=[{k:'misres'}];S.next='talk'},
talk(){const claims=[];for(const i of alive()){const p=P(i);if(!p.bot||p.gag)continue;let c=p.claim;p.claim=null;const foes=alive().filter(j=>j!==i&&!bad(P(j)));
  if(bad(p))c=Math.random()<.25&&foes.length?{j:any(foes),s:'악',m:S.n>7&&S.day>1&&Math.random()<.3?1:0}:null;
  if(c&&P(c.j).alive){S.heat[c.j]+=c.s==='악'?1:-.5;claims.push({i,j:c.j,s:c.s,t:`${c.m===2?_('저주에 걸렸다가 풀렸어요. 인챈트리스는 {0}님이에요!',N(c.j)):c.m?_('우체부로서 봤어요. {0}님이 주문카드를 보냈어요.',N(c.j)):_('돋보기로 봤는데 {0}님은 {1}이에요.',N(c.j),_(c.s))}`})}
  else if(Math.random()<.6){const j=max(bad(p)?foes:alive().filter(j=>j!==i),j=>p.susp[j]+Math.random()*.3);if(j!=null){S.heat[j]+=.2}}}
 S.said={};S.q=[{k:'talk'}];S.next=S.day===1?'deliver':'vote';talker.start(claims)},
vote(){S.votes={};S.turns=alive();S.next='tally'},
tally(){const c={};if(S.pup&&P(S.pup.who).alive&&S.votes[S.pup.who]!==undefined&&P(S.pup.to).alive)S.votes[S.pup.who]=S.pup.to;
 for(const i in S.votes){const v=S.votes[i],p=P(i);if(v<0)continue;const tw=p.r==='twin'&&!p.inh&&S.P.some(x=>x!==p&&x.r==='twin'&&!x.inh&&!x.alive);c[v]=(c[v]||0)+1+p.mega+(tw?1:0)}
 const m=Math.max(0,...Object.values(c)),top=Object.keys(c).filter(k=>c[k]===m).map(Number);S.cand=top.length===1?top[0]:null;S.ring=false;
 const b=S.P.findIndex(p=>p.alive&&p.r==='bell');if(S.cand!=null&&!S.bell&&b>=0&&P(b).bot&&(S.cand===b||(!bad(P(b))&&S.day>2&&P(b).susp[S.cand]<.3&&Math.random()<.4)))S.ring=true;
 S.q=[{k:'tally',c}];S.next='exec'},
exec(){S.last=null;let end=false;const L=[];if(S.cand==null)L.push(_('표가 갈려 아무도 처형되지 않았어요.'));
 else{const b=S.P.findIndex(p=>p.alive&&p.r==='bell');
 if(S.ring&&b>=0&&!S.bell){S.bell=true;const g=P(S.cand);if(S.cand===b)mark(4,_('{0}님이 종을 울려 자기 목숨을 구했어요.',N(b)),b,3);else if(bad(g))mark(5,_('{0}님이 종을 울렸는데, 하필 악인 {1}님을 살려줬어요.',N(b),N(S.cand)),bad(P(b))?b:null,4);else mark(5,_('{0}님이 종을 울려 억울한 {1}님을 살렸어요!',N(b),N(S.cand)),b,5);L.push(_('종이 울렸어요. {0}님의 처형이 취소됐어요.',N(S.cand)))}
 else{if(S.ring)L.push(_('종은 울리지 않았어요.'));S.last=S.cand;const x=P(S.cand);if(x.evil){mark(6,_('투표로 악인 {0}님을 잡아냈어요!',N(S.cand)));for(const i in S.votes)if(S.votes[i]===S.cand&&!bad(P(i)))credit(+i,3,_('악을 잡아내는 데 한 표를 보탰어요.'))}else if(ROLE[x.r][1]==='선'&&!x.conv)mark(2,_('{0}님이 억울하게 처형됐어요.',N(S.cand)));L.push(_('{0}님이 처형됐어요. 직업은 공개되지 않아요.',N(S.cand)));
  for(const i of alive())if(P(i).r==='gamb'&&!P(i).conv&&S.pred[i]===S.cand){P(i).hits++;mark(2,_('{0}님이 처형될 사람을 정확히 예측했어요.',N(i)),i,2);P(i).news.push(_('예측이 맞았어요. 지금까지 {0}번이에요.',P(i).hits))}
  kill(S.cand);const g=S.n>6?ids(p=>p.alive&&p.r==='gamb'&&!p.conv&&p.hits>=goal(S.n))[0]:null;end=g!=null?over('중립',g):won()}}
 S.P.forEach(p=>{p.mega=0;p.gag=false});const s={k:'pub',t:_('투표가 끝났어요'),lines:L};S.q.unshift(s);if(!end)S.next='deliver'},
deliver(){/* 주문카드만 남았는데 막혀 있으면 보낼 편지를 한 장 준다 */if(sealed())S.P.forEach(p=>{if(p.alive&&p.hand.length&&p.hand.every(c=>c==='spell'))p.hand.push('letter')});S.out=[];S.rew={};S.turns=alive();S.next='post'},
post(){S.hexBy=null;const L=[],c={};for(const o of S.out){const p=P(o.to);if(!p.alive)continue;c[o.to]=(c[o.to]||0)+1;p.got.push(o.c);if(o.c==='spell'){p.spell=!p.evil;S.hexBy=o.from}else if(o.c==='shield'){p.shield=true;p.shBy=o.from}else if(o.c==='gag')p.gag=true;else if(o.c==='lens')p.lens++;else if(o.c==='mega')p.mega++}
 S.P.forEach(p=>p.got=shuf(p.got));
 if(S.out.length)L.push(_('카드를 섞어서 배달했어요. 받은 장수는 이래요.'),Object.keys(c).map(i=>_('{0} {1}장',N(i),c[i])).join(', '));else L.push(_('남은 카드가 없어서 오늘은 배달이 없어요.'));
 if(S.day===1&&S.ok){const t={};Object.values(S.rew).forEach(v=>t[v]=(t[v]||0)+1);const m=Math.max(...Object.values(t)),w=+any(Object.keys(t).filter(k=>t[k]===m));P(w).lens++;P(w).got.push('lens');L.push(_('미션 보상 돋보기는 {0}님이 받았어요.',N(w)))}
 L.push(_('이제 말하지 말고 밤을 맞이하세요.'));pub(_('카드 배달 끝'),L);S.next='night'}};
const begin=x=>B[x]();
const cards=()=>[0,1,2].filter(c=>!S.used.includes(c)&&(c!==1||S.last!=null));
function steps(i){const p=P(i),o=[],a=k=>o.push({k,who:i});
 if(S.next==='dawn'){
  if(S.day===1)a('role');if(p.got.length)a('got');if(p.spell&&!p.conv)pop(p,'sent');const z=o.length;
  if(p.r==='heir'&&S.day===1)a('heir');if(p.evil&&S.day>(S.n<7?2:1))a('attack');
  if(S.day>1){if(p.r==='puppet'){a('pupWho');a('pupTo')}if(p.r==='exo'&&p.rest!==S.day)a('exo');if(p.r==='post'&&S.out.length)a('mail');if(p.r==='gamb'&&!p.conv)a('pred');
   if(p.r==='grave'&&S.used.length<3&&ids(x=>!x.alive).length&&cards().length)a('graveWho');for(let k=0;k<p.lens;k++)a('lens')}
  if(o.length===z)a('dummy')}
 if(S.next==='misres'){a('pat');a('draw')}
 if(S.next==='tally')a('vote');
 if(S.next==='post'){if(S.day===1&&S.ok)a('reward');if(p.hand.length)a('card')}
 return o}
const pl=f=>s=>alive().filter(i=>i!==s.who&&(!f||f(P(i),i))).map(i=>[i,N(i)]);
const nice=s=>(P(s.who).evil?ids((p,i)=>p.alive&&p.evil&&i!==s.who):[]);
const trust=(s,sign)=>max(pl()(s).map(x=>x[0]),j=>sign*(P(s.who).susp[j]+S.heat[j]*.5)+Math.random()*.4);
const foe=s=>any(pl(p=>!p.evil)(s))?.[0];
const reply=(s,v)=>_('{0}님의 대답은 "{1}"예요. 질문: {2} 거짓말일 수도 있어요.',N(s.who),ANS[v],ASK[s.c]);
const tell=(i,text)=>{P(i).news.push(text);S.qs[i].unshift({k:'msg',who:i,text})};
const K={wait:{},
heir:{q:_('누구의 직업을 물려받을까요?'),o:pl(),do:(s,v)=>{P(s.who).pick=v},bot:s=>any(K.heir.o(s))[0]},
attack:{q:s=>_('오늘 밤 누구를 공격할까요?')+(S.atk!=null&&P(s.who).evil?_('<br><small>동료가 {0}님을 골랐어요. 마지막에 고른 사람이 공격받아요.</small>',N(S.atk)):''),o:pl(p=>!bad(p)),do:(s,v)=>{S.atk=v;S.atkBy=s.who},bot:s=>S.atk??any(K.attack.o(s).filter(x=>!P(x[0]).conv&&!P(x[0]).spell).concat(K.attack.o(s).slice(0,1)))[0]},
pupWho:{q:_('내일 누구의 투표를 조종할까요?'),o:pl(p=>!p.evil),do:(s,v)=>{S.pup={who:v,to:v}},bot:foe},
pupTo:{q:s=>_('{0}님이 누구에게 투표하게 할까요?',N(S.pup.who)),o:s=>alive().filter(i=>i!==S.pup.who).map(i=>[i,N(i)]),do:(s,v)=>{S.pup.to=v},bot:s=>any(K.pupTo.o(s).filter(x=>!P(x[0]).evil).concat(K.pupTo.o(s).slice(0,1)))[0]},
exo:{q:_('누구의 주문을 풀까요?'),o:s=>[...pl()(s),[-1,_('오늘은 쉬기')]],do:(s,v)=>{if(v<0)return;const t=P(v);if(t.spell){t.spell=false;if(S.day===2)S.redo=S.back=true;mark(6,_('{0}님이 저주를 막아 {1}님을 구했어요!',N(s.who),N(v)),s.who,5);if(!t.conv)pop(t,'safe');t.news.push(_('누군가 당신에게 온 주문을 막아줬어요.'));return _('{0}님에게 간 주문을 막았어요.',N(v))}if(t.conv){t.conv=false;ids(x=>x.alive&&x.evil).forEach(j=>{P(j).news.push(_('{0}님의 저주가 풀렸어요. 이제 당신 편이 아니에요.',N(v)));if(t.bot){t.susp[j]=4;t.claim={j,s:'악',m:2}}});mark(6,_('{0}님이 {1}님에게 걸린 저주를 풀었어요!',N(s.who),N(v)),s.who,5);pop(t,'free');t.news.push(_('주문이 풀렸어요. 원래 진영으로 돌아왔어요.'));return _('{0}님의 주문을 풀었어요.',N(v))}P(s.who).rest=S.day+1;return _('{0}님은 주문에 걸리지 않았어요. 다음 밤은 쉬어야 해요.',N(v))},bot:s=>bad(P(s.who))||Math.random()<.4?-1:any(pl()(s))[0]},
pred:{q:_('내일 누가 처형될까요?'),o:pl(),do:(s,v)=>{S.pred[s.who]=v},bot:s=>max(pl()(s).map(x=>x[0]),j=>S.heat[j]+Math.random())},
graveWho:{q:_('누구에게 물어볼까요?'),o:()=>[...ids(p=>!p.alive).map(i=>[i,N(i)]),[-1,_('오늘은 묻지 않기')]],do:(s,v)=>{if(v>=0)S.qs[s.who].unshift({k:'graveCard',who:s.who,d:v})},bot:s=>any(K.graveWho.o(s))[0]},
graveCard:{q:s=>_('{0}님에게 무엇을 물을까요?',N(s.d)),wide:1,o:()=>cards().map(c=>[c,ASK[c]]),do:(s,v)=>{S.used.push(v);const q={k:'ans',who:s.d,c:v,by:s.who};if(P(s.d).bot)return reply(q,K.ans.bot(q));S.qs[s.d].push(q);S.qs[s.who].unshift({k:'wait',who:s.who})},bot:s=>any(K.graveCard.o(s))[0]},
mail:{q:_('누가 보낸 카드를 볼까요?'),o:pl(),do:(s,v)=>{const m=S.out.find(o=>o.from===v),p=P(s.who);if(!m)return _('{0}님은 오늘 카드를 보내지 않았어요.',N(v));if(m.c==='spell'){mark(4,_('{0}님이 {1}님의 주문카드를 목격했어요.',N(s.who),N(v)),s.who,3);p.susp[v]=4;p.claim={j:v,s:'악',m:1}}return _('{0}님은 {1}님에게 <b>{2}</b>{3} 보냈어요.',N(v),N(m.to),CARD[m.c][0],m.c==='gag'?'을':'를')},bot:s=>trust(s,1)},
lens:{q:_('돋보기로 누구를 볼까요?'),o:pl(),do:(s,v)=>{const t=P(v),r=t.r==='mirror'?'악':side(t),p=P(s.who);if(t.r==='mirror'&&!t.conv)mark(3,_('{0}님이 돋보기에 속아 착한 {1}님을 악으로 봤어요.',N(s.who),N(v)));else if(t.evil&&!bad(p))mark(4,_('{0}님이 돋보기로 악인 {1}님의 정체를 알아냈어요.',N(s.who),N(v)),s.who,3);p.susp[v]=r==='악'?4:r==='선'?-2:p.susp[v];p.claim={j:v,s:r};return _('{0}님의 진영은 <b class="{1}">{2}</b>이에요.',N(v),r,_(r))},bot:s=>trust(s,1)},
dummy:{q:_('지금 누가 가장 수상한가요?'),note:_('게임에는 영향이 없어요. 능력을 쓰는 사람이 티 나지 않게 모두 한 번씩 골라요.'),o:pl(),do:()=>{},bot:()=>0},
ans:{q:s=>ASK[s.c],note:_('묘지기가 당신에게 물었어요. 거짓말해도 돼요.'),wide:1,o:()=>ANS.map((x,i)=>[i,x]),do:(s,v)=>{const q=S.qs[s.by];if(q[0]?.k==='wait')q.shift();tell(s.by,reply(s,v))},bot:s=>s.c===0?(R(6)?1:0):R(3)},
vote:{q:_('누구를 처형할까요?'),o:s=>[...pl()(s),[-1,_('기권')]],do:(s,v)=>{S.votes[s.who]=v},bot:s=>{const p=P(s.who);if(Math.random()<.08)return -1;return max(pl(x=>!(bad(p)&&bad(x)))(s).map(x=>x[0]),j=>(bad(p)?0:p.susp[j])+S.heat[j]*.6+Math.random()*.4)??-1}},
reward:{q:_('돋보기를 누구에게 줄까요?'),note:_('가장 많은 표를 받은 한 명이 오늘 밤 돋보기를 써요.'),o:pl(),do:(s,v)=>{S.rew[s.who]=v},bot:s=>trust(s,-1)},
card:{q:_('어떤 카드를 보낼까요?'),lock:s=>P(s.who).hand.includes('spell')&&sealed()?S.day<3?_('주문카드 (셋째 날부터)'):_('주문카드 (내일부터)'):'',note:s=>!P(s.who).hand.includes('spell')?'':sealed()?S.day<3?_('방어진에 막혀서 아직 주문카드를 보낼 수 없어요. 셋째 날 방어진을 다시 그릴 때 깨지면 보낼 수 있어요.'):_('방어진이 또 완성돼서 오늘은 주문카드를 보낼 수 없어요. 내일부터 보낼 수 있어요.'):_('지금 주문카드를 보낼 수 있어요!'),o:s=>[...new Set(P(s.who).hand)].filter(c=>c!=='spell'||!sealed()).map(c=>[c,CARD[c][0]]),do:(s,v)=>{S.qs[s.who].unshift({k:'to',who:s.who,c:v})},bot:s=>P(s.who).evil&&K.card.o(s).some(x=>x[0]==='spell')?'spell':any(K.card.o(s))[0]},
to:{q:s=>_('{0}, 누구에게 보낼까요?',CARD[s.c][0]),note:s=>CARD[s.c][1]+_(' 받는 사람은 누가 보냈는지 몰라요.'),o:pl(),do:(s,v)=>{const h=P(s.who).hand;h.splice(h.indexOf(s.c),1);S.out.push({c:s.c,to:v,from:s.who})},bot:s=>s.c==='spell'?foe(s):P(s.who).evil?(s.c==='gag'||!nice(s).length?foe(s):any(nice(s))):trust(s,s.c==='gag'?1:-1)},
pat:{},draw:{do:(s,v)=>{S.drawn[s.who]=v},bot:s=>{const p=S.pat[s.who];if(Math.random()>(P(s.who).evil?.6:.07))return p;let d;do d=gen();while(same(d,p));return d}},
role:{},got:{},msg:{},pass:{},pub:{},misres:{},talk:{},tally:{},over:{}};

const unesc=s=>s.replace(/&#(\d+);/g,(_,c)=>String.fromCharCode(c));
function apply(s,v){const r=K[s.k].do?.(s,v);if(typeof r==='string')tell(s.who,r)}
function drain(i){for(let g=0;g<50&&S.qs[i].length&&S.qs[i][0].k!=='wait';g++){const s=S.qs[i].shift();apply(s,K[s.k].bot?.(s))}}
/* 시간제한(초). 토론은 방 설정을 따르고, 살아 있는 사람이 없으면 짧게 끝낸다. */
const TIME={dawn:45,misres:60,tally:40,post:45,pub:8,misresPub:15,tallyPub:10};
const people=()=>ids(p=>p.alive&&!p.bot);
function limit(){const s=S.q[0];if(!s)return S.next==='dawn'&&S.day===1?60:TIME[S.next];
 return s.k==='talk'?(people().length?talkSec:15):s.k==='misres'?TIME.misresPub:s.k==='tally'?TIME.tallyPub:TIME.pub}
function clock(){const key=S.q[0]||S.next+S.day;if(S.key!==key){S.key=key;S.end=Date.now()+limit()*1000;S.ready=[]}}
function adv(){for(let g=0;g<1e4;g++){
 if(S.q.length){if(S.h||S.q[0].k==='over'){clock();return}S.q.shift()}
 else if(S.turns.length){const t=S.turns;S.turns=[];for(const i of t)S.qs[i]=steps(i);for(const i of t)if(P(i).bot)drain(i)}
 else if(S.qs.some((q,i)=>q.length&&P(i).bot&&q[0].k!=='wait'))S.qs.forEach((_,i)=>{if(P(i).bot)drain(i)});
 else if(S.qs.some(q=>q.length)){clock();return}
 else begin(S.next)}}
/* 시간 안에 못 고른 사람 대신 고른다. 불리한 선택(주문카드 사용 등)은 하지 않는다. */
function away(s){if(s.k==='vote'||s.k==='exo'||s.k==='graveWho')return -1;if(s.k==='ans')return 2;
 if(s.k==='card')return P(s.who).hand.find(c=>c==='letter')||P(s.who).hand.find(c=>c!=='spell')||P(s.who).hand[0];return K[s.k].bot?.(s)}
function skipFor(i){for(let g=0;g<50&&S.qs[i].length&&S.qs[i][0].k!=='wait';g++){const s=S.qs[i].shift();apply(s,P(i).bot?K[s.k].bot?.(s):away(s))}}
/* 한 사람이 고른 것을 처리. 잘못되거나 지난 입력은 무시한다. */
function act(i,id,v){if(S.q.length)return false;const s=S.qs[i]?.[0];if(!s||s.id!==id||s.k==='wait')return false;
 if(s.k==='draw'){if(!Array.isArray(v)||v.length!==4||new Set(v).size!==4||v.some(d=>!Number.isInteger(d)||d<0||d>8))return false}
 else if(K[s.k].o){if(!K[s.k].o(s).some(x=>x[0]===v))return false}
 S.qs[i].shift();apply(s,v);adv();return true}
const bellOpen=()=>S.q[0]?.k==='tally'&&S.cand!=null&&!S.bell;
/* 토론은 살아 있는 사람의 과반수, 나머지 화면은 접속한 모두가 눌러야 일찍 넘어간다. */
function need(on){const s=S.q[0];if(!s||s.k==='over'||bellOpen())return null;const v=S.P.map((_,i)=>i).filter(i=>on[i]&&!P(i).bot&&(s.k!=='talk'||P(i).alive));
 return{v,n:s.k==='talk'?Math.floor(v.length/2)+1:v.length}}
function check(on){const w=need(on);if(!w||!w.v.length||w.v.filter(i=>S.ready.includes(i)).length<w.n)return false;S.q.shift();adv();return true}
function ready(i,id,on){const s=S.q[0],w=need(on);if(!s||s.id!==id||!w||!w.v.includes(i))return false;
 if(S.ready.includes(i)){if(s.k==='talk')S.ready=S.ready.filter(x=>x!==i)}else S.ready.push(i);check(on);return true}
/* 서버가 1초에 여러 번 부른다. on: 접속 중인지, gone: 오래 끊겼는지. 바뀐 것이 있으면 true. */
function tick(on,gone){const s=S.q[0];if(s?.k==='over')return false;
 if(s){if(Date.now()>=S.end){S.q.shift();adv();return true}return check(on)}
 const late=Date.now()>=S.end;let hit=false;for(let g=0;g<4;g++)S.qs.forEach((q,i)=>{if((late||gone[i])&&q.length&&q[0].k!=='wait'){skipFor(i);hit=true}});
 if(hit)adv();return hit}
function ring(i){if(S.q[0]?.k!=='tally'||S.cand==null||S.bell||P(i).r!=='bell'||!P(i).alive)return false;S.ring=true;return true}
function accuse(i,j){if(S.q[0]?.k!=='talk'||S.said[i]!=null||!P(i).alive||P(i).gag||!P(j)?.alive)return false;S.said[i]=j;S.heat[j]+=.7;S.say(i,_('저는 {0}님이 의심돼요.',N(j)));talker.hear(i,P(j).name+(lang==='en'?' sus':' 의심'),false);return true}
const canChat=i=>S.q[0]?.k==='over'?'all':!P(i).alive?'dead':S.q.length&&S.next!=='night'&&S.next!=='dawn'&&!P(i).gag?'all':null;
const T=(x,s)=>typeof x==='function'?x(s):x||'';
/* 이 사람에게 보여도 되는 정보만 담는다. */
function view(i,on=[]){const p=P(i),al=bad(p)?ids((x,j)=>x.alive&&bad(x)&&j!==i):[],tw=p.r==='twin'&&!p.inh?ids((x,j)=>x.r==='twin'&&!x.inh&&j!==i):[];
 const me={i,alive:p.alive,rk:p.r,role:ROLE[p.r][0],side:side(p),desc:ROLE[p.r][2],conv:p.conv,allies:al.map(N),twin:tw.map(N),evil:p.evil,hand:p.hand.map(c=>CARD[c][0]),gag:p.gag,pop:p.pop,news:p.news.slice(-6),
  goal:p.r==='plague'?_('나를 포함해 {0}명 이하로 남을 때까지 살아 있으면 혼자 이겨요.',DOOM[S.n])+_(' 지금 {0}명 살아 있어요.',alive().length):p.r==='gamb'?(S.n<7?_('한 번 맞히고 끝까지 살아남으면, 이긴 편과 함께 이겨요.'):_('{0}번 맞히면 바로 혼자 이겨요.',goal(S.n)))+_(' 지금까지 {0}번 맞혔어요.',p.hits):''};
 const out={me,day:S.day,night:!S.q.length&&S.next==='dawn',players:S.P.map(x=>({name:N(S.P.indexOf(x)),alive:x.alive,bot:x.bot})),chat:canChat(i)};
 const s=S.q[0];if(s?.k!=='over'){out.left=Math.max(0,S.end-Date.now());out.total=limit()*1000}
 if(s){s.id??=++uid;const o={k:s.k,id:s.id},w=need(on);if(w)o.vote={have:w.v.filter(x=>S.ready.includes(x)).length,need:w.n,can:w.v.includes(i),mine:S.ready.includes(i)};
  if(s.k==='pub')Object.assign(o,{t:s.t,lines:s.lines});
  if(s.k==='misres')Object.assign(o,{ok:S.ok,again:S.day>1,teams:S.teams.map((t,j)=>({names:[...t].sort((a,b)=>a-b).map(N),wrong:t.filter(wrong).length,g:S.slots[j].map(x=>({p:S.drawn[x],bad:wrong(x)}))}))});
  if(s.k==='talk')Object.assign(o,{gag:ids(x=>x.alive&&x.gag).map(N),accuse:S.P.some(x=>x.bot)&&p.alive&&!p.gag&&S.said[i]==null?alive().filter(j=>j!==i).map(j=>[j,N(j)]):null,last:S.day===1});
  if(s.k==='tally')Object.assign(o,{c:Object.entries(s.c).sort((a,b)=>b[1]-a[1]).map(([x,c])=>[N(x),c]),cand:S.cand==null?null:N(S.cand),bellOpen:bellOpen(),bell:p.alive&&p.r==='bell'&&!S.bell&&S.cand!=null&&!S.ring,rang:p.r==='bell'&&S.ring});
  if(s.k==='over')Object.assign(o,{w:s.w,by:s.by,mvp:s.mvp,hl:s.hl,rows:S.P.map((x,j)=>({name:N(j),alive:x.alive,rk:x.r,role:ROLE[x.r][0],side:side(x),conv:x.conv,inh:x.inh,win:s.win.includes(j)}))});
  out.pub=o}
 else{const q=S.qs[i][0];if(q){q.id??=++uid;const o={k:q.k,id:q.id};
   if(q.k==='msg')o.text=q.text;if(q.k==='got')o.cards=p.got.map(c=>CARD[c]);if(q.k==='pat')o.p=S.pat[i];
   if(K[q.k].o)Object.assign(o,{q:T(K[q.k].q,q),note:T(K[q.k].note,q),lock:T(K[q.k].lock,q),wide:!!K[q.k].wide,o:K[q.k].o(q)});out.step=o}
  out.wait=S.qs.filter(q=>q.length).length}
 return out}
/* 컴퓨터가 직업이나 카드를 물어보는 말에 할 대답. 악은 거짓말한다. */
const lie={},talker=chatter({S:()=>S,N,alive,bad,max,wrong,
 role:(i,real)=>ROLE[real||!P(i).evil?P(i).r:lie[i]??=any(['exo','grave','bell'])][0],
 card:i=>{const c=P(i).had||[];if(!c.length)return null;const x=c.find(c=>c!=='spell'&&c!=='letter')||'letter';return CARD[P(i).evil&&x!=='letter'?'letter':x][0]}},lang,talkSec);
newGame();
return{hear:talker.hear,chatter:talker.tick,view,act,ready,tick,ring,accuse,canChat,over:()=>S.q[0]?.k==='over'&&S.q[0],_S:()=>S,gagged:i=>P(i).gag}
};
