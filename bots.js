/* 컴퓨터 참가자의 채팅. 정해진 말 가운데 지금 상황에 맞는 것을 골라, 사람처럼 시간차를 두고 말한다.
   {a}: 말하는 대상, {b}: 다른 사람. 사람이 쓴 글은 낱말만 살펴보고 저장하지 않는다. */
const KO={
dead1:['{a}님이 죽다니... 너무해요.','헐, {a}님이요?!','{a}님을 왜 노렸을까요? 뭔가 알고 있었나?','{a}님... 편히 쉬세요. 꼭 잡아줄게요.'],
safe:['밤에 아무도 안 죽었어요! 누가 방패 받았나?','다들 살아 있네요? 왠지 더 불안한데요.','오늘은 다 살았다! 근데 이제 시작이죠.'],
wardok:['방어진 성공! 다들 잘 그렸네요.','오, 방어진 완벽한데요? 악도 그냥 맞게 그렸나 봐요.'],
wardbad:['방어진 틀린 사람 누구예요?','일부러 틀린 사람 있죠? 솔직히 말해요.','저는 진짜 똑같이 그렸어요. 누가 틀린 거예요?'],
sus:['저는 {a}님이 의심돼요.','{a}님 좀 수상하지 않아요?','제 촉은 {a}님이에요.','솔직히 {a}님 말이 잘 안 믿겨요.','{a}님, 어젯밤에 뭐 하셨어요?','{a}님한테 자꾸 눈길이 가요. 나쁜 쪽으로요.'],
susward:['{a}님 팀에서 문양이 틀렸잖아요. 저는 {a}님이 걸려요.','첫날 방어진 틀린 팀에 {a}님 있었죠?'],
quiet:['{a}님, 왜 이렇게 조용해요?','{a}님은 어떻게 생각해요?','{a}님 말 좀 해봐요. 더 수상해 보여요 ㅋㅋ'],
ask:['{a}님은 누가 제일 의심돼요?','{a}님, 우리 편 맞죠?','{a}님 의견이 궁금해요.'],
askcard:['{a}님, 어제 무슨 카드 받았어요?'],
deny:['저 진짜 아니에요!','네?? 저요? 억울해요.','저 말고 다른 사람을 보세요!','저 처형하면 후회할걸요...','증거 있어요?','와, 저를 의심한다고요? 상처예요.'],
denyb:['저를 의심하는 {b}님이 더 수상한데요?','{b}님, 왜 저한테 몰아가요?','저 말고 {b}님부터 봐야죠.'],
agree:['저도 {a}님이 좀 걸려요.','인정. {a}님 이상해요.','오, 저도 {a}님 생각했어요.'],
disagree:['{a}님은 아닌 것 같은데요?','음... {a}님은 착해 보여요.','{a}님으로 몰아가는 거, 너무 성급하지 않아요?'],
trust:['{a}님은 일단 믿어볼게요.','저도 {a}님은 아닌 것 같아요.','{a}님을 감싸는 이유가 있어요? ㅋㅋ'],
banter:['저는 그냥 평화롭게 살고 싶어요...','인챈트리스 지금 웃고 있을 듯 ㅋㅋ','카드 열어보기 무서워요.','아무도 못 믿겠다...','이러다 우리 다 죽어요.','저한테 이상한 카드 보내지 마세요 ㅠㅠ','다들 표정 관리 잘하네요.','누가 거짓말하는지 다 보여요. 사실 안 보여요.'],
vote:['저는 {a}님한테 투표할게요.','시간 없어요. 저는 {a}님이요!','마음 정했어요. {a}님.'],
hi:['안녕하세요! 오늘은 살아남고 싶네요.','안녕하세요 ㅎㅎ 착한 편 맞죠?','반가워요! 저는 진짜 착한 편이에요.'],
laugh:['ㅋㅋㅋㅋ','웃는 사람이 범인이에요 ㅋㅋ','지금 웃음이 나와요? ㅋㅋ'],
card:['저는 {a} 받았어요.','어제 {a} 왔어요. 진짜예요.'],
nocard:['저는 받은 카드가 없어요.','저한테는 아무것도 안 왔어요 ㅠㅠ'],
rolno:['그건 비밀이에요. 말하면 오늘 밤에 죽어요 ㅠㅠ','직업은 말 못 해요. 착한 편인 건 맞아요.','먼저 말하면 저도 말할게요 ㅋㅋ'],
rolyes:['알겠어요... 제 직업은 {a}. 비밀 지켜주세요!','다들 믿으니까 말할게요. 제 직업은 {a}.'],
who:['저는 {a}님이요.','지금은 {a}님이 제일 의심돼요.','굳이 고르면 {a}님?'],
calm:['{a}님, 그럼 누구 같아요?','범인도 보통 그렇게 말하던데요 ㅋㅋ','음, 일단 믿어볼게요.'],
idle:['음... 그럴 수도 있겠네요.','오, 진짜요?','일리 있어요.','그럼 누구한테 투표할까요?','저는 아직 모르겠어요.'],
ghost:['죽으니까 편하네요 ㅋㅋ','살아 있는 사람들 보니까 답답하다...','제가 왜 죽었는지 아직도 모르겠어요.','복수하고 싶다...'],
ghostrole:['이제 말할 수 있네요. 제 직업은 {a}.'],
win:['이겼다! ㅋㅋㅋ','우리가 해냈어요!'],lose:['아... 거의 다 이겼는데.','졌지만 재밌었어요 ㅠㅠ'],reveal:['{a}님이 인챈트리스였어요?? 소름.','{a}님, 연기 진짜 잘한다...'],bye:['재밌었어요! 한 판 더 해요.','다음 판엔 제가 꼭 살아남을 거예요.']};
const EN={
dead1:['{a} is dead?! That’s so messed up.','Wait, {a}?!','Why would they go after {a}? Did they know something?','RIP {a}. We’ll get them for you.'],
safe:['Nobody died! Did someone get a Shield?','Everyone’s alive? That makes me more nervous.','We all made it. For now.'],
wardok:['Perfect ward! Nice drawing, everyone.','Flawless ward? Guess Evil played along.'],
wardbad:['Okay, who messed up the ward?','Someone got it wrong on purpose. Fess up.','I copied mine exactly. Who was it?'],
sus:['I think it’s {a}.','Is it just me or is {a} acting weird?','My gut says {a}.','I’m not buying anything {a} says.','{a}, what were you up to last night?','I’ve got my eye on {a}.'],
susward:['Someone on {a}’s team messed up the ward. I’m looking at {a}.','Wasn’t {a} on the team that broke the ward?'],
quiet:['{a}, why so quiet?','What do you think, {a}?','Say something, {a}. The silence is sus lol'],
ask:['{a}, who do you suspect?','{a}, you’re on our side, right?','I want to hear what {a} thinks.'],
askcard:['{a}, what card did you get yesterday?'],
deny:['It’s not me, I swear!','Me?? No way.','Look at literally anyone else!','You’ll regret executing me...','Got any proof?','Wow. That hurts.'],
denyb:['{b} is accusing me? That’s pretty sus.','{b}, why are you pinning this on me?','Forget me, look at {b}.'],
agree:['Yeah, {a} feels off to me too.','Agreed. {a} is being weird.','I was thinking {a} too.'],
disagree:['I don’t think it’s {a}.','Hmm, {a} seems nice though.','Aren’t we rushing to blame {a}?'],
trust:['Fine, I’ll trust {a} for now.','I don’t think it’s {a} either.','Why are you defending {a}? lol'],
banter:['I just want to live in peace...','The Enchantress is laughing at us right now lol','I’m scared to open my mail.','I trust no one.','At this rate we’re all dead.','Please don’t mail me anything weird.','You all have great poker faces.','I can always spot a liar. Okay, I can’t.'],
vote:['I’m voting for {a}.','Running out of time. I say {a}!','Made up my mind. It’s {a}.'],
hi:['Hey! Hoping to survive this one.','Hi! You’re one of the good guys, right?','Hey there! I’m totally Good, by the way.'],
laugh:['lol','Whoever’s laughing is the witch lol','How are you laughing right now? lol'],
card:['I got a {a}.','A {a} came for me yesterday. For real.'],
nocard:['I didn’t get any cards.','No mail for me :('],
rolno:['Can’t say. I’d be dead by morning.','Not telling, but I’m on the Good side.','You first lol'],
rolyes:['Okay, fine. My role: {a}. Keep it quiet!','I’ll trust you all. My role: {a}.'],
who:['I’d say {a}.','Right now, mostly {a}.','If I had to pick? {a}.'],
calm:['Then who do you think it is, {a}?','That’s what the witch would say lol','Okay, I’ll believe you. For now.'],
idle:['Hmm, could be.','Oh, really?','Fair point.','So who are we voting for?','I’m still not sure.'],
ghost:['Being dead is kind of relaxing lol','Watching the living is painful...','I still don’t know why I died.','I want revenge.'],
ghostrole:['I can finally say it. My role: {a}.'],
win:['We won! lol','We did it!'],lose:['Ugh, we were so close.','We lost, but that was fun.'],reveal:['{a} was the Enchantress?! Chills.','{a}, that was some great acting.'],bye:['That was fun! One more?','I’m surviving the next one. Watch me.']};
const RE={
hi:/안녕|하이\b|ㅎㅇ|반가|^(hi|hey|hello|yo)\b/i,laugh:/ㅋㅋ|ㅎㅎ|\blol|haha|lmao/i,
card:/카드|받았|받은|편지|돋보기|방패|재갈|확성기|\bcard|\bmail\b|what did you get|got what/i,
role:/직업|정체|역할|뭐 ?하는|너 ?뭐야|\brole|who are you|what are you/i,
who:/누구|누가|의심가|\bwho\b|suspect\?/i,
self:/(나|난|저|전|내가|제가)(는|은)? ?(진짜 |정말 )?(아니|착한|아닌)|억울|결백|\bnot me\b|i'?m (good|innocent)|wasn'?t me|it'?s not me/i,
no:/아닌|아니야|아니에요|아님|믿어|믿을|착한|착해|not |isn'?t|innocent|trust/i,
sus:/의심|수상|범인|마녀|인챈|악(이|인|같|쪽|역| 편|\?|$)|처형|투표|죽이|거짓|뻥|이상해|너지|맞지|\bsus|\bevil|witch|enchantress|liar|lying|vote|execute|kill|it'?s you|guilty/i};
const any=a=>a[Math.floor(Math.random()*a.length)],rnd=(a,b)=>a+Math.random()*(b-a);
/* g: 게임 쪽에서 넘겨주는 도구 */
module.exports=function chatter(g,lang,talkSec){
const T=lang==='en'?EN:KO,used={};let qu=[],tk=null,last=null,asks={},ghosts=new Set(),phase=null;
function line(k,a,b){const u=used[k]??=[];let L=T[k].filter(x=>!u.includes(x));if(!L.length){used[k]=[u.at(-1)];L=T[k].filter(x=>x!==u.at(-1));if(!L.length)L=T[k]}const x=any(L);used[k].push(x);
 return x.replace(/\{a\}/g,()=>typeof a==='number'?g.N(a):a).replace(/\{b\}/g,()=>b==null?'':g.N(b))}
const S=()=>g.S(),P=i=>S().P[i],living=()=>g.alive().filter(i=>P(i).bot&&!P(i).gag),people=()=>S().P.map((_,i)=>i).filter(i=>!P(i).bot);
const put=(i,ms,f,o)=>qu.push({i,at:Date.now()+ms,f,...o});
const target=i=>g.max(g.alive().filter(j=>j!==i&&!(g.bad(P(i))&&g.bad(P(j)))),j=>(g.bad(P(i))?0:P(i).susp[j])+S().heat[j]*.6+Math.random()*.5);
const speaker=(not=[])=>{const L=living().filter(i=>!not.includes(i));return L.length?g.max(L,i=>-(tk?.n[i]||0)+Math.random()*1.2):null};
function out(i,x,dead){if(tk&&!dead)tk.n[i]=(tk.n[i]||0)+1;S().say(i,x,dead)}
/* 토론 시작. claims: 돋보기 등으로 알아낸 것 */
function start(claims){const s=S(),h=people().filter(i=>P(i).alive).length;qu=[];last=null;const many=h>2;
 tk={n:{},left:many?6:14,gap:Math.min(9,Math.max(3.5,talkSec/22))*(many?2:1),next:Date.now()+1200,open:true,spoke:new Set(),many,voted:0,poked:new Set()};
 claims.forEach((c,k)=>put(c.i,2600+k*2300,()=>{last={i:c.i,j:c.j,s:c.s==='악'};return c.t}));tk.next+=claims.length*2300}
function auto(){const s=S(),i=speaker(last&&!tk.open?[last.i]:[]);if(i==null)return;const day1=s.day===1;
 if(tk.open){tk.open=false;const d=s.fell;return out(i,day1?line(s.ok?'wardok':'wardbad'):d!=null&&d!==i?line('dead1',d):line('safe'))}
 if(last&&last.s&&!last.done&&g.alive().includes(last.j)){last.done=true;
  if(P(last.j).bot&&!P(last.j).gag&&Math.random()<.75){const b=last.i;return out(last.j,Math.random()<.45?line('denyb',null,b):line('deny'))}
  if(i!==last.j&&Math.random()<.6){const mate=g.bad(P(i))&&g.bad(P(last.j));return out(i,line(mate||Math.random()<.4?'disagree':'agree',last.j))}}
 const q=!tk.many&&people().filter(j=>P(j).alive&&!P(j).gag&&!tk.spoke.has(j)&&!tk.poked.has(j));
 const r=Math.random();
 if(q&&q.length&&r<.4){const j=any(q);tk.poked.add(j);const k=any(day1?['quiet','ask']:['quiet','ask','askcard']);return out(i,line(k,j))}
 if(r<.75){const j=target(i);if(j!=null){last={i,j,s:true};const w=day1&&!s.ok&&s.teams?.find(t=>t.includes(j)&&!t.includes(i)&&t.some(g.wrong));return out(i,line(w?'susward':'sus',j))}}
 out(i,line('banter'))}
/* 사람이 말했을 때 */
function hear(i,text,dead){const x=text.toLowerCase();
 if(dead){const L=S().P.map((_,j)=>j).filter(j=>P(j).bot&&!P(j).alive);if(L.length&&qu.filter(q=>q.d).length<1){const j=any(L);put(j,rnd(1500,3200),()=>line('ghost'),{d:1})}return}
 if(S().q[0]?.k!=='talk')return;tk?.spoke.add(i);if(qu.filter(q=>q.r).length>=3)return;
 const hit=S().P.map((p,j)=>j).filter(j=>j!==i&&P(j).alive&&names(j).some(n=>has(x,n)))[0]??null,L=living(),go=(j,ms,f)=>put(j,ms+rnd(0,900),f,{r:1});
 if(!L.length)return;const bot=hit!=null&&L.includes(hit)?hit:null,one=bot??speaker();
 const sus=RE.sus.test(x),no=RE.no.test(x);
 if(tk)tk.next=Math.max(tk.next,Date.now()+rnd(4500,7000));
 if(RE.self.test(x))return go(one,1500,()=>line('calm',i));
 if(hit!=null&&no&&!RE.who.test(x)){S().heat[hit]-=once(i,'-')?.3:0;return go(speaker([hit])??one,1600,()=>line('trust',hit))}
 if(RE.role.test(x)&&!(sus&&hit==null&&!/\?/.test(x))){const j=one,n=asks[j]=(asks[j]||0)+1;return go(j,1700,()=>n>1&&Math.random()<.6?line('rolyes',g.role(j)):line('rolno'))}
 if(RE.card.test(x))return go(one,1600,()=>{const c=g.card(one);return c?line('card',c):line('nocard')});
 if(RE.who.test(x)&&(hit==null||bot!=null)){const say=j=>()=>{const t=target(j);last={i:j,j:t,s:true};return t==null?line('idle'):line('who',t)};go(one,1500,say(one));const two=speaker([one]);if(bot==null&&two!=null)go(two,3800,say(two));return}
 if(hit!=null&&sus){if(once(i,'+'))S().heat[hit]+=.45;last={i,j:hit,s:true,done:true};
  if(bot!=null)go(bot,1300,()=>Math.random()<.35?line('denyb',null,i):line('deny'));const o=speaker([hit]);if(o!=null&&(bot==null||Math.random()<.65))go(o,bot==null?1500:3900,()=>line(g.bad(P(o))&&g.bad(P(hit))||Math.random()<.35?'disagree':'agree',hit));return}
 if(RE.hi.test(x)){go(one,1000,()=>line('hi'));const two=speaker([one]);if(two!=null)go(two,2400,()=>line('hi'));return}
 if(RE.laugh.test(x))return go(one,1000,()=>line('laugh'));
 if(bot!=null||Math.random()<(tk?.many?.2:.75))go(one,1700,()=>line('idle'))}
const once=(i,k)=>{const o=S().heard??={};if(o[i+k]===S().day)return false;o[i+k]=S().day;return true};
const has=(x,n)=>/^[\x00-\x7f]+$/.test(n)?new RegExp('(^|[^a-z0-9])'+n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'($|[^a-z0-9])').test(x):x.includes(n);
const names=j=>{const n=P(j).name.toLowerCase(),k=j+1;return P(j).bot?(lang==='en'?['bot '+k,'bot'+k,'#'+k]:['컴퓨터 '+k,'컴퓨터'+k,'컴 '+k,'컴'+k,'봇'+k,'봇 '+k,k+'번']).filter(m=>true):[n]};
function end(o){qu=[];tk=null;const B=S().P.map((_,i)=>i).filter(i=>P(i).bot).sort(()=>Math.random()-.5);if(!B.length)return;const e=S().P.findIndex(p=>p.r==='ench'),w=i=>o.win.includes(i);
 B.slice(0,3).forEach((i,k)=>put(i,1800+k*2600,()=>k===1&&e>=0&&e!==i?line('reveal',e):k===2?line('bye'):line(w(i)?'win':'lose'),{z:1}))}
/* 0.3초마다 불린다. */
function tick(){const s=S(),q=s.q[0],now=Date.now();
 if(q?.k==='over'){if(phase!=='over'){phase='over';end(q)}}else phase=q?.k||null;
 qu=qu.filter(m=>m.z?phase==='over':m.d?phase!=='over'&&!P(m.i).alive:phase==='talk'&&P(m.i).alive&&!P(m.i).gag);
 const m=qu.filter(m=>m.at<=now).sort((a,b)=>a.at-b.at)[0];if(m){qu.splice(qu.indexOf(m),1);const x=m.f();if(x)out(m.i,x,!!m.d);if(tk)tk.next=Math.max(tk.next,now+2200);return}
 if(phase==='over')return;
 if(people().some(i=>!P(i).alive))for(let i=0;i<s.P.length;i++)if(P(i).bot&&!P(i).alive&&!ghosts.has(i)){ghosts.add(i);put(i,rnd(4000,16000),()=>Math.random()<.5?line('ghostrole',g.role(i,true)):line('ghost'),{d:1})}
 if(phase!=='talk'||!tk)return;const left=s.end-now;
 if(s.day>1&&left<16000&&left>3000&&tk.voted<2&&now>=tk.next){const i=speaker();tk.voted++;tk.next=now+3500;const j=i==null?null:target(i);if(j!=null){P(i).susp[j]+=.4;out(i,line('vote',j))}return}
 if(now>=tk.next&&tk.left>0&&left>5000){tk.left--;tk.next=now+tk.gap*1000*rnd(.7,1.35);auto()}}
return{start,hear,tick}};
