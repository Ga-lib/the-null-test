import {Investigation} from "./systems.js";
const $=s=>document.querySelector(s);
const intro=$("#intro"),game=$("#game"),modal=$("#modal"),modalContent=$("#modalContent");
let run=new Investigation(),selected="clock1",mode="observe",scene=null,audioOn=true,ctx=null;
const labels={clock1:"CLOCK A",clock2:"CLOCK B",clock3:"CLOCK C",chair:"CHAIR",desk:"DESK",door:"LOCKED DOOR",notebook:"FIELD NOTEBOOK"};
const status=t=>$("#statusText").textContent=t;
function beep(freq=440,duration=.06){if(!audioOn)return;try{ctx ||= new (window.AudioContext||window.webkitAudioContext)();const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=freq;o.type="sine";g.gain.value=.025;o.connect(g);g.connect(ctx.destination);o.start();g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+duration);o.stop(ctx.currentTime+duration);}catch(e){}}
function updateUI(){const s=run.state;$("#cycleLabel").textContent="CYCLE "+String(s.cycle).padStart(2,"0");$("#evidenceCount").textContent="EVIDENCE "+s.evidence.length+"/6";if(scene)scene.drawRoom();}
function showInspector(id){selected=id;$("#objectName").textContent=labels[id]||"FIELD NOTES";$("#objectText").textContent=run.inspect(id);$("#objectActions").innerHTML="";$("#objectActions").className="action-row";const actions=[];
 if(id==="desk"&&run.state.chairMoved&&!run.state.deskOpened)actions.push(["EXAMINE DRAWER",()=>{run.state.deskOpened=true;run.addEvidence("desk-record","A carbon copy describes an observer absent from the staff register.");showInspector("desk");updateUI();}]);
 if(id==="door"&&run.state.evidence.length>=3&&!run.state.doorUnlocked)actions.push(["TEST THE LOCK",()=>{run.state.doorUnlocked=true;run.addEvidence("door-response","The lock releases after the room's unattended changes are documented.");showInspector("door");updateUI();}]);
 if(id==="notebook")actions.push(["OPEN JOURNAL",openJournal]);
 for(const [label,fn] of actions){const b=document.createElement("button");b.className="choice-btn";b.textContent=label;b.onclick=fn;$("#objectActions").append(b);}
 updateUI();beep(540);
}
function openJournal(){const s=run.state;modalContent.innerHTML='<p class="eyebrow">ARCHIVE 09 / PERSONAL RECORD</p><h2>Investigation journal</h2><p>Cycle '+s.cycle+' · '+s.evidence.length+' pieces of evidence recorded.</p><div id="entries"></div><h3 style="font:16px Special Elite">Your hypothesis</h3><textarea id="hypothesis" class="hypothesis" placeholder="What changes when you stop observing?"></textarea><button id="saveHypothesis" class="primary-btn">SAVE FIELD NOTE</button><p class="micro">A hypothesis is not evidence. Keep testing.</p>';
 const entries=$("#entries");if(!s.notes.length)entries.innerHTML='<p>No evidence recorded yet. Observe, wait, and compare.</p>';else s.notes.forEach((n,i)=>{const d=document.createElement("div");d.className="note-entry";d.innerHTML='<b>ENTRY '+String(i+1).padStart(2,"0")+' · CYCLE '+n.cycle+'</b><p>'+n.text+'</p>';entries.append(d);});
 $("#hypothesis").value=s.hypothesis||"";$("#saveHypothesis").onclick=()=>{s.hypothesis=$("#hypothesis").value;run.save();$("#saveHypothesis").textContent="NOTE SAVED";beep(620);};modal.classList.remove("hidden");}
function openPause(){modalContent.innerHTML='<p class="eyebrow">CASE 001</p><h2>Investigation paused</h2><p>Your progress is saved on this device.</p><button class="choice-btn" id="resume">RETURN TO ROOM</button><button class="choice-btn" id="reset">ERASE CASE FILE AND RESTART</button>';modal.classList.remove("hidden");$("#resume").onclick=()=>modal.classList.add("hidden");$("#reset").onclick=()=>{if(confirm("Erase this investigation from this device?")){localStorage.removeItem("null-test-save");run=new Investigation();modal.classList.add("hidden");updateUI();status("A new investigation begins.");}};}
function showEnding(){modalContent.innerHTML='<p class="eyebrow">ARCHIVE 09 / FINAL ENTRY</p><h2>The room was not empty.</h2><p>The clocks did not measure time. They measured attention. The chair moved when nobody watched. The desk opened only after you learned to leave the room alone.</p><p>Two interpretations remain possible. Choose the one your evidence supports.</p><button class="choice-btn" id="endingA">A · The facility tested whether an observer could detect absence.</button><button class="choice-btn" id="endingB">B · The room learned to imitate the behavior of an observer.</button><p id="endingResult"></p>';modal.classList.remove("hidden");["endingA","endingB"].forEach((id,i)=>{$("#"+id).onclick=()=>{run.state.ending=i?"B":"A";run.addEvidence("final-interpretation",i?"You concluded that the room learned the observer.":"You concluded that the experiment measured absence.");run.save();$("#endingResult").textContent=i?"You believe the room adapted to being watched. The final report is filed as: SUBJECT / ENVIRONMENT FEEDBACK.":"You believe the facility measured the observer's ability to notice absence. The final report is filed as: NULL OBSERVATION.";const b=document.createElement("button");b.className="primary-btn";b.textContent="CLOSE CASE";b.onclick=()=>{modal.classList.add("hidden");status("CASE 001 COMPLETE · Your interpretation is saved.");};$("#endingResult").append(b);};});}
function action(name){document.querySelectorAll(".controls button").forEach(b=>b.classList.toggle("active",b.dataset.action===name));if(name==="journal"){openJournal();return;}if(name==="pause"){openPause();return;}if(name==="wait"){run.wait();status("You wait. The room continues without you.");beep(260,.15);updateUI();if(run.state.evidence.length>=4&&run.state.doorUnlocked&&!run.state.ending)setTimeout(showEnding,450);return;}mode=name;status(name==="observe"?"Observation mode: select an object.":"Interaction mode: select an object.");}
class RoomScene extends Phaser.Scene {
 constructor(){super("RoomScene");}
 create(){
  scene=this;this.drawRoom();
  this.input.on("pointerdown",p=>{
   const hit=hotspots.find(h=>p.x>=h.x&&p.x<=h.x+h.w&&p.y>=h.y&&p.y<=h.y+h.h);
   if(hit){
    if(mode==="interact"&&hit.id==="door"&&run.state.evidence.length>=3){run.state.doorUnlocked=true;run.addEvidence("door-response","The lock releases after the unattended changes are documented.");run.save();}
    showInspector(hit.id);
   }
  });
 }
 drawRoom(){
  this.children.removeAll(true);
  const g=this.add.graphics();g.fillStyle(0xe2dac7,1);g.fillRect(0,0,360,480);
  g.lineStyle(2,0x39372f,.9);g.strokeRect(14,14,332,452);g.lineStyle(1,0x8f8774,.65);
  for(let i=0;i<18;i++)g.lineBetween(20+i*18,20,20+i*18,460);
  g.lineStyle(2,0x39372f,1);g.strokeRect(38,55,284,350);g.lineStyle(1,0x8f8774,1);g.strokeRect(48,65,264,330);
  const drawClock=(x,y,n)=>{g.lineStyle(2,0x39372f,1);g.fillStyle(0xeee7d6,1);g.fillCircle(x,y,25);g.strokeCircle(x,y,25);g.lineStyle(1,0x8f8774,1);for(let k=0;k<12;k++){const a=k*Math.PI/6-Math.PI/2;g.lineBetween(x+Math.cos(a)*19,y+Math.sin(a)*19,x+Math.cos(a)*22,y+Math.sin(a)*22);}const value=n==="B"?run.state.clockStates[1]:(n==="A"?2:8);const a=value*Math.PI/6-Math.PI/2;g.lineStyle(2,0x39372f,1);g.lineBetween(x,y,x+Math.cos(a)*16,y+Math.sin(a)*16);g.fillStyle(0x8d3b32,1);g.fillCircle(x,y,2);this.add.text(x,y+31,"CLOCK "+n,{fontFamily:"monospace",fontSize:"8px",color:"#514b3e"}).setOrigin(.5);};
  drawClock(105,112,"A");drawClock(180,112,"B");drawClock(255,112,"C");
  g.lineStyle(2,0x39372f,1);g.strokeRect(112,232,136,68);g.lineBetween(112,251,248,251);g.strokeRect(158,270,44,26);g.strokeRect(155,313,50,22);g.lineBetween(160,335,155,360);g.lineBetween(200,335,205,360);
  g.strokeRect(145,370,70,15);g.lineBetween(145,385,140,405);g.lineBetween(215,385,220,405);
  g.strokeRect(284,205,34,100);g.lineBetween(290,212,312,212);g.lineStyle(2,0x8d3b32,1);g.strokeCircle(305,258,3);
  g.lineStyle(1,0x8d3b32,.8);g.strokeRect(55,425,80,22);this.add.text(95,436,"FIELD LOG",{fontFamily:"monospace",fontSize:"8px",color:"#8d3b32"}).setOrigin(.5);
  if(run.state.chairMoved){g.lineStyle(2,0x8d3b32,.8);g.strokeRect(255,330,42,20);g.lineBetween(255,350,250,365);g.lineBetween(297,350,302,365);}
  if(run.state.doorUnlocked){g.lineStyle(2,0x8d3b32,1);g.lineBetween(284,205,318,205);g.lineBetween(318,205,318,305);}
  this.add.text(180,35,"OBSERVATION ROOM 01",{fontFamily:"monospace",fontSize:"9px",color:"#8d3b32"}).setOrigin(.5);
  this.add.text(180,448,"TAP AN OBJECT TO EXAMINE",{fontFamily:"monospace",fontSize:"8px",color:"#777264"}).setOrigin(.5);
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
$("#closeInspector").onclick=()=>{$("#objectName").textContent="FIELD NOTES";$("#objectText").textContent="Select an object in the room to begin." ;$("#objectActions").innerHTML="";};
$("#modalClose").onclick=()=>modal.classList.add("hidden");
$("#soundBtn").onclick=()=>{audioOn=!audioOn;$("#soundBtn").textContent="SOUND: "+(audioOn?"ON":"OFF");};
if("serviceWorker" in navigator && location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));