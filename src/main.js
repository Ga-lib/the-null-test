import {Investigation} from "./systems.js";
const $=s=>document.querySelector(s);
const intro=$("#intro"),game=$("#game"),modal=$("#modal"),modalContent=$("#modalContent");
let run=new Investigation(),selected="clock1",mode="observe",scene=null,audioOn=true,ctx=null,ambience=null;
const labels={clock1:"CLOCK A",clock2:"CLOCK B",clock3:"CLOCK C",chair:"CHAIR",desk:"DESK",door:"LOCKED DOOR",notebook:"FIELD NOTEBOOK"};
const status=t=>$("#statusText").textContent=t;
function audioContext(){ctx ||= new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==="suspended")ctx.resume();return ctx;}
function startAmbience(){if(!audioOn)return;try{const ac=audioContext();if(ambience){ambience.master.gain.setTargetAtTime(.014,ac.currentTime,.35);return;}const master=ac.createGain();master.gain.value=.014;master.connect(ac.destination);const low=ac.createOscillator(),high=ac.createOscillator(),lg=ac.createGain(),hg=ac.createGain();low.type="sine";low.frequency.value=48;high.type="triangle";high.frequency.value=72.4;lg.gain.value=.72;hg.gain.value=.12;low.connect(lg);high.connect(hg);lg.connect(master);hg.connect(master);low.start();high.start();ambience={master,low,high};}catch(e){}}
function beep(freq=440,duration=.06){if(!audioOn)return;try{const ac=audioContext(),o=ac.createOscillator(),g=ac.createGain();o.frequency.value=freq;o.type="sine";g.gain.value=.025;o.connect(g);g.connect(ac.destination);o.start();g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+duration);o.stop(ac.currentTime+duration);}catch(e){}}
function renderHotspots(){
 const layer=$("#sceneHotspots");if(!layer)return;
 const positions={clock1:[78,85,54,54],clock2:[153,85,54,54],clock3:[228,85,54,54],desk:[105,220,150,120],chair:run.state.chairMoved?[240,315,70,70]:[135,355,90,65],door:[275,195,52,120],notebook:[45,415,100,38]};
 layer.querySelectorAll("button[data-object]").forEach(button=>{
  const [x,y,w,h]=positions[button.dataset.object];
  button.style.left=(x/360*100)+"%";button.style.top=(y/480*100)+"%";
  button.style.width=(w/360*100)+"%";button.style.height=(h/480*100)+"%";
 });
}
function updateUI(){const s=run.state;$("#cycleLabel").textContent=String(s.cycle).padStart(2,"0");$("#evidenceCount").textContent=String(s.evidence.length).padStart(2,"0")+" / 07";renderHotspots();if(scene)scene.drawRoom();}
function showInspector(id){selected=id;if(scene){scene.selectedId=id;scene.drawRoom();}$("#sceneHint").textContent=(labels[id]||"OBJECT")+" / SELECTED";$("#objectName").textContent=labels[id]||"FIELD NOTES";$("#objectText").textContent=mode==="observe"?run.inspect(id):run.describe(id);$("#objectActions").innerHTML="";$("#objectActions").className="action-row";const actions=[];
 if(mode==="interact"&&id==="desk"&&run.state.chairMoved&&!run.state.deskOpened)actions.push(["EXAMINE DRAWER",()=>{const result=run.openDesk();showInspector("desk");status(result.message);updateUI();}]);
 if(mode==="interact"&&id==="door"&&run.state.deskOpened&&run.state.evidence.length>=4&&!run.state.doorUnlocked)actions.push(["TEST THE LOCK",()=>{const result=run.unlockDoor();showInspector("door");status(result.message);updateUI();}]);
 if(mode==="interact"&&id==="notebook")actions.push(["OPEN JOURNAL",openJournal]);
 for(const [label,fn] of actions){const b=document.createElement("button");b.className="choice-btn";b.textContent=label;b.onclick=fn;$("#objectActions").append(b);}
 if(mode==="observe")status("Observation recorded: "+(labels[id]||id)+".");
 else status(actions.length?"An action is available below.":"No direct action is available here. Try observing it or testing another object.");
 updateUI();beep(540);
}
function openJournal(){const s=run.state;modalContent.innerHTML='<p class="eyebrow">ARCHIVE 09 / PERSONAL RECORD</p><h2>Investigation journal</h2><p>Cycle '+s.cycle+' · '+s.evidence.length+' pieces of evidence recorded.</p><div id="entries"></div><h3 style="font:16px Special Elite">Your hypothesis</h3><textarea id="hypothesis" class="hypothesis" placeholder="What changes when you stop observing?"></textarea><button id="saveHypothesis" class="primary-btn">SAVE FIELD NOTE</button><p class="micro">A hypothesis is not evidence. Keep testing.</p>';
 const entries=$("#entries");if(!s.notes.length)entries.innerHTML='<p>No evidence recorded yet. Observe, wait, and compare.</p>';else s.notes.forEach((n,i)=>{const d=document.createElement("div");d.className="note-entry";d.innerHTML='<b>ENTRY '+String(i+1).padStart(2,"0")+' · CYCLE '+n.cycle+'</b><p>'+n.text+'</p>';entries.append(d);});
 $("#hypothesis").value=s.hypothesis||"";$("#saveHypothesis").onclick=()=>{s.hypothesis=$("#hypothesis").value;run.save();$("#saveHypothesis").textContent="NOTE SAVED";beep(620);};modal.classList.remove("hidden");}
function openPause(){modalContent.innerHTML='<p class="eyebrow">CASE 001</p><h2>Investigation paused</h2><p>Your progress is saved on this device.</p><button class="choice-btn" id="resume">RETURN TO ROOM</button><button class="choice-btn" id="reset">ERASE CASE FILE AND RESTART</button>';modal.classList.remove("hidden");$("#resume").onclick=()=>modal.classList.add("hidden");$("#reset").onclick=()=>{if(confirm("Erase this investigation from this device?")){localStorage.removeItem("null-test-save");run=new Investigation();modal.classList.add("hidden");updateUI();status("A new investigation begins.");}};}
function showEnding(){
 modalContent.innerHTML='<p class="eyebrow">ARCHIVE 09 / FINAL ENTRY</p><h2>The room was not empty.</h2><p>The clocks changed when left alone. The chair moved without leaving a mark. The drawer contained a report from a date eleven years after the facility closed.</p><p>Then you looked again. Someone had written beneath the report: YOU WERE NOT THE FIRST TO OPEN THIS.</p><p>Two explanations fit the evidence. Neither explains who wrote the second line.</p><button class="choice-btn" id="endingA">A · THE FACILITY TEST — the room is a controlled experiment designed to measure an observer.</button><button class="choice-btn" id="endingB">B · THE ADAPTIVE ROOM — something inside learned to imitate the observer.</button><p id="finalHypothesis"></p><p id="endingResult"></p>';
 modal.classList.remove("hidden");
 $("#finalHypothesis").textContent=run.state.hypothesis?"YOUR HYPOTHESIS: "+run.state.hypothesis:"NO HYPOTHESIS WAS FILED.";
 if(run.state.ending){$("#endingA").disabled=true;$("#endingB").disabled=true;$("#endingResult").textContent="Your report is already filed as interpretation "+run.state.ending+".";}
 ["endingA","endingB"].forEach((id,i)=>{$("#"+id).onclick=()=>{
  if(!run.chooseEnding(i?"B":"A"))return;
  $("#endingA").disabled=true;$("#endingB").disabled=true;updateUI();
  $("#endingResult").textContent=i?"REPORT FILED: SUBJECT / ENVIRONMENT FEEDBACK. The room may have learned the shape of your attention.":"REPORT FILED: NULL OBSERVATION. The facility may have measured what an observer fails to notice.";
  const b=document.createElement("button");b.className="primary-btn";b.textContent="CLOSE CASE";b.onclick=()=>{modal.classList.add("hidden");status("CASE 001 COMPLETE · Your interpretation is saved.");};$("#endingResult").append(b);
 }});
}
function action(name){document.querySelectorAll(".controls button").forEach(b=>b.classList.toggle("active",b.dataset.action===name));$("#sceneHint").textContent=name==="observe"?"TAP AN OBJECT TO INSPECT":name==="interact"?"TAP AN OBJECT TO INTERACT":name==="wait"?"TIME ADVANCED / LOOK AGAIN":"INVESTIGATION CONTROLS";if(name==="journal"){openJournal();return;}if(name==="pause"){openPause();return;}if(name==="wait"){const before=run.state.notes.length;run.wait();const newEvidence=run.state.notes.length>before;status(newEvidence?"Something changed while you were not looking. Check the journal.":"You wait. Nothing changes in the room.");beep(newEvidence?310:260,newEvidence?.2:.15);updateUI();if(run.state.evidence.length>=6&&run.state.doorUnlocked&&!run.state.ending)setTimeout(showEnding,450);return;}mode=name;$("#objectActions").innerHTML="";status(name==="observe"?"Observation mode: select an object.":"Interaction mode: select an object.");}
class RoomScene extends Phaser.Scene {
 constructor(){super("RoomScene");}
 preload(){this.load.svg("chamber","./assets/chamber.svg",{width:720,height:960});}
 create(){
  scene=this;this.selectedId=null;this.drawRoom();
  this.input.on("pointerdown",p=>{
   const activeHotspots=hotspots.map(h=>h.id==="chair"&&run.state.chairMoved?{...h,x:240,y:315,w:70,h:70}:h);
   const hit=activeHotspots.find(h=>p.x>=h.x&&p.x<=h.x+h.w&&p.y>=h.y&&p.y<=h.y+h.h);
   if(hit){
    showInspector(hit.id);
   }
  });
 }
 drawRoom(){
  this.children.removeAll(true);
  this.add.image(180,240,"chamber").setDisplaySize(360,480);
  const g=this.add.graphics(),ink=0x9aff91,red=0xf05b50,green=0x4b9855;
  const clockXs=[105,180,255];
  run.state.clockStates.forEach((v,i)=>{const x=clockXs[i],y=116,a=(v%12)*Math.PI/6-Math.PI/2;g.lineStyle(2,ink,.95);g.lineBetween(x,y,x+Math.cos(a)*13,y+Math.sin(a)*13);g.lineStyle(1,red,.95);g.lineBetween(x,y,x+Math.cos(a+1.7)*18,y+Math.sin(a+1.7)*18);g.fillStyle(red,1);g.fillCircle(x,y,2);});
  if(run.state.chairMoved&&run.state.ending!=="B"){
   g.fillStyle(0x09180f,1);g.fillRect(143,322,74,80);g.lineStyle(1,green,.25);for(let i=0;i<5;i++)g.lineBetween(145,330+i*13,215,330+i*13);
   const cx=273,cy=345;g.fillStyle(0x0b1c11,1);g.lineStyle(2,ink,1);g.fillRoundedRect(cx-28,cy-17,56,28,4);g.strokeRoundedRect(cx-28,cy-17,56,28,4);g.lineBetween(cx-22,cy+8,cx-27,cy+37);g.lineBetween(cx+22,cy+8,cx+27,cy+37);g.lineStyle(1,green,.8);g.lineBetween(cx-22,cy-9,cx+22,cy-9);g.lineStyle(1,red,.55);g.lineBetween(218,353,237,361);g.lineBetween(222,347,241,355);
  }
  if(run.state.deskOpened){g.fillStyle(0x020704,1);g.fillRoundedRect(143,249,74,46,2);g.lineStyle(2,ink,1);g.strokeRoundedRect(139,255,82,39,2);g.fillStyle(0x17351e,1);g.fillRect(145,261,70,27);g.lineStyle(1,red,.9);g.lineBetween(151,267,207,267);g.lineBetween(151,273,199,273);g.fillStyle(red,1);g.fillCircle(180,282,2);}
  if(run.state.doorUnlocked&&run.state.ending!=="B"){g.fillStyle(0x061109,1);g.fillCircle(309,259,9);g.lineStyle(2,ink,1);g.strokeCircle(309,259,7);g.lineStyle(2,red,1);g.lineBetween(284,195,318,195);g.lineBetween(318,195,318,318);g.lineStyle(1,ink,.8);g.lineBetween(284,201,271,188);}
  if(run.state.ending==="B"){g.lineStyle(2,red,.9);g.strokeRect(276,194,49,125);g.lineStyle(1,red,.5);g.lineBetween(278,196,323,317);g.lineBetween(323,196,278,317);}
  if(this.selectedId){const activeHotspots=hotspots.map(h=>h.id==="chair"&&run.state.chairMoved?{...h,x:240,y:315,w:70,h:70}:h);const h=activeHotspots.find(v=>v.id===this.selectedId);if(h){const cx=h.x+h.w/2,cy=h.y+h.h/2,r=Math.max(h.w,h.h)*.55;g.lineStyle(1.5,red,.95);g.strokeCircle(cx,cy,r);g.lineStyle(1,ink,.65);g.strokeCircle(cx,cy,r+7);const tick=8;g.lineStyle(2,red,1);g.lineBetween(cx-r-tick,cy,cx-r+2,cy);g.lineBetween(cx+r-2,cy,cx+r+tick,cy);g.lineBetween(cx,cy-r-tick,cx,cy-r+2);g.lineBetween(cx,cy+r-2,cx,cy+r+tick);}}
  this.add.text(180,35,"TEST CHAMBER 01",{fontFamily:"monospace",fontSize:"9px",color:"#f05b50",letterSpacing:2}).setOrigin(.5);
  const caption=run.state.ending==="A"?"REPORT FILED · NULL OBSERVATION":(run.state.ending==="B"?"REPORT FILED · ENVIRONMENT FEEDBACK":"SIGNAL ACTIVE // AWAITING INPUT");
  this.add.text(180,466,caption,{fontFamily:"monospace",fontSize:"8px",color:"#7edb83"}).setOrigin(.5);
  this.fx=this.add.graphics();this.fx.setDepth(20);
 }
 update(time){
  if(!this.fx||!this.fx.active)return;
  const fx=this.fx;fx.clear();
  const flicker=.035+Math.sin(time*.0031)*.012+(Math.sin(time*.027)>.994?.065:0);
  fx.fillStyle(0x9cff87,flicker);fx.fillCircle(180,51,25);
  for(let i=0;i<15;i++){
   const x=22+((i*67+Math.sin(time*.00018+i*2.1)*13)%316);
   const y=76+((i*53+time*(.004+(i%3)*.001))%330);
   const alpha=.08+((Math.sin(time*.0014+i*1.7)+1)*.08);
   fx.fillStyle(0xc5ffb5,alpha);fx.fillCircle(x,y,i%4===0?1.25:.7);
  }
  if(Math.sin(time*.00113)>.997){const y=90+((time*.11)%285);fx.fillStyle(0xf05b50,.16);fx.fillRect(20,y,320,1);fx.fillStyle(0xbaffad,.12);fx.fillRect(20,y+2,320,1);}
 }
}
function createGame(){
 if(!window.Phaser){status("The drawing engine could not load. Check your connection and reload.");return;}
 const config={type:Phaser.CANVAS,parent:"stage",width:360,height:480,backgroundColor:"#020704",scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},render:{antialias:true},scene:[RoomScene]};
 new Phaser.Game(config);
}
const hotspots=[{id:"clock1",x:78,y:85,w:54,h:54},{id:"clock2",x:153,y:85,w:54,h:54},{id:"clock3",x:228,y:85,w:54,h:54},{id:"desk",x:105,y:220,w:150,h:120},{id:"chair",x:135,y:355,w:90,h:65},{id:"door",x:275,y:195,w:52,h:120},{id:"notebook",x:45,y:415,w:100,h:38}];
document.querySelectorAll("#sceneHotspots button[data-object]").forEach(button=>button.addEventListener("click",()=>showInspector(button.dataset.object)));
$("#startBtn").onclick=()=>{intro.classList.add("hidden");game.classList.remove("hidden");run=Investigation.load();createGame();updateUI();status(run.state.cycle?"Your previous notes have been recovered.":"The room is still. Begin with the clocks.");startAmbience();beep(330,.12);};
document.querySelectorAll(".controls button").forEach(b=>b.onclick=()=>action(b.dataset.action));
$("#closeInspector").onclick=()=>{$("#objectName").textContent="FIELD NOTES";$("#objectText").textContent="Tap an object in the room to examine it.";$("#objectActions").innerHTML="";$("#sceneHint").textContent="SELECT AN OBJECT TO INSPECT";if(scene){scene.selectedId=null;scene.drawRoom();}};
$("#modalClose").onclick=()=>modal.classList.add("hidden");
$("#soundBtn").onclick=()=>{audioOn=!audioOn;$("#soundBtn").textContent="◖ AUDIO: "+(audioOn?"ON":"OFF");$("#soundBtn").setAttribute("aria-pressed",String(audioOn));if(audioOn)startAmbience();else if(ctx&&ambience)ambience.master.gain.setTargetAtTime(.0001,ctx.currentTime,.12);};
document.addEventListener("keydown",event=>{
 if(event.key==="Escape"){if(!modal.classList.contains("hidden"))modal.classList.add("hidden");return;}
 if(modal.classList.contains("hidden")&&game.classList.contains("hidden")===false&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)){
  const actions=["observe","interact","wait","journal","pause"],index=Number(event.key)-1;
  if(index>=0&&index<actions.length)action(actions[index]);
 }
});
try{const saved=JSON.parse(localStorage.getItem("null-test-save")||"null");if(saved&&(saved.cycle>0||(saved.evidence&&saved.evidence.length>0)))$("#startBtn").innerHTML='<span class="btn-icon">↻</span><span>RESUME INVESTIGATION</span><span class="btn-arrow">↗</span>';}catch(error){}
if("serviceWorker" in navigator && location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));