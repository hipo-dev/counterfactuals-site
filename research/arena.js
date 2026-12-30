'use strict';
(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const fmt=n=>n.toFixed(4);
 const pickers=Array.from(document.querySelectorAll('#human button'));
 const films=[$('film0'),$('film1')], contexts=films.map(b=>b.querySelector('canvas').getContext('2d'));
 const overlay=document.createElement('canvas');overlay.width=overlay.height=256;
 const brush=overlay.getContext('2d'),pixels=brush.createImageData(256,256);
 const signal=$('signal'), pen=signal.getContext('2d');
 const layers=Array.from($('layerButtons').children);
 const decks={
   sim:{title:'PureSim v3',count:50,path:'duel.json',prefix:'S3-'},
   real:{title:'Real2Sim v6',count:53,path:'real-duel.json',prefix:'R6-'}
 };
 const params=new URLSearchParams(location.search);
 let dataset=params.get('set')==='real'?'real':'sim';
 const sharedDeck=dataset,buttons=Array.from($('duelSets').children);
 const saved=new Map();
 const deck=()=>decks[dataset];
 let records,record,run=0,frames=[],meta,predictions,truth,round=0,answer=null,ai=0,you=0;
 let active=false,loading=false,broken=false,frame=0,side=null,layer='heat',playing=!reduced.matches,last=0,anim,request;
 const code=params.get('duel')||'';
 const shared=/^([a-f0-9]{12})-([01])$/.exec(code);
 function labels(){
   $('roundNo').textContent=tr('Round ','回合 ')+String(round+1).padStart(2,'0')+' / '+deck().count;
   $('match').textContent=tr('You  ','你  ')+you+'　:　'+ai+'  AI';
   $('duelSource').textContent=deck().title+(record?'　/　'+record.id:'');
   buttons.forEach(el=>el.setAttribute('aria-pressed',el.dataset.deck===dataset));
   $('duelLimit').textContent=deck().count+tr(' development pairs · 24 fps · Each set keeps its score until reload.',' 对开发样本 · 24 帧/秒 · 两套题分别计分，刷新后清零。');
   $('duelMethod').textContent=t(dataset==='real'?'realMethod':'duelMethod');
   const source=$('sourceD'),a=record?.attribution;
   source.hidden=!a;source.replaceChildren();
   if(a){
     const link=(title,url)=>{
       const l=document.createElement('a');l.textContent=title+' ↗';l.href=url.replace(/^http:/,'https:');l.rel='noopener noreferrer';l.target='_blank';return l;
     };
     const by=document.createElement('p');by.textContent=a.credit;
     const note=document.createElement('p');
     note.textContent=tr('Adapted excerpt · reframing, retiming, simulation and difference masks. No agency endorsement is implied.','片段经过取景、重新定时、仿真与差异标注。展示不代表原机构背书。');
     source.append(link(tr('Source footage','实拍来源'),a.source),'　·　',link(a.license,a.terms),by,note);
   }
   $('duelPlay').ariaLabel=playing?tr('Pause challenge','暂停对战'):tr('Play challenge','播放对战');
   $('duelPlay').querySelector('use').setAttribute('href',playing?'#pause':'#play');
   $('less').ariaLabel=tr('Back one frame','对战上一帧');$('more').ariaLabel=tr('Forward one frame','对战下一帧');
   $('duelTime').ariaLabel=tr('Challenge timeline','对战时间轴');
   $('duelLoad').textContent=broken?tr('Load failed · Retry','未能加载 · 点击重试'):tr('Loading pair…','正在载入对照…');
   if(!meta)return;
   const blind=answer===null;
   films.forEach((b,i)=>{
     const name='AB'[i]+(blind?'':'　'+((i^side)?tr('Violation','异常'):tr('Normal','正常')));
     b.querySelector('span').textContent=name;b.ariaLabel=name;
   });
   $('pickD').hidden=!blind;
   $('reviewD').hidden=$('duelAnalysis').hidden=blind;
   if(blind)return;
   const machine=Number(meta.peaks[1]>meta.peaks[0])^side;
   $('winner').textContent=tr((answer^side?'Correct. ':'Look again. ')+'AB'[1^side]+' breaks physics.',(answer^side?'答对了。':'再看一遍。')+'AB'[1^side]+' 违反物理规律。');
   $('aiPick').textContent=tr('You chose ','你选了 ')+ 'AB'[answer]+tr('. AI chose ','，AI 选了 ')+'AB'[machine]+tr('. Peak scores ','。峰值 ')+
     'A '+fmt(meta.peaks[side])+' / B '+fmt(meta.peaks[1^side])+tr('. ', '。')+
     (meta.peaks[1]>.5?tr('Violation detected.','异常片报警。'):tr('Violation missed.','异常片未报警。'))+
     (meta.peaks[0]>.5?tr(' False alarm on normal clip.','正常片误报。'):tr(' No false alarm.','正常片无误报。'));
   $('goOnset').textContent=tr('Label onset','标注起点')+' · '+meta.onset;
   $('goPeak').textContent=tr('Violation peak','异常片峰值')+' · '+peak();
   $('mapHelp').textContent={
     heat:tr('CF28 · Predicted coverage over the last 5 frames, including this one. Yellow marks frequent coverage. The ring marks the current predicted point, not confidence.','CF28 · 统计含当前帧在内最近 5 帧的预测覆盖率。越黄越频繁，不代表置信度。圆环是当前帧的预测点。'),
     pred:tr('Orange shows CF28’s predicted region on this frame. A frame may have no prediction.','橙色是 CF28 在这一帧预测的区域。某些帧没有预测区域。'),
     truth:dataset==='real'?tr('Mint shows changed pixels, including possible shadows and exposed background.','薄荷绿表示差异像素，可能包括阴影和露出的背景。'):tr('Mint marks the generator’s target. The normal clip has no target.','薄荷绿是生成器标出的目标区域。正常片没有标注。'),
     none:tr('Original evaluation frames with no overlay.','评估画面，未叠加任何区域。')
   }[layer];
   $('spectrum').hidden=layer!=='heat';
   layers.forEach(b=>b.setAttribute('aria-pressed',b.dataset.layer===layer));
   $('nextD').textContent=round===deck().count-1?tr('Play again ↻','再来一轮 ↻'):tr('Next round →','下一题 →');
 }
 const peak=()=>meta.lines[1].indexOf(Math.max(...meta.lines[1]));
 function drawMask(ctx,stream,frame,layer,meta,predictions,truth){
   if(layer==='none'||(layer==='truth'&&!stream))return;
   const ref=layer==='truth',raw=ref?truth:predictions,base=ref?0:stream*120*8192;
   const first=layer==='heat'?Math.max(0,frame-4):frame;
   const count=frame-first+1;
   const rgba=pixels.data;
   rgba.fill(0);
   for(let f=first;f<=frame;f++){
     const off=base+8192*f;
     for(let i=0;i<8192;i++){
       let bits=raw[off+i];
       while(bits){
         const j=31-Math.clz32(bits&-bits);
         rgba[(i*8+j)*4+3]++;bits&=bits-1;
       }
     }
   }
   for(let i=0;i<rgba.length;i+=4){
     if(!rgba[i+3])continue;
     const v=rgba[i+3]/count;
     rgba[i]=ref?60:255;rgba[i+1]=ref?247:(layer==='heat'?v*v*214+35:97);
     rgba[i+2]=ref?186:layer==='heat'?154*(1-v):40;rgba[i+3]=95+v*96;
   }
   brush.putImageData(pixels,0,0);ctx.drawImage(overlay,0,0);
   if(layer==='heat'){
     const j=meta.points[stream][frame];
     ctx.beginPath();ctx.arc(j%256+.5,Math.floor(j/256)+.5,5,0,2*Math.PI);
     ctx.lineWidth=2.6;ctx.strokeStyle='#000a';ctx.stroke();ctx.lineWidth=1.4;ctx.strokeStyle='#fff';ctx.stroke();
   }
 }
 function trace(){
   const w=signal.width,h=signal.height,x=f=>w*f/119,y=v=>8+(h-16)*(1-v);
   pen.clearRect(0,0,w,h);pen.lineWidth=2;pen.strokeStyle='#bfbfc180';
   pen.setLineDash([8,7]);pen.beginPath();pen.moveTo(0,h/2);pen.lineTo(w,h/2);pen.stroke();pen.setLineDash([]);
   pen.fillStyle='#ffffff80';pen.font='18px monospace';pen.fillText('0.50',5,h/2-7);
   ['#ff915a','#85d7fe'].forEach((c,i)=>{
     pen.strokeStyle=c;pen.lineWidth=3;pen.beginPath();
     meta.lines[i^side].forEach((v,n)=>pen.lineTo(x(n),y(v)));pen.stroke();
   });
   pen.strokeStyle='#a6f2ce';pen.lineWidth=2;pen.beginPath();pen.moveTo(x(meta.onset),0);pen.lineTo(x(meta.onset),h);pen.stroke();
   pen.fillStyle='white';pen.fillRect(x(frame)-2,0,4,h);
   $('signalValues').textContent='A '+fmt(meta.lines[side][frame])+'　B '+fmt(meta.lines[1^side][frame]);
 }
 function paint(){
   if(!meta)return;
   contexts.forEach((ctx,i)=>{
     const s=i^side;
     ctx.drawImage(frames[frame],s*256,0,256,256,0,0,256,256);
     if(answer!==null)drawMask(ctx,s,frame,layer,meta,predictions,truth);
   });
   $('duelTime').value=frame;
   $('duelFrame').textContent=String(frame).padStart(3,'0')+' / 119';
   if(answer!==null)trace();
 }
 function step(now){
   if(!last)last=now;
   const n=Math.floor((now-last)*24/1000);
   if(n>0){last+=n*1000/24;frame=(frame+n)%120;paint()}
   anim=requestAnimationFrame(step);
 }
 function update(){
   cancelAnimationFrame(anim);last=0;
   if(meta&&active&&playing&&!document.hidden)anim=requestAnimationFrame(step);
   labels();paint();
 }
 function seek(n){frame=Math.max(0,Math.min(n,119));playing=false;update()}
 function lock(yes){
   [...films,...pickers,$('duelPlay'),$('duelTime'),$('more'),$('less'),$('sendRound')].forEach(el=>el.disabled=yes);
 }
 async function unpack(bytes){
   const gz=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
   return new Uint8Array(await new Response(gz).arrayBuffer());
 }
 async function get(path,signal){
   const r=await fetch(path,{signal});
   if(!r.ok)throw Error('Unavailable asset');
   return r;
 }
 function shuffle(a){
   for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
   return a;
 }
 async function decodePair(item,signal,pending){
     const bytes=new Uint8Array(await (await get('https://counterfactuals.world/content/media/duel/'+item.file,signal)).arrayBuffer());
     const digest=await crypto.subtle.digest('SHA-256',bytes);
     if(Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')!==item.sha256)throw Error('Digest mismatch');
     const view=new DataView(bytes.buffer);
     let pos=0;
     function part(){const len=view.getUint32(pos,true);pos+=4;const b=bytes.subarray(pos,pos+len);pos+=len;return b}
     const head=JSON.parse(new TextDecoder().decode(part()));
     if(head.id!==item.id)throw Error('Pair mismatch');
     for(let i=0;i<120;i+=8){
       if(signal.aborted)throw new Error("Cancelled");
       pending.push(...await Promise.all(Array.from({length:8},()=>createImageBitmap(new Blob([part()],{type:'image/jpeg'})))));
     }
     const [pred,target]=await Promise.all([unpack(part()),unpack(part())]);
     if(pos!==bytes.length||pending.some(f=>f.width!==512||f.height!==256)||pred.length!==1966080||target.length!==983040)throw Error('Invalid frames');
     return {pred,target,head};
 }
 async function load(){
   request?.abort();
   const ctrl=request=new AbortController(),signal=ctrl.signal;
   const id=++run,selected=deck(),pending=[];
   loading=true;broken=false;meta=null;record=null;
   $('pickD').hidden=false;$('reviewD').hidden=$('duelAnalysis').hidden=true;
   $('duelLoad').hidden=false;$('sharePanel').hidden=true;$('shareResult').textContent='';
   films.forEach((b,i)=>{b.querySelector('span').textContent=b.ariaLabel='AB'[i]});
   frames.forEach(f=>f.close());frames=[];lock(true);update();
   const timer=setTimeout(()=>ctrl.abort(),45000);
   try{
     if(!records){
       const items=shuffle(await (await get('./research/'+selected.path,signal)).json());
       if(id!==run)return;
       if(items.length!==selected.count||items.some(r=>!r.id.startsWith(selected.prefix)))throw Error('Wrong deck');
       if(shared&&dataset===sharedDeck){
         const start=items.findIndex(r=>r.file.startsWith(shared[1]));
         if(start<0)throw Error('Unknown challenge');
         items.unshift(...items.splice(start,1));
       }
       records=items;
     }
     const item=records[round];
     if(side===null)side=round===0&&shared&&item.file.startsWith(shared[1])?+shared[2]:Math.floor(Math.random()*2);
     const {pred,target,head}=await decodePair(item,signal,pending);
     if(id!==run)return;
     predictions=pred;truth=target;frames=pending;meta=head;record=item;lock(false);$('duelLoad').hidden=true;
     if(answer!==null)films.forEach(b=>b.disabled=true);
   }catch(e){if(id===run){broken=true;console.error('Challenge',e.name,e.message)}}
   finally{
     clearTimeout(timer);
     if(frames!==pending)pending.forEach(f=>f.close());
     if(id===run){loading=false;update()}
   }
 }
 function address(){
   const url=new URL(location.href);
   url.searchParams.set('set',dataset);url.searchParams.delete('duel');url.hash='duel';
   history.replaceState(null,'',url);
 }
 function begin(){
   side=null;frame=0;playing=!reduced.matches;answer=null;layer='heat';
 }
 buttons.forEach(b=>b.onclick=()=>{
   if(b.dataset.deck===dataset)return;
   saved.set(dataset,{records,round,answer,ai,you,frame,side,layer,playing});
   dataset=b.dataset.deck;
   const prior=saved.get(dataset);
   if(prior)({records,round,answer,ai,you,frame,side,layer,playing}=prior);
   else{records=null;round=ai=you=0;begin()}
   address();load();
 });
 function chooseD(i){
   if(!meta||answer!==null)return;
   answer=i;you+=i^side;ai+=Number(meta.peaks[1]>meta.peaks[0]);
   films.forEach(b=>b.disabled=true);
   seek(peak());
 }
 films.forEach((b,i)=>b.onclick=pickers[i].onclick=()=>chooseD(i));
 $('nextD').onclick=()=>{if(++round===deck().count){round=0;ai=you=0;shuffle(records)}begin();address();load();$('duel').scrollIntoView()};
 $('duelPlay').onclick=()=>{playing=!playing;update()};
 $('duelLoad').onclick=()=>{if(broken)load()};
 $('less').onclick=()=>seek(frame-1);$('more').onclick=()=>seek(frame+1);
 $('duelTime').oninput=e=>seek(+e.target.value);
 $('goOnset').onclick=()=>seek(meta.onset);$('goPeak').onclick=()=>seek(peak());
 signal.onclick=e=>seek(Math.round(119*e.offsetX/signal.clientWidth));
 layers.forEach(b=>b.onclick=()=>{layer=b.dataset.layer;labels();paint()});
 $('sendRound').onclick=async()=>{
   if(!record||!meta)return;
   const url=new URL('https://counterfactuals.world/');
   url.searchParams.set('lang',document.documentElement.lang);
   url.searchParams.set('set',dataset);
   url.searchParams.set('duel',record.file.slice(0,12)+'-'+side);url.hash='duel';
   const field=$('copyFallback');
   field.value=url.href;$('sharePanel').hidden=false;
   try{await navigator.clipboard.writeText(url.href);$('shareResult').textContent=tr('Link copied · Answers hidden','链接已复制 · 答案隐藏')}
   catch{field.select();$('shareResult').textContent=tr('Select and copy','请复制链接')}
 };
 new IntersectionObserver(([e])=>{active=e.isIntersecting;update()}).observe($('duel'));
 new IntersectionObserver(([e],o)=>{if(e.isIntersecting){o.disconnect();if(!loading&&!meta)load()}},{rootMargin:'450px'}).observe($('duel'));
 document.addEventListener('visibilitychange',update);
 new MutationObserver(labels).observe(document.documentElement,{attributeFilter:['lang']});
 $('copyFallback').onclick=e=>e.target.select();
 lock(true);labels();
 // This short replays the very same decoded frames as the game.
 const dialog=$('film'),ctx=$('cut').getContext('2d');
 let reels=[],elapsed=0,origin=0,filmRAF=0,filmRequest,rolling=false;
 const clamp=t=>Math.min(1,Math.max(0,t));
 const ramp=t=>clamp(t)**2*(3-2*clamp(t));
 function wordsAt(s,x,y,size,col='#faf8f3',weight=640){
   ctx.fillStyle=col;ctx.font=weight+' '+size+'px "Helvetica Neue",Arial,"PingFang SC",sans-serif';
   ctx.fillText(s,x,y);
 }
 function ruler(s,x,y,col){
   ctx.fillStyle=col;ctx.font='500 22px Menlo,monospace';ctx.fillText(s,x,y);
 }
 const orange='#ff6232',snow='#f4f1e8',ink='#151519';
 function field(day){
   ctx.fillStyle=day?snow:'#101012';ctx.fillRect(0,0,1600,900);
   if(day){
     ctx.fillStyle='#20203822';
     for(let i=20;i<1600;i+=32)for(let j=20;j<900;j+=32)ctx.fillRect(i,j,1.5,1.5);
   }else{
     for(const [x,y,c]of [[1280,410,'#527ca461'],[190,610,'#cb431733']]){
       const g=ctx.createRadialGradient(x,y,0,x,y,730);g.addColorStop(0,c);g.addColorStop(1,'#0000');
       ctx.fillStyle=g;ctx.fillRect(0,0,1600,900);
     }
   }
 }
 const scratch=document.createElement('canvas');scratch.width=scratch.height=256;
 const sc=scratch.getContext('2d');
 function still(reel,frame,stream,x,y,w,mask='none'){
   const {images,head,pred,target}=reels[reel];
   sc.drawImage(images[frame],256*stream,0,256,256,0,0,256,256);
   if(mask!=='none')drawMask(sc,stream,frame,mask,head,pred,target);
   ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,w,18);ctx.clip();
   ctx.drawImage(scratch,x,y,w,w);ctx.restore();
 }
 function paintFilm(){
   if(!reels.length)return;
   const t=elapsed,day=t>=15.5&&t<22,c=day?ink:snow;
   field(day);
   if(t<22){
     wordsAt('Counterfactuals',76,77,35,c);
     ruler(t<10?'01    /    P U R E S I M     V 3':'02    /    R E A L 2 S I M     V 6',1060,75,c);
   }
   if(t<5){
     const k=ramp((t-1.45)/.76),f=Math.min(119,Math.floor(t*24));
     const w=622-60*k;
     still(0,f,0,851-620*k,146,w);
     if(k>0)still(0,f,1,851,146,w);
     ctx.save();ctx.globalAlpha=1-k;
     wordsAt(tr('One scene.','同一个场景。'),84,390,88);
     wordsAt(tr('Watch closely.','看仔细。'),84,502,90,orange);
     ctx.restore();
     if(k>0){
       ctx.fillStyle='#141418';ctx.fillRect(0,740,1600,160);
       wordsAt('A',242,802,48);wordsAt('B',866,802,48,orange);
       wordsAt(tr('Which one breaks physics?','哪边违反了物理规律？'),390,872,48);
     }
   }else if(t<10){
     const f=Math.min(85,Math.floor(65+(t-5)*12));
     still(0,f,1,846,143,628,t>6.5?'heat':'none');
     wordsAt(tr('The AI chose B.','AI 选了 B。'),80,295,78);
     wordsAt(tr('No alarm.','但它没报警。'),80,403,83,orange);
     const a=reels[0].head.peaks;
     for(let j=0;j<2;j++){
       const y=510+86*j;
       ruler('AB'[j]+'    '+a[j].toFixed(4),82,y,snow);
       ctx.fillStyle='#ffffff22';ctx.fillRect(82,y+16,596,9);
       ctx.fillStyle=j?orange:'#bfc9d1';ctx.fillRect(82,y+16,596*a[j]*ramp((t-5)/1.5),9);
     }
     ctx.fillStyle=snow;ctx.fillRect(380,474,2,171);
     ruler(tr('ALARM  >  0.50','报警阈值  >  0.50'),379,690,snow);
     ruler('S3-4502    /    CF29 + CF28',82,836,'#ccc7c5');
   }else if(t<15.5){
     const f=Math.min(119,Math.floor((t-10)*24)),p=ramp((t-10)/1.5);
     still(1,f,0,807-598*p,143,590);still(1,f,1,807,143,590);
     if(p>.98){
       wordsAt(tr('Normal','正常'),212,793,38);
       wordsAt(tr('Violation','反事实'),810,793,38,orange);
     }
     ruler('Eglwys Llansadwrn   /   Taffronaut1111   /   CC0   /   Adapted',81,864,'#cbcaca');
   }else if(t<22){
     const f=Math.min(93,Math.floor(58+(t-15.5)*12)),r=reels[1].head;
     const layer=t>=19.5?'truth':'heat';
     still(1,f,1,858,137,635,layer);
     wordsAt(layer==='heat'?tr('AI prediction','模型预测'):tr('Target mask','真实标注'),83,280,84,ink);
     wordsAt(tr('Frame ','第 ')+String(f).padStart(3,'0')+tr('',' 帧'),83,392,79,'#df4414');
     ruler('CF29    /    '+r.lines[1][f].toFixed(4),86,504,ink);
     ctx.fillStyle='#79716c';ctx.fillRect(85,652,630,2);
     ctx.lineWidth=5;ctx.strokeStyle='#f35927';ctx.beginPath();
     for(let i=0;i<=f;i++)ctx.lineTo(85+630*i/119,735-166*r.lines[1][i]);
     ctx.stroke();ctx.fillStyle=ink;ctx.fillRect(85+630*f/119,550,3,206);
     ruler('R6-155    /    '+(layer==='heat'?'CF28   ·   5-FRAME COVERAGE':'ANNOTATION   ·   PIXEL DIFFERENCE'),84,831,ink);
   }else{
     const t0=t-22;
     for(let i=0;i<5;i++){
       const a=i===4?.77*ramp((t0-.45)/.9):i===0?-.65*(1-ramp(t0/.55)):0;
       const x=630+85*i,y=96,bx=x+228*Math.sin(a),by=y+228*Math.cos(a);
       ctx.strokeStyle='#eae4da7a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(bx,by);ctx.stroke();
       ctx.save();if(i!==4)ctx.filter='grayscale(1)';ctx.drawImage(cradleMetal,bx-42,by-42,84,84);ctx.restore();
     }
     ctx.textAlign='center';
     wordsAt('Counterfactuals',800,538,109);
     wordsAt(tr('Your turn.','轮到你了。'),800,668,78,orange);
     ruler('C O U N T E R F A C T U A L S . W O R L D',800,818,snow);
     ctx.textAlign='left';
   }
   for(const cut of [5,10,15.5,22]){
     const u=(t-cut+.22)/.52;
     if(u>0&&u<1){
       const x=ramp(u)*2050-230;
       const g=ctx.createLinearGradient(x-205,0,x+7,0);g.addColorStop(0,'#ff5a1700');g.addColorStop(.94,'#ff632bb0');g.addColorStop(1,'#fff7d4');
       ctx.fillStyle=g;ctx.fillRect(x-205,0,212,900);
     }
   }
   $('filmSeek').value=Math.round(t*100);$('filmClock').textContent='0:'+String(Math.floor(t)).padStart(2,'0')+' / 0:26';
 }
 function filmTick(now){
   if(!rolling)return;
   elapsed=Math.max(0,Math.min(26,(now-origin)/1000));paintFilm();
   if(elapsed>=26){roll(false);return}
   filmRAF=requestAnimationFrame(filmTick);
 }
 function roll(on){
   cancelAnimationFrame(filmRAF);rolling=on;
   if(on&&elapsed>=26)elapsed=0;
   origin=performance.now()-1000*elapsed;
   $('filmToggle').querySelector('use').setAttribute('href',on?'#pause':'#play');
   $('filmToggle').ariaLabel=on?tr('Pause film','暂停短片'):tr('Play film','播放短片');
   if(on)filmRAF=requestAnimationFrame(filmTick);
 }
 async function playFilm(){
   if(!dialog.open)dialog.showModal();
   const ctrl=filmRequest=new AbortController();
   const status=$('filmState');
   status.hidden=false;status.disabled=true;status.textContent=tr('Preparing two scenes…','正在载入两个场景…');
   $('filmToggle').disabled=$('filmSeek').disabled=true;
   $('filmSeek').ariaLabel=tr('Film timeline','短片时间轴');$('filmClose').ariaLabel=tr('Close film','关闭短片');
   const cache=[];
   const timer=setTimeout(()=>ctrl.abort(),45000);
   try{
     for(const [key,id]of [['sim','S3-4502'],['real','R6-155']]){
       const catalog=await (await get('./research/'+decks[key].path,ctrl.signal)).json();
       const images=[],clip={images};cache.push(clip);
       Object.assign(clip,await decodePair(catalog.find(r=>r.id===id),ctrl.signal,images));
     }
     if(ctrl.signal.aborted)throw Error('Stopped');
     reels=cache;elapsed=0;status.hidden=true;
     $('filmToggle').disabled=$('filmSeek').disabled=false;
     paintFilm();roll(true);
   }catch{
     cache.forEach(r=>r.images.forEach(image=>image.close()));
     if(dialog.open&&ctrl===filmRequest){status.disabled=false;status.textContent=tr('Retry','重新播放')}
   }finally{clearTimeout(timer)}
 }
 $('filmState').onclick=$('openFilm').onclick=playFilm;
 $('filmClose').onclick=$('filmGo').onclick=()=>dialog.close();
 $('filmSeek').oninput=e=>{roll(false);elapsed=+e.target.value/100;paintFilm()};
 $('filmToggle').onclick=()=>roll(!rolling);
 dialog.onclose=()=>{
   filmRequest?.abort();roll(false);reels.forEach(r=>r.images.forEach(image=>image.close()));reels=[];
   if(location.hash==='#film')history.replaceState(null,'',location.pathname+location.search);
 };
 dialog.addEventListener('keydown',e=>{e.stopPropagation();if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();roll(!rolling)}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&rolling)roll(false)});
 if(location.hash==='#film')playFilm();

})();

// Point mass with normal restitution and Coulomb friction, in SI units.
// Solve impact time inside each step to keep the ball above a solid floor.
function flight(g,e,mu,solid){
 let x=0,y=3.65,v=2.12,u=0,rest=false;
 const trail=[];
 for(let i=0;i<=500;i++){
   trail.push([x,y]);
   let t=.01;
   if(solid&&!rest&&y+u*t-g*t*t/2<=0){
     const hit=Math.max(0,Math.min(t,(u+Math.sqrt(u*u+2*g*y))/g));
     x+=v*hit;y=0;u-=g*hit;t-=hit;
     v=Math.max(0,v-mu*(1+e)*Math.abs(u));u=-u*e;
     if(u<=g*.01){u=0;rest=true}
   }
   if(rest){
     const end=Math.max(0,v-mu*g*t);
     x+=mu?(v*v-end*end)/(2*mu*g):v*t;v=end;
   }else{x+=v*t;y+=u*t-g*t*t/2;u-=g*t}
 }
 return trail;
}
(()=>{
 const cv=$('trackBall'),ctx=cv.getContext('2d'),sliders=[$('gravity'),$('bounce'),$('resist')];
 let trail=[],pos=0,raf,last=0,visible=false,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches;
 const x=a=>46+a*59,y=a=>260-a*59;
 function draw(){
   const f=Math.min(500,Math.floor(pos)),[px,py]=trail[f];
   ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,720,310);
   ctx.lineWidth=1;ctx.strokeStyle='#fff2';ctx.fillStyle='#c1bdba';ctx.font='12px monospace';
   for(let k=0;k<5;k++){
     ctx.fillText(k+'m',9,y(k)+4);ctx.beginPath();ctx.moveTo(40,y(k));ctx.lineTo(700,y(k));ctx.stroke();
   }
   for(let k=0;k<=11;k++){
     ctx.beginPath();ctx.moveTo(x(k),16);ctx.lineTo(x(k),282);ctx.stroke();
   }
   if($('floorOn').checked){
     ctx.fillStyle='#707073';ctx.fillRect(36,280,666,8);
     ctx.fillStyle='#c8c9ce';ctx.fillRect(36,280,666,2);
   }
   ctx.lineWidth=1.8;ctx.setLineDash([4,5]);ctx.strokeStyle='#ff9766';
   ctx.beginPath();for(const [a,b] of trail){if(y(b)>344)break;ctx.lineTo(x(a),y(b))}ctx.stroke();ctx.setLineDash([]);
   ctx.fillStyle='#ffc09b';
   for(let i=0;i<=f;i+=20){ctx.beginPath();ctx.arc(x(trail[i][0]),y(trail[i][1]),2.5,0,Math.PI*2);ctx.fill()}
   ctx.drawImage(cradleMetal,x(px)-20,y(py)-20,40,40);
   if(y(py)>330){ctx.font='18px monospace';ctx.fillText('↓ '+py.toFixed(1)+' m',540,298)}
   $('simTime').value=f;$('simOut').textContent=(f/100).toFixed(2)+' s';
 }
 function tick(now){
   if(last)pos=(pos+Math.min(80,now-last)/10)%(trail.length);
   last=now;draw();raf=requestAnimationFrame(tick);
 }
 function sync(){
   cancelAnimationFrame(raf);last=0;
   if(visible&&playing&&!document.hidden)raf=requestAnimationFrame(tick);
   $('simPlay').querySelector('use').setAttribute('href',playing?'#pause':'#play');
   $('simPlay').ariaLabel=playing?tr('Pause bounce','暂停弹跳'):tr('Play bounce','播放弹跳');
   sliders.forEach((el,i)=>el.setAttribute('aria-label',tr(['Gravity','Restitution','Sliding friction'][i],['重力加速度','碰撞恢复系数','滑动摩擦系数'][i])));
   $('simTime').ariaLabel=tr('Simulation time','模拟时间');
   $('simRestart').ariaLabel=tr('Replay bounce','从头弹跳');
   draw();
 }
 function apply(){
   const solid=$('floorOn').checked;
   sliders.forEach((el,i)=>{
     el.disabled=i>0&&!solid;
     el.parentNode.querySelector('output').textContent=(+el.value).toFixed(i?2:1)+(i?'':' m/s²');
   });
   trail=flight(...sliders.map(b=>+b.value),solid);sync();
 }
 sliders.forEach(el=>el.oninput=apply);
 $('floorOn').onchange=()=>{pos=0;apply()};
 $('resetParams').onclick=()=>{sliders.forEach(el=>el.value=el.defaultValue);$('floorOn').checked=true;pos=0;apply()};
 $('simTime').oninput=e=>{playing=false;pos=+e.target.value;sync()};
 $('simPlay').onclick=()=>{playing=!playing;sync()};
 $('simRestart').onclick=()=>{pos=0;playing=true;sync()};
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(cv);
 new MutationObserver(sync).observe(document.documentElement,{attributeFilter:['lang']});
 document.addEventListener('visibilitychange',sync);
 apply();
})();
