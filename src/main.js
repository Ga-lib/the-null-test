import {Investigation} from "./systems.js";
const $=s=>document.querySelector(s);
const intro=$("#intro"),game=$("#game"),modal=$("#modal"),modalContent=$("#modalContent");
let run=new Investigation(),selected="clock1",mode="observe",scene=null,audioOn=true,ctx=null;
const labels={clock1:"CLOCK A",clock2:"CLOCK B",clock3:"CLOCK C",chair:"CHAIR",desk:"DESK",door:"LOCKED DOOR",notebook:"FIELD NOTEBOOK"};
const status=t=>$("#statusText").textContent=t;
function beep(freq=440,duration=.06){if(!audioOn)return;try{ctx ||= new (window.AudioContext||window.webkitAudioContext)();const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=freq;o.type="sine";g.gain.value=.025;o.connect(g);g.connect(ctx.destination);o.start();g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+duration);o.stop(ctx.currentTime+duration);}catch(e){}}
function updateUI(){const s=run.state;$("#cycleLabel").textContent=String(s.cycle).padStart(2,"0");$("#evidenceCount").textContent=String(s.evidence.length).padStart(2,"0")+" / 07";if(scene)scene.drawRoom();}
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
  const g=this.add.graphics();
  const ink=0x8edb8c, faded=0x3f8c4d, red=0xf05b50, paper=0x061009, light=0x0c1b10;
  // Paper and irregular pencil frame.
  g.fillStyle(paper,1);g.fillRect(0,0,360,480);
  g.lineStyle(1,0x367444,.45);
  for(let i=0;i<34;i++){
   const x=18+(i*47)%326,y=24+(i*83)%430;
   g.lineBetween(x,y,x+3+(i%4),y-2+(i%3));
  }
  g.lineStyle(2,ink,.9);g.strokeRect(14,14,332,452);
  g.lineStyle(1,faded,.7);g.strokeRect(18,18,324,444);
  // Wall boards and floor perspective.
  g.lineStyle(1,faded,.34);
  for(let i=0;i<16;i++){const x=25+i*20;g.lineBetween(x,22,x-2,190);}
  for(let i=0;i<8;i++){const y=408+i*7;g.lineBetween(22,y,338,y+((i%2)?1:-1));}
  g.lineStyle(2,ink,.9);g.strokeRect(38,55,284,350);
  g.lineStyle(1,faded,.8);g.strokeRect(48,65,264,330);
  g.lineStyle(1,ink,.45);g.lineBetween(48,190,312,190);g.lineBetween(48,410,312,410);
  // Clock frames, scratched glass and hands.
  const drawClock=(x,y,n)=>{
   g.lineStyle(2,ink,1);g.fillStyle(light,1);g.fillCircle(x,y,26);g.strokeCircle(x,y,26);
   g.lineStyle(1,faded,.8);g.strokeCircle(x+1,y-1,23);
   for(let k=0;k<12;k++){
    const a=k*Math.PI/6-Math.PI/2;
    g.lineBetween(x+Math.cos(a)*18,y+Math.sin(a)*18,x+Math.cos(a)*22,y+Math.sin(a)*22);
   }
   const value=run.state.ending==="A"?2:(n==="B"?run.state.clockStates[1]:(n==="A"?2:8));
   const a=value*Math.PI/6-Math.PI/2;
   g.lineStyle(2,ink,1);g.lineBetween(x,y,x+Math.cos(a)*16,y+Math.sin(a)*16);
   g.lineStyle(1,red,.9);g.lineBetween(x,y,x+Math.cos(a+1.7)*10,y+Math.sin(a+1.7)*10);
   g.fillStyle(red,1);g.fillCircle(x,y,2);
   g.lineStyle(1,faded,.35);g.lineBetween(x-13,y-17,x-8,y-20);g.lineBetween(x+13,y+17,x+17,y+14);
   this.add.text(x,y+34,"CLOCK "+n,{fontFamily:"monospace",fontSize:"8px",color:"#8edb8c"}).setOrigin(.5);
  };
  drawClock(105,112,"A");drawClock(180,112,"B");drawClock(255,112,"C");
  // Desk with a visible drawer seam and worn edges.
  g.lineStyle(2,ink,1);g.fillStyle(0x102718,1);g.fillRoundedRect(104,224,152,76,2);g.strokeRoundedRect(104,224,152,76,2);
  g.lineStyle(1,faded,.8);g.lineBetween(108,247,252,247);g.strokeRect(158,263,44,27);
  g.lineStyle(1,red,.75);g.strokeCircle(180,275,2);
  g.lineStyle(1,faded,.55);for(let i=0;i<5;i++)g.lineBetween(113+i*7,229,110+i*7,239);
  // Chair exists in one place only; its new position is a state change, not a duplicate.
  const chairMoved=run.state.ending==="B"?false:run.state.chairMoved;
  const cx=chairMoved?273:180,cy=chairMoved?345:346;
  g.lineStyle(2,ink,1);g.fillStyle(0x0c2112,1);g.fillRoundedRect(cx-27,cy-17,54,13,1);g.strokeRoundedRect(cx-27,cy-17,54,13,1);
  g.lineStyle(2,ink,1);g.lineBetween(cx-22,cy-4,cx-26,cy+25);g.lineBetween(cx+22,cy-4,cx+26,cy+25);
  g.lineStyle(1,faded,.8);g.lineBetween(cx-19,cy+3,cx+19,cy+3);
  // Door, label, and the red seal that changes when unlocked.
  g.lineStyle(2,ink,1);g.fillStyle(0x102718,1);g.fillRect(284,205,34,100);g.strokeRect(284,205,34,100);
  g.lineStyle(1,faded,.8);g.strokeRect(289,210,24,90);g.lineBetween(290,218,312,218);
  g.lineStyle(2,red,1);g.strokeCircle(305,258,4);
  if(run.state.doorUnlocked&&run.state.ending!=="B"){g.lineStyle(2,red,1);g.lineBetween(284,205,318,205);g.lineBetween(318,205,318,305);g.lineStyle(1,red,.7);g.lineBetween(287,210,270,195);}
  // Field notebook.
  g.lineStyle(2,red,.9);g.fillStyle(0x0c2112,1);g.fillRoundedRect(54,422,84,27,2);g.strokeRoundedRect(54,422,84,27,2);
  g.lineStyle(1,ink,.7);g.lineBetween(63,426,63,445);g.lineBetween(69,429,129,429);g.lineBetween(69,435,121,435);
  this.add.text(96,454,"FIELD LOG",{fontFamily:"monospace",fontSize:"8px",color:"#f05b50"}).setOrigin(.5);
  this.add.text(180,35,"TEST CHAMBER 01",{fontFamily:"monospace",fontSize:"9px",color:"#f05b50"}).setOrigin(.5);
  const roomCaption=run.state.ending==="A"?"REPORT FILED · NULL OBSERVATION":(run.state.ending==="B"?"REPORT FILED · ENVIRONMENT FEEDBACK":"SIGNAL ACTIVE // AWAITING INPUT");
  this.add.text(180,466,roomCaption,{fontFamily:"monospace",fontSize:"8px",color:"#5eaa69"}).setOrigin(.5);
  if(this.selectedId){const h=hotspots.find(v=>v.id===this.selectedId);if(h){const cx=h.x+h.w/2,cy=h.y+h.h/2;g.lineStyle(1.5,red,.9);g.strokeCircle(cx,cy,Math.max(h.w,h.h)*.55);g.lineStyle(1,red,.45);g.strokeCircle(cx,cy,Math.max(h.w,h.h)*.68);}}
 }
}
function createGame(){
 if(!window.Phaser){status("The drawing engine could not load. Check your connection and reload.");return;}
 const config={type:Phaser.CANVAS,parent:"stage",width:360,height:480,backgroundColor:"#e2dac7",scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},render:{antialias:true},scene:[RoomScene]};
 new Phaser.Game(config);
}
const hotspots=[{id:"clock1",x:78,y:85,w:54,h:54},{id:"clock2",x:153,y:85,w:54,h:54},{id:"clock3",x:228,y:85,w:54,h:54},{id:"desk",x:105,y:220,w:150,h:120},{id:"chair",x:135,y:355,w:90,h:65},{id:"door",x:275,y:195,w:52,h:120},{id:"notebook",x:45,y:415,w:100,h:38}];
$("#startBtn").onclick=()=>{intro.classList.add("hidden");game.classList.remove("hidden");run=Investigation.load();createGame();updateUI();status(run.state.cycle?"Your previous notes have been recovered.":"The room is still. Begin with the clocks.");beep(330,.12);};
document.querySelectorAll(".controls button").forEach(b=>b.onclick=()=>action(b.dataset.action));
$("#closeInspector").onclick=()=>{$("#objectName").textContent="FIELD NOTES";$("#objectText").textContent="Tap an object in the room to examine it.";$("#objectActions").innerHTML="";$("#sceneHint").textContent="SELECT AN OBJECT TO INSPECT";if(scene){scene.selectedId=null;scene.drawRoom();}};
$("#modalClose").onclick=()=>modal.classList.add("hidden");
$("#soundBtn").onclick=()=>{audioOn=!audioOn;$("#soundBtn").textContent="SOUND: "+(audioOn?"ON":"OFF");};
try{const saved=JSON.parse(localStorage.getItem("null-test-save")||"null");if(saved&&(saved.cycle>0||(saved.evidence&&saved.evidence.length>0)))$("#startBtn").innerHTML="RESUME INVESTIGATION <span>↗</span>";}catch(error){}
if("serviceWorker" in navigator && location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));