'use strict';
const $ = id => document.getElementById(id);
const words = {
 wipeTitle:['Where does the footage change?','画面从哪里开始改变？'],wipeText:['Slide across a frame to compare the captured scene with its simulation. Switch the right side to the intervention or its target mask, then scrub through time.','左右拖动分界线，对照实拍与仿真。把右侧切换到反事实或目标掩码，沿时间轴观察变化。'],
 browse:['Browse all','浏览全部'],library:['11,000 public previews','11,000 组公开样片'],all:['All collections','所有系列'],
 libnote:['Earlier SIM and Real2Sim v5 demonstrations. Search by number or original title. Many titles are in Chinese.','原始 SIM 展示版与 Real2Sim v5。可按样本编号、物品或现象搜索。'],
 title:['Counterfactual <em>Physics</em>','反事实<em>物理</em>'],
 lead:['Two videos start the same way. Can a model tell when physics breaks, and where?','两段视频从同一时刻出发。模型能找出物理错误发生的时间和位置吗？'],
 explore:['Explore','探索'],data:['Datasets','数据集'],method:['Method','方法'],results:['Results','实验结果'],archive:['Original gallery','初版画廊'],
 scenes:['Featured scenes','精选场景'],pair:['Compare','对比'],mask:['Mask','掩码'],real:['Source','实拍'],source:['Source footage','实拍原片'],truth:['True','正常'],cf:['Counterfactual','反事实'],target:['Target mask','目标掩码'],jump:['Jump to onset','跳至分叉点'],
 dtag:['01  /  Datasets','01  /  数据集'],dtitle:['What changes when a single rule breaks?','改变一条物理规则，会发生什么？'],
 dbody:['Start with a scene and run it twice. In one version the object follows its usual motion. In the other, the generator changes a physical constraint. Each pair includes a normal video, a counterfactual video and numeric masks over five seconds at 24 frames per second.','对同一个场景运行两次模拟。一次让物体正常运动，另一次在特定时刻改变一项物理约束。每组包含正常与反事实两段视频和逐帧数值掩码，时长 5 秒，帧率 24 FPS。'],
 simtitle:['10,000 simulated pairs','10,000 组仿真视频'],
 simbody:['Procedural scenes let us change when a constraint fails inside the generator. In the first release, 9,903 pairs started showing an error at frame 32. Version 3 spreads the first affected frame across 56 positions. The split reserves 7,800 pairs for training, 900 for validation and 1,300 for two evaluations.','我们在生成器内改变物理约束失效的时间。第一版有 9,903 组的首个异常标记集中在第 32 帧。第三版将起点分散到 56 个位置。7,800 组用于训练，900 组用于验证，另有 1,200 组测试和 100 组外部评估。'],
 realtitle:['1,000 footage-based pairs','1,000 组实拍衍生视频'],
 realbody:['We use motion and appearance from recorded footage to guide a simulation or a local edit. Both branches come from the same source. Version 6 keeps 455 source groups separate across 800 training, 100 validation and 100 test pairs. Its technical checks are complete. Human review is still open.','根据实拍的运动和外观构建仿真或进行局部编辑，正常与反事实分支共享同一来源。第六版把 455 个来源组分成 800 组训练、100 组验证、100 组测试，来源组不跨集合。已完成技术检查，人工复核尚未结束。'],
 simlink:['Browse the original SIM gallery','浏览早期 SIM 画廊'],reallink:['Browse Real2Sim v5 previews','浏览 Real2Sim v5 样片'],
 ctitle:['When does the first error appear?','错误最早在哪一帧出现？'],
 cbody:['Each bar counts first nonempty masks in a ten-frame interval. Heights are scaled to each collection’s largest bin. Motion limits which moments are plausible. In both Real2Sim versions, 996 of 1,000 pairs still have a nonempty mask at the last frame. A model could exploit that timing cue.','每根柱子统计首个非空掩码落在对应 10 帧区间的组数，纵轴以各版本的最大值为准。合理的触发时刻受运动过程限制。Real2Sim 两个版本都还有 996 组在最后一帧存在异常标记，模型仍可能利用这一时间线索。'],
 mtag:['02  /  Method','02  /  方法'],mtitle:['From paired training to a single video','用成对视频训练，用单条视频判断'],
 mbody:['The two videos above help a person compare outcomes. At inference, the critic sees one RGB video at a time. We ask three questions about that video.','上方的成对视频方便人眼比较。推理时，模型每次只看一条 RGB 视频，需要回答三个问题。'],
 q:['What does the mask mean?','白色的掩码代表什么？'],answer:['A white pixel marks a training target. In SIM it represents a region affected by the intervention. In Real2Sim it can also include changes in shadows or background. A mask can trace an object accurately even if the model has chosen the wrong object.','白色像素表示训练标注。SIM 标注受干预影响的区域。Real2Sim 的像素差异也可能包括阴影和背景。模型即使选错物体，仍可能画出精确的轮廓。'],
 rtag:['03  /  Results     ·     SIM-10K v1','03  /  实验结果     ·     SIM-10K v1'],rtitle:['Sharper boundaries, more false alarms','轮廓更清晰，误涂也更多'],
 rbody:['We compared the Encoder mask with its learned repair on 501 validation pairs, sampling 15 times per video. The repair improved mask overlap in 472 pairs. It also marked more pixels in normal videos.','我们在 501 对验证视频上比较 Encoder 粗掩码和学习式轮廓修正，每条视频均匀抽取 15 个时点。472 对样本的掩码重叠度提高，正常视频上的误涂面积也随之增加。'],
 limit:['These are exploratory validation results on the original simulation data. Generalization of the repair network to independent scenes, new event times and footage-based simulations remains untested.','这些是原始仿真数据上的探索性验证结果。轮廓网络能否泛化到独立场景、随机异常起点和实拍衍生视频，仍有待验证。'],
 pairtitle:['What does a 94.41% paired score tell us?','94.41% 的配对命中率说明什么？'],
 pairbody:['A separate timing model gave the counterfactual clip a higher score in 473 of 501 validation pairs. With a fixed threshold, it flagged just 157 of the 501 violations and 14 of the 501 normal clips. Shifting cached features 16 frames earlier or later dropped paired ranking to 67.07% and 55.29%. This sensitivity motivated the new onset distributions.','另一项时序模型在 501 对中有 473 对给异常视频打了更高的分。按固定阈值单独判断，它只检出了 157 条异常视频，并误报了 14 条正常视频。缓存特征提前或推后 16 帧后，配对命中率降至 67.07% 和 55.29%。这促使我们在生成器里重新设置出错时间。'],
 testtitle:['How well did the frozen scorer transfer?','固定评分器在其他场景上表现如何？'],
 testbody:['The video scorer selected before testing reached 74.34% AUROC on 1,200 SIM test pairs and 63.30% on 100 separate simulation pairs. Its conservative threshold caught 51 of 1,200 violations with nine false alarms. This experiment evaluated video scoring separately from contour repair.','测试前选定的视频评分器在 1,200 对 SIM 测试集上的 AUROC 为 74.34%，在 100 对独立仿真上为 63.30%。保守阈值下检出 51 条异常，误报 9 条正常视频。此实验单独评估视频评分，未测试轮廓修正。'],
 nexttitle:['Which experiments come next?','下一步如何验证？'],
 nextbody:['Train on the randomized SIM scenes and compare short windows with the full five-second sequence. Then freeze the model and its thresholds before testing on new source groups. Report the fraction of errors found, false alarms, onset error and mask overlap together.','下一步计划使用随机起点版 SIM 训练，对比短窗口与完整五秒的时序判断，再固定权重和阈值，在未见来源组上同时测量检出率、误报率、时间定位误差与掩码重叠度。'],
 about:['Project notes','项目信息'],research:['Counterfactual Physics','反事实物理'],owner:['Hippocampal research project. Experiment design, training and evaluation led by Sara Ji. The interactive examples use earlier public previews. Individual source credits accompany each footage-based scene.','Hippocampal 研究项目。Sara Ji 主导实验设计、训练编排和评估。交互示例使用早期公开样片，实拍衍生样例均附原始素材署名。'],
 taxonomy:['Physics violation taxonomy','物理违规分类'],return:['Return to the viewer','回到播放器'],foot:['Research preview · December 2026','研究预览 · 2026 年 12 月']
};
Object.assign(words,{
 title:['Counterfactual <em>Physics</em>','反事实<em>物理</em>'],
 lead:['Can a video model tell when the laws of physics break, and point to where it happened?','当视频里的物理规律失效，模型能判断出错的时刻，并指出画面中的位置吗？'],
 start:['Take the challenge','开始盲测'],index:['Browse 11,000 pairs','浏览 11,000 组样片'],
 explore:['Challenge','盲测'],normal:['Newton’s cradle','正常牛顿摆'],impossible:['Break physics','打破物理规律'],
 pull:['Drag an outer ball and release','拖动任意一端的小球，松手释放'],
 violation:['The opposite ball moves before contact.','还没撞到，另一端的小球就已经动了。'],
 gallery:['Scenes in motion','样片展廊'],random:['Shuffle scene','随机一组'],
 challenge:['01  /  Blind comparison','01  /  对照盲测'],which:['Which video breaks physics?','哪一段违反了物理规律？'],
 question:['Your prediction','你的判断'],chooseA:['Choose A','选择 A'],chooseB:['Choose B','选择 B'],another:['Next challenge','下一组'],
 browse:['Search all 11,000 pairs','搜索全部 11,000 组'],
 dtag:['02  /  Datasets','02  /  数据集'],mtag:['03  /  Method','03  /  模型方法'],
 rtag:['04  /  Results     ·     SIM-10K v1','04  /  实验结果     ·     SIM-10K v1'],
 slabel:['Timing stress test','时间偏移测试'],shift:['What if the event happens later?','如果错误晚一点发生呢？'],
 shiftText:['Shift the cached features of the same 501 pairs by 16 frames. Each orange dot counts one pair where the model scored the anomalous video higher.','将同一批 501 对验证视频的缓存特征沿时间轴移动 16 帧。一个橙点代表一对排序正确的样本，即异常视频得分更高。']
});
Object.assign(words,{
 labNav:['Lab','实验台'],start:['Try the experiment','动手实验'],
 lead:['The same motion can be possible in one scene and impossible in another. Can a model tell the difference?','同一条运动轨迹，换个环境就可能违反物理规律。模型能看出区别吗？'],
 labTag:['00  /  Interactive experiment　·　Support','00  /  互动实验　·　支撑'],
 labTitle:['Same motion. Different verdict.','轨迹没变，为什么答案变了？'],
 labLead:['Two identical balls fall from rest. Switch their shared path and watch what happens at the plate.','两颗相同的小球从静止释放。一起改变它们的轨迹，看看哪一边违反了物理规律。'],
 stop:['Come to rest','停在板面'],fall:['Keep falling','继续下落'],solid:['Solid plate','完整托板'],openGap:['Wide gap','中央留空'],
 atContact:['At plate height','跳至板面'],labNote:['Illustration only. Gravity acts downward. The ball does not bounce and nothing else supports it.','交互示意图。假定小球受重力作用，碰撞后不反弹，也没有其他支撑。'],
 nextBlind:['Try a blind pair','挑战视频盲测'],
 howStudy:['7,000 events · How do we test all four combinations?','7,000 个事件 · 如何用这四种组合测试模型？'],
 protocol:['Each event has two conditions and two outcomes. A model sees one video at a time. It should flag both violations after they begin and stay quiet for both ordinary clips. In the 7,000-event study, Sara CF67 and CF68 use the same four clips in the same order. Only CF67 also trains the model to score the violations higher. This is the design as of 30 Dec 2026. Results are pending.','一个事件有两种条件，每个条件各有一条正常片和一条异常片。模型每次只看一条视频。两条异常片都应在出错后报警，两条正常片都应保持安静。7,000 个事件的对照实验中，Sara CF67 和 CF68 按相同顺序训练，只有 CF67 额外要求模型给异常片更高的分数。截至 2026 年 12 月 30 日，这项实验还没有得分。'],
 auditTag:['04  /  Development review　·　27 DEC 2026','04  /  开发集复核　·　2026.12.27'],
 auditTitle:['What counts as a good alarm?','怎样才算一次有效报警？'],
 auditLead:['Select a row to see how many pairs pass each successive check. Each pair has one normal clip and one violation.','每对包含一条正常片和一条异常片。点击任意一行，看逐项增加要求后，还剩多少对。'],
 both:['All','合计'],detect:['Detected the violation','异常片有报警'],point:['+ Located the target','＋ 指对位置'],clean:['+ Normal clip stayed quiet','＋ 同场正常片不误报'],
 tolerance:['Allow an early alarm by (frames)','允许提前报警的帧数'],
 auditNote:['Sara CF29 detects anomalies and CF28 locates them. This offline review can use later frames. Changing the allowance only recounts the same predictions. Late alarms can still pass. These are development pairs, separate from the four-clip study.','Sara CF29 负责报警，CF28 负责定位。离线复核可看到后续帧。调整容差只会重新计数，晚报仍可能通过。这里展示的是开发集结果，与上面的四种条件组合分开统计。'],
 past:['Earlier results　/　SIM-10K v1 timing test','早期结果　/　SIM-10K v1 时间偏移测试'],
 rtag:['Archive  /  SIM-10K v1','历史实验  /  SIM-10K v1']
});
Object.assign(words,{
 watchFilm:['Watch film','播放短片'],filmTitle:['Spot the break','哪一帧出了错'],takeTurn:['Your turn →','轮到你了 →'],
 vsNav:['vs AI','人机对战'],start:['Play against AI','挑战 AI'],skipToPlay:['Adjust gravity in the playground　↓','去物理实验场调节重力　↓'],
 duelTitle:['Human vs AI','你和 AI，谁能看出破绽？'],shareRound:['Share challenge ↗','分享这道题 ↗'],
 duelLead:['Watch two outcomes of the same event. Choose the one that breaks physics, then replay the model’s predictions.','同一场景，两种结果。选出违反物理规律的一段，再对照模型逐帧看。'],
 duelQ:['Which one is impossible?','哪边不可能发生？'],duelHelp:['Tap a clip to vote. Scrub the timeline to catch subtle changes. Your answer stays on this device.','点击画面作答。可以拖动进度条，或逐帧查看。你的答案只留在当前页面。'],
 duelHeat:['Heatmap','预测热力图'],duelMask:['Prediction','单帧预测'],duelLabel:['Ground truth','真实标注'],duelRaw:['Video','原片'],
 realMethod:['Sara CF29 scores the two clips independently. On 53 Real2Sim v6 development pairs from 28 groups, the violation scores higher 49 times. At the original threshold above 0.50, 27 violations trigger alarms and 4 normal clips trigger false alarms. The dashed line marks 0.50. CF28 localizes separately. These offline predictions may use future frames. These pairs have technical checks but no final semantic approval.','Sara CF29 分别为两段视频打分。Real2Sim v6 开发集有 28 个来源组、53 对视频，49 对中异常片峰值更高。按图中虚线所示，超过 0.50 才报警。27 条异常片触发报警，另有 4 条正常片误报。CF28 单独负责定位。离线模型能看到后续帧。这批样本通过技术检查，尚未完成语义盲审。'],
 duelStudy:['Why can the AI pick correctly without raising an alarm?','为什么 AI 选对了，却没有报警？'],
 duelMethod:['Sara CF29 scored each video independently. Comparing peak scores ranks the violation higher on 43 of 50 PureSim v3 pairs. The original alarm requires a score above 0.50. Only 14 violations cross it, with zero false alarms. The dashed line shows this threshold. Sara CF28 supplies the predicted regions, which can appear even without an alarm. The offline models can use later frames. This is a development demo, not a human benchmark.','Sara CF29 分别给两条视频打分。比较最高分时，50 对 PureSim v3 开发样本中有 43 对的异常片得分更高。按原实验标准，分数超过 0.50 才报警，只有 14 条异常片越线，正常片误报 0 条。图中虚线是报警阈值。Sara CF28 独立给出预测区域，因此即使没报警也可能看到热点。离线模型可用后续帧。这里的个人比分仅供体验。'],
 labTag:['02  /  Interactive experiment　·　Support','02  /  互动实验　·　支撑'],
 challenge:['03  /  Blind comparison','03  /  对照盲测'],dtag:['04  /  Datasets','04  /  数据集'],mtag:['05  /  Method','05  /  模型方法'],
 auditTag:['06  /  Development review　·　27 DEC 2026','06  /  开发集复核　·　2026.12.27'],
 sandboxTitle:['Design a bounce','设计一次弹跳'],defaults:['Reset settings ↺','恢复默认 ↺'],
 gravity:['Gravity','重力加速度'],bounce:['Restitution','碰撞恢复系数'],resist:['Sliding friction','滑动摩擦系数'],floorText:['Solid floor','保留地面'],
 simNote:['Illustration of a mass sliding and bouncing without spin or air resistance. The dotted path uses your settings. Removing the floor disables contact.','运动示意。忽略旋转和空气阻力，虚线标出当前设置下的轨迹。移除地面后，碰撞和摩擦都不再起作用。']
});
const stories=[
 ['Floating record','悬浮的唱片','Contact','接触','The record keeps spinning as it lifts clear of the turntable.','唱片脱离转盘后，依然在空中旋转。'],
 ['Escaping globe','滑出的地球仪','Constraint','约束','The globe slides sideways out of its support ring while the ring stays fixed.','地球仪从静止的支架中横向滑出。'],
 ['Double launch','二次起跳','Impulse','冲量','A slice of toast jumps a second time in midair with nothing to push it.','吐司弹出后在空中再次起跳，没有任何物体推动它。'],
 ['Invisible collision','隔空碰撞','Momentum','动量','The red ball rolls away even though the cue ball stops short of contact.','白球还没碰到红球，红球就开始滚动。'],
 ['Inverted cabins','倒转的座舱','Gravity','重力','The cabins turn upside down instead of hanging upright as the wheel turns.','摩天轮转动时，座舱也跟着翻了过来。'],
 ['Reversed sand','逆流的沙粒','Gravity','重力','Sand flows up through the narrow opening and refills the top chamber.','沙子穿过狭窄的开口向上流动，重新填满上半部。'],
 ['Meshed gears','啮合的齿轮','Rotation','转动','The two gears turn in the same direction, passing through each other at the teeth.','两个相互啮合的齿轮同向转动，齿面相互穿过。'],
 ['Rising nail','升起的钉子','Impact','碰撞','Every hammer strike raises the nail a little farther out of the block.','锤子每次落下，钉子反而从木块里升起一点。'],
 ['Moon and leaves','枝叶遮月','Occlusion','遮挡','The distant moon briefly hides the leaves in front of it.','远处的月亮短暂遮住了近处的叶片。'],
 ['Wind farm','沿海风场','Continuity','连续性','Each blade splits in two without any new material entering the scene.','每一片风机叶片都凭空分出另一片，三片变成六片。'],
 ['Blue jellyfish','蓝光水母','Connectivity','连通性','The jellyfish splits into two pieces that drift apart and rejoin.','水母分裂成两半，分开漂浮后又重新合在一起。'],
 ['Running wheel','猫跑轮','Shape','形状','A smooth wheel grows moving teeth as the cat runs, then turns smooth again.','猫奔跑时光滑的轮圈长出一排凸齿，随后恢复平滑。'],
 ['Butterfly wing','蝴蝶振翅','Connectivity','连通性','Three detached pieces of the wing keep beating together across visible gaps.','翅膀末端断成三片，隔着空隙同步扇动。'],
 ['Rippling bark','起伏的树皮','Material','材质','The rigid bark ripples like water as the woodpecker moves.','啄木鸟移动时，坚硬的树皮像水一样泛起波纹。']
];
const method=[
 ['Is anything wrong?','有没有异常？','A frozen V-JEPA 2 backbone encodes overlapping 16-frame windows. A video scorer uses changes in those features to estimate how unusual the motion is.','冻结的 V-JEPA 2 主干编码相互重叠的 16 帧窗口。视频评分器利用特征变化判断运动是否异常。'],
 ['When does it start?','何时发生？','A timing head estimates the first affected moment. It can use later frames, so this is an offline judgment. A stronger threshold filters more alarms but also misses more events.','时序网络估计异常开始的时刻。它能使用后续画面，因此属于离线判断。更严格的阈值会过滤更多误报，也会漏掉更多异常。'],
 ['Where is the error?','错误在哪里？','A segmentation head predicts a coarse mask. A small network trained on distorted training labels uses that prediction and neighboring RGB frames to recover the boundary.','分割头先预测粗略区域。小型轮廓网络在受损的训练标注上学习，再根据预测区域与相邻 RGB 帧修正物体边界。']
];
let lang = location.search.includes('lang=zh') ? 1 : 0;
const t=k=>words[k][lang], tr=(a,b)=>lang?b:a;
const order=[0,1,8,3,4,2,9,5,6,10,7,11,12,13];
const clips=order.map(i=>exhibit.clips[i]);
const labels=order.map(i=>stories[i]);
const featuredCount=clips.length;
const movie=$('movie');
const contexts=['left','right'].map(id=>$(id).getContext('2d',{alpha:false}));
const query=new URLSearchParams(location.search);
let current=Math.max(0,clips.findIndex(c=>c.kind+'-'+c.id===query.get('case')));
let hidden=true,swap=false,score=0,attempts=0,picked=null,offsetStudy=1;
let page=Math.floor(current/5),view='pair',activeChart=0;
const src=c=>exhibit.base+(c.kind==='sim'?'motion-10000/v/'+c.id:'real-motion-1000/showcase05/'+c.id)+'.mp4';
function button(text,on,fn){
 const el=document.createElement('button');el.textContent=text;el.setAttribute('aria-pressed',on);el.onclick=fn;return el;
}
function thumbnail(c){
 const img=document.createElement('div');img.className='thumb';
  if(c.kind==='sim'){
   img.style.backgroundImage='url("'+exhibit.base+'motion-10000/classic.jpg")';
   img.style.backgroundPosition=((c.id-1)%10)*100/9+'% '+Math.floor((c.id-1)/10)*100/9+'%';
   img.style.backgroundSize='1000% 1000%';
  }else{
   const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='metadata';v.setAttribute('aria-hidden','true');v.src=src(c)+'#t=0.2';
   img.style.overflow='hidden';v.style.cssText='width:200%;height:200%;position:absolute;top:0;left:0';img.style.position='relative';img.append(v);
  }
 return img;
}
function sceneList(){
 const list=$('choices');list.replaceChildren();
 clips.slice(0,featuredCount).forEach((c,i)=>{
  if(Math.floor(i/5)!==page)return;
  const row=button('',i===current,()=>choose(i));row.className='scene';
  const s=labels[i],img=thumbnail(c);
  row.append(img);row.insertAdjacentHTML('beforeend','<span><b>'+(hidden?tr('Scene ','场景 ')+String(i+1).padStart(2,'0'):s[lang])+'</b><small>'+s[lang+2]+'　·　'+(c.kind==='sim'?'SIM':'Real2Sim')+'</small></span>');
  list.append(row);
 });
 const active=list.querySelector('[aria-pressed=true]');list.scrollLeft=active?active.offsetLeft-list.offsetLeft:0;
 $('count').textContent=(page*5+1)+'–'+Math.min(page*5+5,featuredCount)+' / '+clips.length;
 const pages=Math.ceil(featuredCount/5);$('dots').replaceChildren();
 for(let n=0;n<pages;n++){
  const el=button('',n===page,()=>{page=n;sceneList()});
  el.setAttribute('aria-label',tr('Page ','第 ')+(n+1)+tr('',' 页'));$('dots').append(el);
 }
}
function details(){
 const c=clips[current],s=labels[current],real=c.kind==='real';
 $('stage').classList.toggle('blind',hidden);
 $('toolbar').hidden=$('tick').hidden=$('credit').hidden=$('again').hidden=hidden;
 $('vote').hidden=!hidden;
 $('tally').textContent=tr('Correct ','答对 ')+score+' / '+attempts;
 const answer=swap?'A':'B', correct=picked===answer;
 $('questionTitle').textContent=hidden?tr('Watch both clips.','观察两段视频。'):picked===null?s[lang]:tr((correct?'Correct. ':'Look again. ')+answer+' breaks physics.',(correct?'答对了。':'再看一遍。')+answer+' 违反了物理规律。');
 $('explanation').textContent=hidden?tr('One scene, two outcomes. Pick the video with impossible motion. You can pause, slow down or step through individual frames.','同一个场景，两种结果。选出运动不合常理的那一段。可以暂停、慢放或逐帧查看。'):s[4+lang];
 $('brief').querySelector('.mono').textContent=hidden?t('question'):picked===null?(real?'Real2Sim · 05':'SIM · '+tr('Preview','样片')):s[lang];
 for(const [id,letter] of [['pickA','A'],['pickB','B']]){
  $(id).hidden=!hidden;$(id).setAttribute('aria-label',t('choose'+letter));
 }
 if(hidden){$('a').textContent='A';$('b').textContent='B';return}
 const code=(real?'Real2Sim v5':'SIM '+tr('gallery','早期样片'))+' · #'+String(c.id).padStart(real?4:5,'0');
 const link=document.createElement('a');
 link.href=exhibit.base+(real?'real-motion-1000/#'+c.id:'motion-10000/#'+Number(c.id));
 link.target='_blank';link.rel='noopener';link.textContent=code+' ↗';
 $('credit').replaceChildren(link);
 if(real){
  const a=document.createElement('a');a.href=c.source;a.textContent=c.credit;a.target='_blank';a.rel='noopener';
  const license=document.createElement('a');if(/^https?:[/][/]/.test(c.rights))license.href=c.rights.replace('http:','https:');license.textContent=c.license;license.target='_blank';license.rel='noopener';
  $('credit').append(document.createElement('br'),a,' · ',license,' · '+tr('Modified','已改编'));
 }
 $('tick').style.left=100*c.on/119+'%';
 $('jump').textContent=t('jump')+' · '+(c.on/24).toFixed(2)+'s';
 $('views').replaceChildren(...(real?['pair','mask','real']:['pair','mask']).map(k=>button(t(k),view===k,()=>{view=k;details();paint()})));
 $('a').textContent=t(view==='mask'?'cf':view==='real'?'source':'truth');
 $('b').textContent=t(view==='mask'?'target':view==='real'?'truth':'cf');
 if(view==='pair'&&swap){$('a').textContent=t('cf');$('b').textContent=t('truth')}
 if(view==='pair'&&picked!==null){
  $('a').textContent='A · '+$('a').textContent;
  $('b').textContent='B · '+$('b').textContent;
 }
 $('a').className='flag '+(view==='real'?'real':view==='mask'?'second':'');
 $('b').className='flag '+(view==='mask'?'mask':view==='real'?'':'second');
 if(view==='pair'&&swap){$('a').className='flag second';$('b').className='flag'}
}
function paint(time=movie.currentTime){
 if(movie.readyState<2||!movie.videoWidth)return;
 const real=clips[current].kind==='real',side=real?640:416;
 const parts=view==='mask'?[1,2]:view==='real'?[-1,0]:swap?[1,0]:[0,1];
 parts.forEach((part,j)=>{
  const idx=part+(real?1:0),cv=contexts[j].canvas;
  if(cv.width!==side)cv.width=cv.height=side;
  contexts[j].drawImage(movie,(real?idx%2:idx)*side,real?Math.floor(idx/2)*side:0,side,side,0,0,side,side);
 });
 const frame=Math.min(119,Math.floor(time*24+.001));
 $('frame').textContent=(frame/24).toFixed(2)+' / 5s';
 $('time').value=frame;$('time').style.setProperty('--progress',frame*100/119+'%');
 $('time').setAttribute('aria-valuetext',tr('Frame ','第 ')+frame+tr('',' 帧'));
}
function sync(){
 $('toggle').innerHTML='<svg><use href="#'+(movie.paused?'play':'pause')+'"/></svg>';
 $('toggle').title=tr(movie.paused?'Play':'Pause',movie.paused?'播放':'暂停');
 $('toggle').setAttribute('aria-label',$('toggle').title);
}
function seek(n){
 if(movie.readyState<1)return;
 movie.pause();movie.currentTime=(Math.max(0,Math.min(119,n))+.09)/24;
}
function choose(idx,blind=true){
 hidden=blind;resumeMovie=true;swap=blind&&Math.random()<.5;picked=null;
 for(const el of document.querySelectorAll('[data-pick],.guess'))el.disabled=true;
 current=idx;if(idx<featuredCount)page=Math.floor(idx/5);view='pair';
 sceneList();details();movie.pause();
 const u=new URL(location.href);if(blind)u.searchParams.delete('case');else u.searchParams.set('case',clips[idx].kind+'-'+clips[idx].id);history.replaceState(null,'',u);
 const status=$('status');status.hidden=false;status.className='pending';status.textContent=tr('Loading paired video…','正在载入对照视频…');
 movie.onloadeddata=()=>{
  status.hidden=true;paint();
  for(const el of document.querySelectorAll('[data-pick],.guess'))el.disabled=false;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)seek(hidden?0:clips[current].on+18);
  else if(!$('library').open&&onScreen)movie.play().catch(()=>sync());
 };
 movie.onerror=()=>{
  status.className='';status.textContent=tr('Could not load this preview.','此样片暂时无法加载。');
  status.append(button(tr('Retry','重试'),false,()=>choose(current,hidden)));
 };
 movie.src=src(clips[current]);movie.defaultPlaybackRate=movie.playbackRate=+$('speed').value;movie.load();
}
function vote(letter){
 if(!hidden||movie.readyState<2)return;
 picked=letter;attempts++;score+=Number(letter===(swap?'A':'B'));hidden=false;sceneList();details();
 movie.currentTime=Math.max(0,clips[current].on-5)/24;movie.play().catch(sync);
}
for(const letter of ['A','B']){
 $('pick'+letter).onclick=()=>vote(letter);
 document.querySelector('[data-pick="'+(letter==='A'?0:1)+'"]').onclick=()=>vote(letter);
}
function randomFeatured(){
 let i;do{i=Math.floor(Math.random()*featuredCount)}while(current===i);
 choose(i);$('explore').scrollIntoView();
}
$('again').onclick=$('shuffle').onclick=randomFeatured;
function toggle(){if(movie.paused)movie.play().catch(sync);else movie.pause()}
movie.onplay=movie.onpause=sync;movie.onseeked=()=>paint();
if(movie.requestVideoFrameCallback){
 const callback=(_,data)=>{paint(data.mediaTime);movie.requestVideoFrameCallback(callback)};
 movie.requestVideoFrameCallback(callback);
}else{const loop=()=>{if(!movie.paused)paint();requestAnimationFrame(loop)};loop()}
$('toggle').onclick=toggle;$('time').oninput=e=>seek(+e.target.value);
$('back').onclick=()=>seek(Math.floor(movie.currentTime*24)-1);
$('next').onclick=()=>seek(Math.floor(movie.currentTime*24)+1);
$('speed').onchange=e=>movie.playbackRate=+e.target.value;
$('jump').onclick=()=>seek(clips[current].on);
$('expand').onclick=async()=>{
 const stage=$('stage');
 if(document.fullscreenElement)await document.exitFullscreen();
 else if(stage.requestFullscreen)await stage.requestFullscreen();
 else stage.classList.toggle('large');
};
for(const [el,d] of [['prevpage',-1],['nextpage',1]]){
 $(el).onclick=()=>{page=(page+d+Math.ceil(featuredCount/5))%Math.ceil(featuredCount/5);sceneList()};
}
document.addEventListener('keydown',e=>{
 if(e.target.closest('input,select,button,a,summary')||e.metaKey||e.ctrlKey||e.altKey)return;
 if($('stage').getBoundingClientRect().bottom<0||$('stage').getBoundingClientRect().top>innerHeight||$('library').open)return;
 if(e.code==='Space'){e.preventDefault();toggle()}
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();$(e.key==='ArrowRight'?'next':'back').click()}
});
function chart(){
 const series=exhibit.onsets[activeChart],sum=series.reduce((a,b)=>a+b,0),max=Math.max(...series);
 $('tabs').replaceChildren(...['SIM v3','Real2Sim v6','Real2Sim v5'].map((name,i)=>button(name,activeChart===i,()=>{activeChart=i;chart()})));
 const label=i=>tr('Frames ','第 ')+(i*10)+'–'+(i*10+9)+tr('',' 帧')+'　·　'+series[i]+tr(' pairs',' 组')+'　·　'+(series[i]*100/sum).toFixed(1)+'%';
 function inspect(i){
  $('readout').textContent=label(i);
  Array.from($('plot').children).forEach((e,j)=>e.setAttribute('aria-pressed',i===j));
 }
 const bars=series.map((n,i)=>{
  const el=button('',false,()=>inspect(i));
  el.setAttribute('aria-label',label(i));
  el.onmouseenter=el.onfocus=()=>inspect(i);
  el.innerHTML='<i style="height:'+n/max*100+'%"></i>';
  return el;
 });
 $('plot').replaceChildren(...bars);
 inspect(series.indexOf(max));
}
const diagrams=[
 '<g transform="translate(54 9)"><rect width="130" height="76" rx="5" fill="#dce6ff"/><rect x="9" y="9" width="130" height="76" rx="5" fill="#f9f9f6"/><rect x="18" y="18" width="130" height="76" rx="5" fill="#f9f9f6"/><path d="M28 77h110M35 43Q67 84 119 50" stroke-dasharray="3 4"/><circle cx="35" cy="43" r="9"/><circle cx="79" cy="67" r="9"/><circle cx="119" cy="49" r="10" fill="currentColor"/></g>',
 '<path d="M10 85H249M10 60h240" stroke="#cbd1db" stroke-dasharray="3 4"/><path d="M12 81L40 75 69 80 91 72 116 78 137 71 152 34 162 48 172 17 194 38 202 24 225 41 247 27" stroke-width="2.4"/><path d="M143 9v89" stroke="#c96a34" stroke-dasharray="3 3"/><circle cx="143" cy="56" r="4" fill="#c96a34" stroke="none"/>',
 '<g fill="#e9edfa"><path d="M25 68 32 31 80 24 99 54 88 87 43 88Z" stroke-dasharray="4 3"/><circle cx="62" cy="56" r="26"/><path d="M110 56h39m-8-8 8 8-8 8"/><circle cx="199" cy="56" r="26" fill="currentColor"/></g><path d="M161 33V18h15m46 0h15v15m0 46v15h-15m-46 0h-15V79"/>'
];
const stats=[
 ['Mask IoU','掩码 IoU','32.03 → 51.61%','Overlap with the target region.','预测与标注的重叠度。'],
 ['Boundary F1','边界 F1','27.90 → 61.37%','Edge agreement within two pixels.','允许两个像素的边界偏差。'],
 ['False positive area','正常视频误涂面积','1.03 → 1.76%','Share of a normal frame marked in error. Lower is better.','正常画面中被误标的面积比例，越低越好。']
];
function translate(){
 document.documentElement.lang=lang?'zh':'en';
 $('cradle').setAttribute('aria-label',tr('Newton’s cradle. Drag either outer ball or press left and right arrow keys.','牛顿摆。拖动两侧小球或按左右方向键，空格暂停。'));
 $('freeze').setAttribute('aria-label',tr('Pause or play cradle','暂停或播放牛顿摆'));$('switchLang').textContent=$('lang').textContent=lang?'EN':'中文';
 document.querySelectorAll('[data-t]').forEach(el=>el.innerHTML=t(el.dataset.t));
 for(const [id,en,zh] of [['expand','Fullscreen','全屏'],['time','Timeline','时间轴'],['back','Previous frame','上一帧'],['next','Next frame','下一帧'],['speed','Speed','倍速'],['prevpage','Previous scenes','前一页'],['nextpage','Next scenes','后一页']]){
  $(id).title=tr(en,zh);$(id).setAttribute('aria-label',tr(en,zh));
 }
 $('pipeline').innerHTML=method.map((r,i)=>'<article><svg viewBox="0 0 260 110" aria-hidden="true">'+diagrams[i]+'</svg><h3>'+r[lang]+'</h3><p>'+r[lang+2]+'</p></article>').join('');
 $('scores').innerHTML=stats.map(r=>'<article><div class="mono">'+r[lang]+'</div><b>'+r[2]+'</b><p>'+r[3+lang]+'</p></article>').join('');
 $('search').placeholder=tr('Search by ID or scene…','输入编号或关键词…');
 updateStudy();updateLaw();wipeLabels();chart();if(movie.hasAttribute('src')){sceneList();details();sync();paint()}
 document.querySelectorAll('.strip button').forEach(el=>{el.title=labels[+el.dataset.scene][lang];el.setAttribute('aria-label',el.title)});
}
$('lang').onclick=()=>{
 lang=1-lang;const u=new URL(location.href);u.searchParams.set('lang',lang?'zh':'en');history.replaceState(null,'',u);translate();
};

let catalog,results=[],offset=0,restore=false,fetching;
const kind=r=>typeof r[0]==='number'?'sim':'real';
const key=r=>kind(r)+'-'+r[0];
const builtins=new Map(clips.map((c,i)=>[c.kind+'-'+c.id,i]));
async function getCatalog(){
 if(catalog)return catalog;
 if(!fetching)fetching=fetch('./research/library.json').then(res=>{
  if(!res.ok)throw Error('catalog');return res.json();
 }).then(rows=>{
  if(rows.length!==11000)throw Error('catalog');
  catalog=rows;return rows;
 }).finally(()=>{fetching=null});
 return fetching;
}
function openRow(r){
 const k=key(r);
 if(builtins.has(k))return choose(builtins.get(k),false);
 const [id,name,tag,on,story,source,credit,license,rights]=r;
 clips[featuredCount]={id,on,source,credit,license,rights,kind:kind(r)};
 labels[featuredCount]=[name,name,tag,tag,story,story];choose(featuredCount,false);
}
function renderMatches(){
 const ul=$('matches');ul.replaceChildren();
 results.slice(offset,offset+8).forEach(r=>{
  const row=button('',false,()=>{
   restore=false;$('library').close();openRow(r);
   $('stage').scrollIntoView({block:'center'});
  });
  row.removeAttribute('aria-pressed');
  const id=document.createElement('span'),desc=document.createElement('span');
  id.textContent=(kind(r)==='sim'?'SIM':'Real2Sim')+' #'+String(r[0]).padStart(kind(r)==='sim'?5:4,'0');
  desc.textContent=builtins.has(key(r))?labels[builtins.get(key(r))][lang]:r[1];
  row.append(id,desc);ul.append(row);
 });
 if(!results.length)ul.textContent=tr('No scenes found. Try a different name or ID.','没有匹配的场景，请尝试其他关键词或编号。');
 $('position').textContent=(results.length?offset+1:0)+'–'+Math.min(results.length,offset+8)+' / '+results.length.toLocaleString('en');
 $('libback').disabled=!offset;$('libnext').disabled=offset+8>=results.length;
 ul.scrollTop=0;
}
function filterCatalog(){
 if(!catalog)return;
 const q=$('search').value.trim().toLowerCase().replace(/^#/,'');
 const group=$('source').value,number=/^\d+$/.test(q)?Number(q):null;
 results=catalog.filter(r=>{
  if(group!=='all'&&group!==kind(r))return false;
  if(!q)return true;
  if(number!==null)return Number(r[0])===number;
  const i=builtins.get(key(r));
  return [r[1],r[2],r[4],i!=null?labels[i].join(' '):''].join(' ').toLowerCase().includes(q);
 });
 offset=0;renderMatches();
}
$('search').oninput=$('source').onchange=filterCatalog;
$('libnext').onclick=()=>{offset+=8;renderMatches()};
$('libback').onclick=()=>{offset-=8;renderMatches()};
$('close').onclick=()=>$('library').close();
$('library').addEventListener('keydown',e=>{
 if(e.key==='Escape'){e.preventDefault();$('library').close()}
});
$('library').addEventListener('click',e=>{
 if(e.target!==$('library'))return;
 const r=e.target.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();
});
$('library').onclose=()=>{if(restore)movie.play().catch(sync)};
$('browse').onclick=async()=>{
 restore=!movie.paused;movie.pause();$('library').showModal();$('search').focus();
 $('matches').textContent=tr('Loading…','载入中…');
 try{await getCatalog();filterCatalog()}catch{$('matches').textContent=tr('Close and retry to load the library.','加载失败，请关闭后重试。')}
};
function loadStrips(){
 for(const [group,ids]of [['sim',[5,6,7]],['real',[2,9,12]]]){
  const out=$(group+'-strip');
  for(const i of ids){
   const el=button('',false,()=>{
    choose(i,false);$('stage').scrollIntoView({block:'center'});
   });
   el.removeAttribute('aria-pressed');el.dataset.scene=i;el.title=labels[i][lang];el.setAttribute('aria-label',labels[i][lang]);
   el.append(thumbnail(clips[i]));out.append(el);
  }
 }
}
const belowFold=new IntersectionObserver(entries=>{
 if(entries.some(e=>e.isIntersecting)){belowFold.disconnect();loadStrips()}
});
belowFold.observe($('sim-strip'));
$('indexHero').onclick=()=>$('browse').click();
for(const control of document.querySelectorAll('a[href="#explore"]:not(.colophon a)')){
 control.addEventListener('click',()=>{if(!hidden)randomFeatured()});
}
$('mobileNav').onclick=()=>{
 const state=document.querySelector('header').classList.toggle('open');
 $('mobileNav').setAttribute('aria-expanded',String(state));
};
function closeMenu(){document.querySelector('header').classList.remove('open');$('mobileNav').setAttribute('aria-expanded','false')}
document.querySelector('nav').addEventListener('click',closeMenu);
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});

function updateLaw(){
 $('instruction').textContent=t(document.querySelector('[data-law=break]').getAttribute('aria-pressed')==='true'?'violation':'pull');
 $('railPause').setAttribute('aria-label',tr('Pause or resume gallery','暂停或继续滚动'));
}
document.addEventListener('cradlechange',updateLaw);
function updateStudy(){
 const n=[336,473,277][offsetStudy];
 const dots=$('matrix');
 if(!dots.childElementCount)for(let i=0;i<501;i++)dots.append(document.createElement('i'));
 [...dots.children].forEach((d,i)=>d.classList.toggle('win',i<n));
 $('percent').textContent=(100*n/501).toFixed(2)+'%';
 $('matchcount').textContent=n+' / 501 '+tr('ranked correctly','组排序正确');
 $('offsets').replaceChildren(...[tr('16 earlier','提前 16 帧'),tr('Original','原位置'),tr('16 later','推后 16 帧')].map((s,i)=>button(s,i===offsetStudy,()=>{offsetStudy=i;updateStudy()})));
}
function wall(){
 const belt=$('belt');
 const ids=[14,10,16,3,5,37,1,13,94,2,82,11,100,89,35,39,18,8,25,43];
 for(let j=0;j<2;j++)for(const id of ids){
  const el=document.createElement('button'),still=document.createElement('div');
  el.className='tile';
  el.setAttribute('aria-label','SIM #'+id);
  if(j===1){el.tabIndex=-1;el.setAttribute('aria-hidden','true')}
  still.style.backgroundImage='url("'+exhibit.base+'motion-10000/classic.jpg")';
  still.style.backgroundPosition=((id-1)%10)*100/9+'% '+Math.floor((id-1)/10)*100/9+'%';
  el.append(still);
  el.insertAdjacentHTML('beforeend','<span>SIM / '+String(id).padStart(3,'0')+'<svg><use href="#out"/></svg></span>');
  let hover;
  function stop(){
   clearTimeout(hover);
   const v=el.querySelector('video');if(v){v.pause();v.removeAttribute('src');v.load();v.remove()}
  }
  el.onpointerenter=e=>{
   if(e.pointerType==='touch'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   hover=setTimeout(()=>{
    const v=document.createElement('video');v.muted=true;v.playsInline=true;v.loop=true;
    v.style.opacity=0;v.onplaying=()=>v.style.opacity=1;v.src=src({kind:'sim',id});
    el.insertBefore(v,el.lastChild);v.play().catch(()=>{});
   },140);
  };
  el.onpointerleave=stop;
  el.onclick=async()=>{
   stop();
   if(builtins.has('sim-'+id))choose(builtins.get('sim-'+id),false);
   else {
    try{const row=(await getCatalog()).find(r=>r[0]===id);openRow(row)}
    catch{window.location.href=exhibit.base+'motion-10000/#'+id;return}
   }
   $('explore').scrollIntoView();
  };
  belt.append(el);
 }
 function freeze(state){
   belt.classList.toggle('still',state);belt.style.animationPlayState=state?'paused':(matchMedia('(prefers-reduced-motion: reduce)').matches?'running':'');
   $('railPause').querySelector('use').setAttribute('href',state?'#play':'#pause');
 }
 freeze(matchMedia('(prefers-reduced-motion: reduce)').matches);
 $('railPause').onclick=()=>freeze(!belt.classList.contains('still'));
}
let onScreen=false,resumeMovie=true;
new IntersectionObserver(([e])=>{
 onScreen=e.isIntersecting;
 if(!onScreen){if(!movie.paused){resumeMovie=true;movie.pause()}}
 else if(resumeMovie&&!$('library').open&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   if(movie.readyState>1)movie.play().catch(sync);
   resumeMovie=false;
 }
}).observe($('stage'));
wall();
let wipe;initWipe();
translate();
const initial=query.get('case');
if(initial&&!builtins.has(initial)){
 getCatalog().then(rows=>{
  const row=rows.find(r=>key(r)===initial);if(row)openRow(row);else choose(0);
 }).catch(()=>choose(0));
}else choose(current,!initial);

// A second, lazy viewer uses the four synchronized panels of one public video.
// Reading pixels back from the canvas is intentionally unnecessary.
function wipeLabels(){
 const c=clips[wipe.scene];
 $('orig').textContent=t('real');
 $('alt').textContent=t(['truth','cf','target'][wipe.mode-1]);
 $('wipeSamples').replaceChildren(...[2,9,6].map((id,i)=>{
  const title=[tr('Moon','月亮'),tr('Jellyfish','水母'),tr('Turbine','风机')][i];
  return button(title,id===wipe.scene,()=>{wipe.scene=id;wipeLabels();setWipeVideo()});
 }));
 $('wipeLegend').replaceChildren(...['truth','cf','target'].map((k,i)=>button(t(k),i+1===wipe.mode,()=>{
  wipe.mode=i+1;wipeLabels();wipePaint();
 })));
 const credit=document.createElement('a');credit.href=c.source;credit.textContent=c.credit+' ↗';
 credit.target='_blank';credit.rel='noopener';
 const terms=document.createElement('a');terms.href=c.rights.replace('http:','https:');terms.textContent=c.license;
 terms.target='_blank';terms.rel='noopener';
 $('wipeCredit').replaceChildren(credit,' · ',terms,' · '+tr('Modified footage','已改编'));
}
function wipePaint(){
 const v=$('wipeVideo');
 const x=Number($('divider').value);
 $('split').style.setProperty('--line-x',x+'%');
 if(v.readyState<2)return;
 const c=$('wipeCanvas').getContext('2d'),k=wipe.mode;
 c.drawImage(v,0,0,640,640,0,0,640,640);
 c.save();c.beginPath();c.rect(x*6.4,0,640,640);c.clip();
 c.drawImage(v,(k%2)*640,Math.floor(k/2)*640,640,640,0,0,640,640);c.restore();
 const f=Math.min(119,Math.floor(v.currentTime*24));
 $('wipeTime').value=f;
 $('wipeFrame').textContent=String(f).padStart(3,'0')+' / 119';
}
function setWipeVideo(){
 const v=$('wipeVideo'),msg=$('wipeState');
 v.pause();msg.hidden=false;msg.textContent=tr('Loading source…','正在加载原片…');
 v.onloadeddata=()=>{
  msg.hidden=true;
  v.currentTime=(clips[wipe.scene].on+18)/24;
  if(wipe.visible&&wipe.wantsPlay)v.play().catch(()=>{});
 };
 v.onerror=()=>{
  msg.replaceChildren(button(tr('Retry','重试'),false,setWipeVideo));msg.hidden=false;
 };
 v.src=src(clips[wipe.scene]);v.load();
}
function initWipe(){
 const v=$('wipeVideo');
 wipe={mode:2,scene:2,visible:false,wantsPlay:!matchMedia('(prefers-reduced-motion: reduce)').matches};
 $('divider').oninput=wipePaint;
 v.onseeked=wipePaint;
 $('wipeTime').oninput=e=>{wipe.wantsPlay=false;v.pause();v.currentTime=(Number(e.target.value)+.1)/24};
 $('wipeToggle').onclick=()=>{wipe.wantsPlay=v.paused;if(v.paused)v.play().catch(()=>{});else v.pause()};
 v.onpause=v.onplay=()=>$('wipeToggle').querySelector('use').setAttribute('href',v.paused?'#play':'#pause');
 v.onpause();
 if(v.requestVideoFrameCallback){
  const step=()=>{wipePaint();v.requestVideoFrameCallback(step)};
  v.requestVideoFrameCallback(step);
 }else v.ontimeupdate=wipePaint;
 new IntersectionObserver(([e])=>{
  wipe.visible=e.isIntersecting;
  if(!wipe.visible)v.pause();
  else if(!v.hasAttribute('src'))setWipeVideo();
  else if(wipe.wantsPlay)v.play().catch(()=>{});
 }).observe($('split'));
}
