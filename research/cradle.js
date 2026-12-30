/* Interactive illustration: equal masses, massless strings, instantaneous
   transfer at contact. The alternate rule fires the far ball before impact.
   A small procedural reflection map keeps the drawing independent of WebGL. */
const cradleMetal=(()=>{
 const canvas=document.getElementById('cradle'), ctx=canvas.getContext('2d');
 const TAU=Math.PI*2, R=46,L=235, CY=307,CX=380;
 const ease=x=>Math.max(0,Math.min(1,x));
 const band=(x,w)=>1/(1+x*x/(w*w));
 const smooth=x=>(x=ease(x),x*x*(3-2*x));
 const strip=(x,a,b,s)=>smooth((x-a)/s)*smooth((b-x)/s);
 function sphere(red,neighbor){
   const d=224,b=document.createElement('canvas');b.width=b.height=d;
   const c=b.getContext('2d'), image=c.createImageData(d,d);
   for(let j=0;j<d;j++)for(let i=0;i<d;i++){
     const x=(2*i+1)/d-1,y=1-(j*2+1)/d,rr=1-x*x-y*y;
     if(rr<=0)continue;
     const z=Math.sqrt(rr),u=2*x*z,v=2*y*z,w=2*z*z-1;
     const h=v+.08*u+.12*w, rim=Math.pow(1-z,3);
     let a=11+14*band(h,.18)+5*w+72*rim;
     a+=strip(h,.13,1.4,.48)*(60+41*(-u)+35*v);
     // studio windows and narrow light strips reflected in the polished surface
     const box=(x,y,l,r,b,t,s)=>strip(x,l,r,s)*strip(y,b,t,s);
     const ceiling=box(u+.28*v,h,-.88,.64,.40,.96,.14)*smooth(w*4);
     const edge1=box(w-.18*v,h,-.49,.02,-.55,.84,.08)*smooth(-u*5);
     const edge2=box(w-.21*v,v,-.65,-.34,-.18,.97,.08)*smooth(u*5);
     const spec=ceiling*(155-64*u)+edge1*184+edge2*188;
     a+=spec+band(h-.045,.019)*25;
     a+=Math.max(0,-h)*(68+30*u)*smooth(-h*4)+band(h+.64,.3)*36;
     a*=1-.75*strip(-h,.19,.99,.4)*smooth(.2-w*2.5);
     let hot=0;
     if(!red){
       for(let dir of [-1,1]){
         // Rays that strike the neighboring bob replace the environment.
         const proj=(2*dir-x)*u-y*v-z*w, delta=proj*proj-(4-4*dir*x);
         if(proj>0&&delta>0){
           const t=proj-Math.sqrt(delta), ny=y+t*v,nz=z+t*w;
           const k=14+100*band(ny-.64,.15)+30*band(ny+.76,.26)+72*band(nz-.38,.07)+9*ny;
           if(dir===1&&neighbor)hot=160+ny*42;
           a=k*.84;
         }
       }
     }
     const grain=((i*197+j*379+i*j*12347)%73/73-.5)*3;
     const offset=4*(j*d+i);
     const light=red? (Math.max(0,spec-70)*.97+rim*96+band(h-.68,.24)*18):0;
     const base=red?(101+118*z+45*y-20*x+grain-64*band(y+.85,.19)):a+grain;
     const color=red?[base+light,base*.235+light,base*.065+light]:
       [base*.963+hot,base*1.008+hot*.22,base*1.065+hot*.045];
     for(let k=0;k<3;k++)image.data[offset+k]=color[k];
     image.data[offset+3]=255*ease(rr*d/3);
   }
   c.putImageData(image,0,0);
   c.globalCompositeOperation='source-atop';
   const glint=c.createRadialGradient(69,51,0,69,51,68);
   glint.addColorStop(0,'#ffffffe5');glint.addColorStop(.25,'#ffffff51');glint.addColorStop(1,'#ffffff00');
   c.fillStyle=glint;c.fillRect(0,0,d,d);return b;
 }
 const steel=sphere(false,false),warm=sphere(false,true),copper=sphere(true,false);
 const axes=Array.from({length:5},(_,i)=>CX+(i-2)*R*2);
 let displayAmp,phase=.26,amp=.67,drag=null,side=1,wrong=false,prev=0,seen=true;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let paused=reduce.matches;
 function point(i,t){return [axes[i]+L*Math.sin(t),CY-L+L*Math.cos(t)]}
 function stroke(color,width,x,y,X,Y){
   ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke();
 }
 function shadow(x,y){
   ctx.save();ctx.translate(x,378);ctx.scale(1+(.001*(CY-y)),.12);ctx.globalAlpha=Math.max(0,1-(CY-y)/180);
   const g=ctx.createRadialGradient(0,0,0,0,0,92);
   g.addColorStop(0,'#000d');g.addColorStop(1,'#0000');ctx.fillStyle=g;
   ctx.fillRect(-92,-92,184,184);ctx.restore();
 }
 function render(){
   const d=canvas.width/760;
   ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,760,470);
   const initial=side*amp*Math.cos(phase);
   let angles=[Math.min(0,initial),0,0,0,Math.max(0,initial)];
   if(wrong&&!drag){
     const shift=.86, shifted=side*amp*Math.cos(phase+shift);
     if(side===1)angles[0]=Math.min(0,shifted);
     else angles[4]=Math.max(0,shifted);
   }
   if(displayAmp!==amp){
     displayAmp=amp;document.getElementById('angleRead').textContent='θ MAX  '+(amp*180/Math.PI).toFixed(1)+'°';
   }
   const positions=angles.map((t,i)=>point(i,t));
   // Dotted resting positions, indexed angle marks and swing traces.
   for(const i of [0,4]){
     const sign=i===0?-1:1, a=angles[i];
     for(let n=0;n<=48;n++){
       let theta=n/60*sign;
       const [x,y]=point(i,theta);
       const k=n%12===0?8:2;
       const color=Math.abs(a)>Math.abs(theta)&&i===4?'#ff754bbb':'#d0d7e258';
       stroke(color,n%12===0?1.2:.85,x,y,x+k*Math.sin(theta),y+k*Math.cos(theta));
     }
     if(Math.abs(a)>.09){
       ctx.strokeStyle='#ffffff45';ctx.lineWidth=.9;ctx.setLineDash([3,5]);
       ctx.beginPath();ctx.arc(axes[i],CY,R-.4,0,TAU);ctx.stroke();ctx.setLineDash([]);
     }
   }
   positions.forEach(([x,y],i)=>{
     shadow(x,y);
     const t=angles[i],red=i===4;
     for(let s of [-1,1]){
       const x0=axes[i]+s*18-4*Math.sin(t),y0=CY-L-24;
       const x1=x-Math.sin(t)*(R+2),y1=y-Math.cos(t)*(R+2);
       const g=ctx.createLinearGradient(x0,y0,x1,y1);
       g.addColorStop(0,'#9a92940a');g.addColorStop(.4,s>0?'#f9f7edc4':'#d1d7eb94');g.addColorStop(1,red?'#fdb08e':'#fffcf5');
       stroke(g,s>0?1.35:.86,x0,y0,x1,y1+2);
     }
   });
   positions.forEach(([x,y],i)=>{
     const ang=angles[i],red=i===4;
     ctx.save();ctx.translate(x,y);ctx.rotate(-ang);
     const metal=ctx.createLinearGradient(-7,0,7,0);
     ['#555c65','#e7eaf4','#787d85','#181e24','#c4c3bf'].forEach((col,i)=>metal.addColorStop(i/4,col));
     ctx.fillStyle=metal;ctx.fillRect(-4,-R-7,8,9);ctx.fillRect(-7,-R-3,14,6);
     ctx.restore();
     ctx.drawImage(red?copper:i===3&&angles[4]<.09?warm:steel,x-R-.3,y-R-.3,2*R+.6,2*R+.6);
   });
   const [x,y]=positions[4];
   ctx.strokeStyle='#ff805799';ctx.lineWidth=1;
   ctx.beginPath();ctx.moveTo(x-28,y-42);ctx.lineTo(x-47,y-71);ctx.lineTo(x-83,y-71);ctx.stroke();
   ctx.fillStyle='#ff8b63';ctx.font='12px ui-monospace, monospace';
   ctx.fillText((angles[4]*180/Math.PI).toFixed(1)+'°',x-83,y-78);
 }
 function animate(now){
   if(!paused&&!drag&&seen&&!document.hidden){
     phase=(phase+Math.min((now-prev)/1000,.04)*1.72)%TAU;
     render();
   }
   prev=now;requestAnimationFrame(animate);
 }
 function resize(){
   canvas.width=Math.round(canvas.clientWidth*Math.min(2.5,devicePixelRatio||1));
   canvas.height=Math.round(canvas.width*470/760);render();
 }
 function pause(p){
   paused=p;document.querySelector('#freeze use').setAttribute('href',p?'#play':'#pause');
   document.getElementById('freeze').setAttribute('aria-pressed',String(p));
 }
 document.getElementById('freeze').onclick=()=>pause(!paused);
 document.querySelectorAll('[data-law]').forEach(el=>el.onclick=()=>{
    wrong=el.dataset.law==='break';
    document.querySelectorAll('[data-law]').forEach(t=>t.setAttribute('aria-pressed',String(t===el)));
    side=1;phase=0;amp=.67;pause(false);render();
    document.dispatchEvent(new Event('cradlechange'));
 });
 function pull(e){
   const rect=canvas.getBoundingClientRect(),x=(e.clientX-rect.left)*760/rect.width;
   if(drag===null)side=x>CX?1:-1;
   const dist=side*(x-axes[side===1?4:0]);
   amp=Math.asin(Math.max(.045,Math.min(.69,dist/L)));
   phase=0;render();
 }
 canvas.addEventListener('pointerdown',e=>{
   if(e.button!==0||drag!==null)return;
   canvas.setPointerCapture(e.pointerId);pull(e);drag=e.pointerId;canvas.classList.add('dragging');
 });
 canvas.addEventListener('pointermove',e=>{if(drag===e.pointerId)pull(e)});
 function release(e){if(drag!==e.pointerId)return;drag=null;pause(false);canvas.classList.remove('dragging')}
 canvas.addEventListener('lostpointercapture',release);
 canvas.addEventListener('pointerup',release);
 canvas.addEventListener('keydown',e=>{
   if(!['ArrowLeft','ArrowRight','Enter',' '].includes(e.key))return;
   e.stopPropagation();e.preventDefault();
   if(e.key.startsWith('Arrow')){side=e.key==='ArrowLeft'?-1:1;amp=.67;phase=0;pause(false)}
   else pause(!paused);
   render();
 });
 new ResizeObserver(resize).observe(canvas);
 new IntersectionObserver(([e])=>seen=e.isIntersecting).observe(canvas);
 resize();pause(paused);requestAnimationFrame(animate);
 return copper;
})();
