'use strict';
(()=>{
  $('switchLang').onclick=()=>$('lang').click();
  const sections=Array.from($('sections').children,a=>[a,$(a.hash.slice(1))]);
  let current,scheduled=false;
  function highlight(){
    scheduled=false;
    const threshold=Math.min(innerHeight*.32,260);
    const [chosen]=sections.filter(([,el])=>el.getBoundingClientRect().top<=threshold).pop()||sections[0];
    if(current===chosen)return;
    if(current)current.removeAttribute('aria-current');
    current=chosen;current.setAttribute('aria-current','location');
  }
  function schedule(){
    if(!scheduled){scheduled=true;requestAnimationFrame(highlight)}
  }
  addEventListener('scroll',schedule,{passive:true});
  new ResizeObserver(schedule).observe(document.body);
  highlight();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const contexts=['solid','gap'].map(id=>$(id).getContext('2d'));
  const radius=30, impact=48, plate=180, top=43, last=96;
  const metal=cradleMetal;
  let stop=true, playing=!reduced.matches, frame=playing?0:72, visible=false, start=0, raf=0;
  const height=f=>top+(plate-radius-top)*(Math.min(stop?impact:last,f)/impact)**2;

  // A sectional view keeps the path visible even while the ball crosses a solid.
  function paint(ctx,gap,f){
    const y=height(f);
    ctx.setTransform(2,0,0,2,0,0);
    ctx.clearRect(0,0,560,336);
    ctx.lineWidth=1;
    ctx.strokeStyle='#e4edff13';
    ctx.beginPath();
    for(let x=0;x<=560;x+=28){ctx.moveTo(x,0);ctx.lineTo(x,336)}
    for(let p=12;p<336;p+=28){ctx.moveTo(0,p);ctx.lineTo(560,p)}
    ctx.stroke();
    ctx.fillStyle='#f4efe9a0';
    for(let i=-7;i<=7;i++){
      ctx.fillRect(24,plate+i*20,i%3===0?13:6,1);
      ctx.fillRect(536,plate+i*20,i%3===0?-13:-6,1);
    }
    ctx.setLineDash([5,5]);ctx.strokeStyle='#ecd7c760';
    ctx.beginPath();ctx.moveTo(24,plate);ctx.lineTo(536,plate);
    ctx.moveTo(280,15);ctx.lineTo(280,322);ctx.stroke();ctx.setLineDash([]);
    const g=ctx.createLinearGradient(0,plate,0,plate+29);
    ['#fefcfa','#979996','#515456','#323435','#767878','#3c3c3f'].forEach((c,i)=>g.addColorStop([0,.07,.15,.71,.94,1][i],c));
    function slab(x,w){
      ctx.save();
      ctx.shadowBlur=30;ctx.shadowColor='#0008';ctx.shadowOffsetY=13;
      ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(x,plate,w,29,3);ctx.fill();ctx.restore();
      ctx.fillStyle='#fff2';
      for(let i=0;i<w-25;i+=8){
        ctx.beginPath();ctx.moveTo(x+i+4,plate+24);ctx.lineTo(x+i+21,plate+6);
        ctx.strokeStyle='#f3f3ff22';ctx.stroke();
      }
      for(const X of [x+14,x+w-14]){
        ctx.fillStyle='#212225';ctx.beginPath();ctx.arc(X,plate+14.5,4,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='#959697';ctx.fillRect(X-2,plate+14,4,1.2);
      }
    }
    if(gap){slab(69,142);slab(349,142)}
    else {
      slab(69,422);
      ctx.save();ctx.translate(280,plate+1);ctx.scale(1,.105);
      ctx.globalAlpha=Math.max(0,1-Math.abs(y-plate+radius)/120);
      const shadow=ctx.createRadialGradient(0,0,0,0,0,54);
      shadow.addColorStop(0,'#000');shadow.addColorStop(1,'#0000');
      ctx.fillStyle=shadow;ctx.fillRect(-54,-54,108,108);ctx.restore();
    }
    for(let i=0;i<Math.min(f,66);i+=6){
      ctx.fillStyle='#ffa37a';ctx.beginPath();ctx.arc(280,height(i),2.4,0,Math.PI*2);ctx.fill();
    }
    if(f>=impact && !gap){
      ctx.strokeStyle=gap===stop?'#ff7541':'#88dfc3';
      ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(225,plate);ctx.lineTo(335,plate);ctx.stroke();
      ctx.save();ctx.translate(280,plate);ctx.scale(1,.28);
      ctx.globalAlpha=Math.max(0,1-(f-impact)/24);
      ctx.beginPath();ctx.arc(0,0,(f-impact)*3+4,0,Math.PI*2);ctx.stroke();ctx.restore();
    }
    ctx.drawImage(metal,280-radius,y-radius,radius*2,radius*2);
    if(y>336+radius){
      ctx.strokeStyle='#ff9366';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(273,307);ctx.lineTo(280,314);ctx.lineTo(287,307);ctx.stroke();
    }
  }
  function render(){
    const f=Math.round(frame);
    contexts.forEach((ctx,i)=>paint(ctx,!!i,frame));
    $('benchTime').value=f;
    $('benchFrame').textContent=String(f).padStart(2,'0')+' / 96';
  }
  function tick(now){
    if(!start)start=now;
    frame=(frame+Math.min(60,now-start)*.024)%(last+1);start=now;
    render();raf=requestAnimationFrame(tick);
  }
  function run(){
    cancelAnimationFrame(raf);start=0;
    if(visible&&playing&&!document.hidden)raf=requestAnimationFrame(tick);
    $('benchPlay').querySelector('use').setAttribute('href',playing?'#pause':'#play');
    $('benchPlay').ariaLabel=playing?tr('Pause','暂停'):tr('Play','播放');
    render();
  }
  function verdict(){
    const reasons=stop?[tr('The plate supports the ball.','托板支撑住了小球。'),tr('The ball stops in midair.','没有支撑，小球却悬停了。')]:
      [tr('The ball crosses a solid plate.','小球穿过了完整的托板。'),tr('The gap is wider than the ball.','空隙够宽，小球可以通过。')];
    ['judgeA','judgeB'].forEach((id,i)=>{
      const ok=stop===(i===0);
      $(id).classList.toggle('valid',ok);
      $(id).innerHTML='<b>'+(ok?tr('Possible','合理'):tr('Impossible','异常'))+'</b><span>'+reasons[i]+'</span>';
    });
    $('benchTime').ariaLabel=tr('Experiment frame','实验帧');
    $('benchReset').ariaLabel=tr('Replay','重新播放');
    run();
  }
  function pressed(parent,b){$(parent).querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',el===b))}
  $('outcome').querySelectorAll('button').forEach(b=>b.onclick=()=>{
    stop=b.dataset.motion==='stop';pressed('outcome',b);
    if(playing) frame=26;
    verdict();
  });
  $('benchPlay').onclick=()=>{playing=!playing;run()};
  $('benchReset').onclick=()=>{frame=0;playing=true;run()};
  $('benchTime').oninput=e=>{frame=+e.target.value;playing=false;run()};
  $('benchContact').onclick=()=>{frame=impact;playing=false;run()};
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;run()}).observe($('solid'));
  document.addEventListener('visibilitychange',run);

  let source='all',slack=0,stage=3;
  const rows=Array.from($('checks').children);
  rows.forEach((row,i)=>{
    row.insertAdjacentHTML('beforeend','<strong></strong><i></i>');
    row.onclick=()=>{stage=i;review()};
  });
  const dots=document.querySelector('.tallyDots');
  function review(){
    const a=auditPanel[source], counts=[a.tp,a.joint,a.clean,a.clean_by_tolerance[slack]],n=counts[stage];
    $('earlyRule').textContent=slack?tr('+ At most '+slack+' frames early','＋ 最多提前 '+slack+' 帧'):tr('+ No early alarm','＋ 异常前不抢报');
    rows.forEach((row,i)=>{
      row.setAttribute('aria-pressed',stage===i);
      row.querySelector('strong').textContent=counts[i]+' / '+a.n;
      row.querySelector('i').style.width=(100*counts[i]/a.n)+'%';
    });
    $('auditCount').innerHTML='<strong>'+n+'</strong> / '+a.n;
    if(dots.childElementCount!==a.n)dots.replaceChildren(...Array.from({length:a.n},()=>document.createElement('i')));
    Array.from(dots.children).forEach((dot,i)=>dot.classList.toggle('pass',i<n));
    $('auditInfo').textContent=[
      tr('The detector sounds an alarm on the anomalous clip.','模型在异常片上报了警。'),
      tr('The peak response also lands in the annotated region.','模型最强的响应点也落在标注区域内。'),
      tr('The matching normal clip also passes without a false alarm.','再要求同一场景的正常片没有误报。'),
      !slack?tr('The detector must also stay quiet until the annotated onset.','再要求异常片在标注起点之前没有报警。'):tr('An alarm more than '+slack+' frames before onset disqualifies the pair.','再排除比标注起点提前超过 '+slack+' 帧报警的样本。')
    ][stage];
    $('normalFP').textContent=tr(a.groups+' groups · False alarms on '+a.fp+' of '+a.n+' normal clips',a.groups+' 个来源组 · '+a.n+' 条正常片中有 '+a.fp+' 条误报');
  }
  for(const id of ['cohort','slack'])$(id).querySelectorAll('button').forEach(b=>b.onclick=()=>{
    if(id==='cohort')source=b.dataset.set;
    else {slack=+b.dataset.slack;stage=3}
    pressed(id,b);review();
  });
  new MutationObserver(()=>{verdict();review()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  verdict();review();
})();
