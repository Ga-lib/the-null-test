import {Investigation, FINAL_EPILOGUES} from "./systems.js";
const $=s=>document.querySelector(s);
const intro=$("#intro"),game=$("#game"),modal=$("#modal"),modalContent=$("#modalContent");
let run=new Investigation(),selected="clock1",mode="observe",scene=null,audioOn=true,ctx=null,ambience=null,activeChapter=1;
const labels={clock1:"CLOCK A",clock2:"CLOCK B",clock3:"CLOCK C",chair:"CHAIR",desk:"DESK",door:"LOCKED DOOR",notebook:"FIELD NOTEBOOK",monitorA:"MONITOR A",monitorB:"MONITOR B",recorder:"TAPE RECORDER",cabinet:"FILE 00 CABINET",mirror:"MIRROR",archiveDoor:"ARCHIVE EXIT",interviewChair:"SUBJECT CHAIR",speaker:"WALL SPEAKER",terminal:"INTERVIEW TERMINAL",glass:"ONE-WAY GLASS",interviewDoor:"INTERVIEW EXIT",console:"SIGNAL CONSOLE",reel:"REEL DECK",receiver:"RECEIVER",wall:"ACOUSTIC WALL",hatch:"FLOOR HATCH"};
const status=t=>$("#statusText").textContent=t;
function audioContext(){ctx ||= new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==="suspended")ctx.resume();return ctx;}
function startAmbience(){if(!audioOn)return;try{const ac=audioContext();if(ambience){ambience.master.gain.setTargetAtTime(.014,ac.currentTime,.35);return;}const master=ac.createGain();master.gain.value=.014;master.connect(ac.destination);const low=ac.createOscillator(),high=ac.createOscillator(),lg=ac.createGain(),hg=ac.createGain();low.type="sine";low.frequency.value=48;high.type="triangle";high.frequency.value=72.4;lg.gain.value=.72;hg.gain.value=.12;low.connect(lg);high.connect(hg);lg.connect(master);hg.connect(master);low.start();high.start();ambience={master,low,high};}catch(e){}}
function beep(freq=440,duration=.06){if(!audioOn)return;try{const ac=audioContext(),o=ac.createOscillator(),g=ac.createGain();o.frequency.value=freq;o.type="sine";g.gain.value=.025;o.connect(g);g.connect(ac.destination);o.start();g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+duration);o.stop(ac.currentTime+duration);}catch(e){}}
function renderHotspots(){
 const layer=$("#sceneHotspots");if(!layer)return;
 const positions=activeChapter===1?{clock1:[78,85,54,54],clock2:[153,85,54,54],clock3:[228,85,54,54],desk:[105,220,150,120],chair:run.state.chairMoved?[240,315,70,70]:[135,355,90,65],door:[275,195,52,120],notebook:[45,415,100,38]}:activeChapter===2?{monitorA:[35,90,125,92],monitorB:[200,90,125,92],recorder:[45,230,90,82],cabinet:[145,235,95,110],mirror:[255,230,75,115],archiveDoor:[135,375,90,80]}:activeChapter===3?{interviewChair:[130,205,100,120],speaker:[250,226,82,90],terminal:[28,223,82,92],glass:[36,77,288,121],interviewDoor:[133,376,94,78]}:{console:[25,205,90,90],reel:[132,205,95,85],receiver:[245,205,85,90],wall:[25,65,310,115],hatch:[130,365,100,90]};
 layer.querySelectorAll("button[data-object]").forEach(button=>{
  const rect=positions[button.dataset.object];if(!rect){button.hidden=true;return;}button.hidden=false;const [x,y,w,h]=rect;
  button.style.left=(x/360*100)+"%";button.style.top=(y/480*100)+"%";
  button.style.width=(w/360*100)+"%";button.style.height=(h/480*100)+"%";
 });
}
function updateUI(){const s=run.state,cycle=activeChapter===1?s.cycle:activeChapter===2?s.archiveCycle:activeChapter===3?s.interviewCycle:s.transmissionCycle,count=activeChapter===1?s.evidence.length:activeChapter===2?s.archiveEvidence.length:activeChapter===3?s.interviewEvidence.length:s.transmissionEvidence.length;$("#cycleLabel").textContent=String(cycle).padStart(2,"0");$("#evidenceCount").textContent=String(count).padStart(2,"0")+" / 07";$("#hudChapter").textContent=activeChapter===1?"TEST CHAMBER":activeChapter===2?"MEMORY ARCHIVE":activeChapter===3?"SUBJECT INTERVIEW":"CARRIER ROOM";$("#hudCamera").textContent=activeChapter===1?"CAMERA 01 / LIVE FEED":activeChapter===2?"CAMERAS 04–05 / LIVE FEED":activeChapter===3?"CAMERA 09 / SUBJECT FEED":"CAMERA 00 / CARRIER FEED";renderHotspots();if(scene)scene.drawRoom();}
function showInspector(id){selected=id;if(scene){scene.selectedId=id;scene.drawRoom();}$("#sceneHint").textContent=(labels[id]||"OBJECT")+" / SELECTED";$("#objectName").textContent=labels[id]||"FIELD NOTES";$("#objectText").textContent=activeChapter===1?(mode==="observe"?run.inspect(id):run.describe(id)):activeChapter===2?((mode==="observe"||id==="monitorA"||id==="monitorB")?run.observeArchive(id):run.describeArchive(id)):activeChapter===3?((mode==="observe"||id==="terminal"||id==="glass")?run.observeInterview(id):run.describeInterview(id)):((mode==="observe")?run.observeTransmission(id):run.describeTransmission(id));$("#objectActions").innerHTML="";$("#objectActions").className="action-row";const actions=[];
 if(mode==="interact"&&id==="desk"&&run.state.chairMoved&&!run.state.deskOpened)actions.push(["EXAMINE DRAWER",()=>{const result=run.openDesk();showInspector("desk");status(result.message);updateUI();}]);
 if(mode==="interact"&&id==="door"&&run.state.deskOpened&&run.state.evidence.length>=4&&!run.state.doorUnlocked)actions.push(["TEST THE LOCK",()=>{const result=run.unlockDoor();showInspector("door");status(result.message);updateUI();}]);
 if(activeChapter===1&&mode==="interact"&&id==="notebook")actions.push(["OPEN JOURNAL",openJournal]);
 if(activeChapter===2&&mode==="interact"&&id==="recorder"&&!run.state.archiveTapePlayed)actions.push(["PLAY CASSETTE",()=>{const r=run.playArchiveTape();showInspector("recorder");status(r.message);updateUI();}]);
 if(activeChapter===2&&mode==="interact"&&id==="cabinet"&&!run.state.archiveFileDecoded)actions.push(["DECODE FILE 00",()=>{const r=run.decodeArchiveFile();showInspector("cabinet");status(r.message);updateUI();}]);
 if(activeChapter===2&&mode==="interact"&&id==="archiveDoor"&&!run.state.archiveDoorUnlocked)actions.push(["TEST MAGNETIC LOCK",()=>{const r=run.unlockArchiveDoor();showInspector("archiveDoor");status(r.message);updateUI();if(r.ok&&run.state.archiveEvidence.length>=4)setTimeout(showArchiveEnding,450);}]);
 if(activeChapter===2&&id==="mirror"&&mode==="observe"&&run.state.archiveEnding&&run.state.archiveEvidence.includes("mirror-memory"))actions.push(["FOLLOW THE REFLECTION",continueToInterview]);
 if(activeChapter===3&&mode==="interact"&&id==="speaker"&&!run.state.interviewTapePlayed)actions.push(["PLAY SUBJECT RECORDING",()=>{const r=run.playInterviewTape();showInspector("speaker");status(r.message);updateUI();}]);
 if(activeChapter===3&&mode==="interact"&&id==="terminal"&&!run.state.interviewTranscriptDecoded)actions.push(["DECODE SESSION 00",()=>{const r=run.decodeInterviewTranscript();showInspector("terminal");status(r.message);updateUI();}]);
 if(activeChapter===3&&mode==="interact"&&id==="interviewDoor"&&!run.state.interviewDoorUnlocked)actions.push(["UNLOCK INTERVIEW EXIT",()=>{const r=run.unlockInterviewDoor();showInspector("interviewDoor");status(r.message);updateUI();if(r.ok)setTimeout(showInterviewEnding,450);}]);
 if(activeChapter===4&&mode==="interact"&&id==="reel"&&!run.state.transmissionTapePlayed)actions.push(["PLAY CARRIER REEL",()=>{const r=run.playTransmissionTape();showInspector("reel");status(r.message);updateUI();}]);
 if(activeChapter===4&&mode==="interact"&&id==="console"&&!run.state.transmissionDecoded)actions.push(["DECODE CARRIER",()=>{const r=run.decodeTransmission();showInspector("console");status(r.message);updateUI();}]);
 if(activeChapter===4&&mode==="interact"&&id==="hatch"&&!run.state.transmissionDoorUnlocked)actions.push(["OPEN FLOOR HATCH",()=>{const r=run.unlockTransmissionDoor();showInspector("hatch");status(r.message);updateUI();if(r.ok)setTimeout(showTransmissionEnding,450);}]);
 for(const [label,fn] of actions){const b=document.createElement("button");b.className="choice-btn";b.textContent=label;b.onclick=fn;$("#objectActions").append(b);}
 if(mode==="observe")status("Observation recorded: "+(labels[id]||id)+".");
 else status(actions.length?"An action is available below.":activeChapter===3&&id==="speaker"&&run.state.interviewTapePlayed?"The subject recording has already played. Listen for the voice that continues after the power cuts.":activeChapter===3&&id==="terminal"&&run.state.interviewTranscriptDecoded?"SESSION 00 is already decoded. The subject and interviewer fields have been reversed.":"No direct action is available here. Try observing it or testing another object.");
 updateUI();beep(540);
}
function openJournal(){const s=run.state,notes=activeChapter===1?s.notes:activeChapter===2?s.archiveNotes:activeChapter===3?s.interviewNotes:s.transmissionNotes,cycle=activeChapter===1?s.cycle:activeChapter===2?s.archiveCycle:s.interviewCycle,evidence=activeChapter===1?s.evidence:activeChapter===2?s.archiveEvidence:s.interviewEvidence,hypothesis=activeChapter===1?s.hypothesis:activeChapter===2?s.archiveHypothesis:activeChapter===3?s.interviewHypothesis:s.transmissionHypothesis;modalContent.innerHTML='<p class="eyebrow">NULL RESEARCH NETWORK / FIELD RECORD</p><h2>Investigation journal</h2><p>Cycle '+cycle+' · '+evidence.length+' pieces of evidence recorded.</p><div id="entries"></div><h3 style="font:16px Special Elite">Your hypothesis</h3><textarea id="hypothesis" class="hypothesis" placeholder="Write a working theory for this investigation."></textarea><button id="saveHypothesis" class="primary-btn">SAVE FIELD NOTE</button><p class="micro">A hypothesis is not evidence. Keep testing.</p>';
 const entries=$("#entries");if(!notes.length)entries.innerHTML='<p>No evidence recorded yet. Observe, wait, and compare.</p>';else notes.forEach((n,i)=>{const d=document.createElement("div");d.className="note-entry";d.innerHTML='<b>ENTRY '+String(i+1).padStart(2,"0")+' · CYCLE '+n.cycle+'</b><p>'+n.text+'</p>';entries.append(d);});
  $("#hypothesis").value=hypothesis||"";$("#saveHypothesis").onclick=()=>{if(activeChapter===1)s.hypothesis=$("#hypothesis").value;else if(activeChapter===2)s.archiveHypothesis=$("#hypothesis").value;else if(activeChapter===3)s.interviewHypothesis=$("#hypothesis").value;else s.transmissionHypothesis=$("#hypothesis").value;run.save();$("#saveHypothesis").textContent="NOTE SAVED";beep(620);};modal.classList.remove("hidden");}
function openOriginRoom(){
 const status=run.originRoomStatus();
 if(!status.unlocked){statusMessage("ORIGIN ROOM SEALED · THREE SECRET RECORDS REQUIRED.");return;}
 const questions=[
  ["WHO SENT THE FIRST SIGNAL?","A · THE NETWORK SENT IT","B · THE SUBJECT SENT IT","The ghost session is dated before the first investigation. Its author field is blank."],
  ["WHERE DID THE MEMORY COME FROM?","A · THE ARCHIVE","B · THE ROOM","ZERO FILE contains a memory that neither archive nor chamber claims to have created."],
  ["WHO IS HOLDING THE RECEIVER?","A · THE OBSERVER","B · THE RECORD","The observer signature matches the device outside the recording." ]
 ];
 const stage=status.answers.length;
 if(status.ending){modalContent.innerHTML='<p class="eyebrow">NULL RESEARCH NETWORK / ORIGIN RECORD</p><h2>'+status.ending+'</h2><p>The three hidden records have been assembled. The file has no author, only a final line:</p><p class="micro">THE TEST WAS NOT BUILT TO FIND THE SUBJECT. IT WAS BUILT TO FIND ITS BEGINNING.</p><button class="choice-btn" id="originBack">RETURN TO CASE ARCHIVE</button>';modal.classList.remove("hidden");$("#originBack").onclick=openCaseArchive;return;}
 const q=questions[stage];
 modalContent.innerHTML='<p class="eyebrow">HIDDEN CHAPTER 05 / ORIGIN ROOM</p><h2>Who made the first record?</h2><p>'+q[3]+'</p><p class="micro">QUESTION '+(stage+1)+' / 3 · THE ANSWER WILL BECOME PART OF THE PERMANENT CASE FILE.</p><button class="choice-btn" id="originA">'+q[1]+'</button><button class="choice-btn" id="originB">'+q[2]+'</button><p id="originStatus"></p>';
 modal.classList.remove("hidden");
 ["A","B"].forEach(choice=>$("#origin"+choice).onclick=()=>{
  const result=run.answerOriginStage(stage,choice);$("#originA").disabled=true;$("#originB").disabled=true;
  $("#originStatus").textContent=result.message;
  const next=document.createElement("button");next.className="primary-btn";next.textContent=result.complete?"READ ORIGIN VERDICT":"CONTINUE";next.onclick=openOriginRoom;$("#originStatus").append(next);
 });
}
function statusMessage(message){status(message);}
function openCaseArchive(){
 const data=run.caseArchive();
 modalContent.innerHTML='<p class="eyebrow">NULL RESEARCH NETWORK / PERMANENT RECORD</p><h2>CASE ARCHIVE</h2><p>Archived runs: '+data.completedRuns.length+' · Replay index: '+data.replayCount+'</p><button class="choice-btn" id="originRoom" '+(data.unlockedSecrets.length===3?'':'disabled')+'>ENTER HIDDEN CHAPTER 05 · ORIGIN ROOM</button><h3>PREVIOUS RUNS</h3><div id="archiveRuns"></div><h3>SECRET EVIDENCE · '+data.unlockedSecrets.length+'/3</h3><div id="archiveSecrets"></div><h3>KNOWN SUBJECT OUTCOMES · 8</h3><div id="archiveOutcomes"></div><button class="choice-btn" id="archiveBack">RETURN</button>';
 const runs=$("#archiveRuns");if(!data.completedRuns.length)runs.textContent="NO COMPLETED RUNS ARCHIVED.";else data.completedRuns.slice().reverse().forEach(item=>{const p=document.createElement("p");p.textContent="RUN "+item.run+" · "+item.signature+" · "+item.finalOutcome+" · "+item.trueEnding;runs.append(p);});
 const secrets=$("#archiveSecrets");if(!data.secretNotes.length)secrets.textContent="UNRECOVERED. THE ARCHIVE IS NOT COMPLETE.";else data.secretNotes.forEach(item=>{const p=document.createElement("p");p.textContent=item.id.toUpperCase()+" — "+item.text;secrets.append(p);});
 const outcomes=$("#archiveOutcomes");data.outcomes.forEach(item=>{const p=document.createElement("p");p.textContent=item.title;outcomes.append(p);});
 modal.classList.remove("hidden");$("#originRoom").onclick=openOriginRoom;$("#archiveBack").onclick=()=>modal.classList.add("hidden");
}
function replayInvestigation(){if(!run.startReplay()){status("The full carrier report must be filed before a replay can begin.");return;}activeChapter=1;selected="clock1";mode="observe";modal.classList.add("hidden");updateUI();showInspector("clock1");status("REPLAY "+run.state.replayCount+" INITIALIZED · Previous case archived. Persistent secrets retained.");}
function exportCaseBackup(){
 const payload=run.exportBackup(),blob=new Blob([payload],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");
 a.href=url;a.download="the-null-test-case-backup.json";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 status("CASE BACKUP EXPORTED · Store the JSON file somewhere safe.");beep(620);
}
function importCaseBackup(file){
 if(!file)return;
 const reader=new FileReader();
 reader.onload=()=>{try{
  if(!confirm("Import this backup and replace the case currently stored on this device?"))return;
  const restored=Investigation.importBackup(String(reader.result||""));restored.save();run=restored;activeChapter=run.state.chapter||1;selected=activeChapter===1?"clock1":activeChapter===2?"monitorA":activeChapter===3?"glass":"reel";mode="observe";modal.classList.add("hidden");updateUI();showInspector(selected);status("CASE BACKUP RESTORED · "+(run.state.completedRuns.length)+" archived runs recovered.");beep(620);
 }catch(error){alert(error.message||"Could not restore this case backup.");}};
 reader.onerror=()=>alert("The selected backup file could not be read.");
 reader.readAsText(file);
}
function openPause(){modalContent.innerHTML='<p class="eyebrow">CASE 001</p><h2>Investigation paused</h2><p>Your progress is saved on this device.</p><button class="choice-btn" id="resume">RETURN TO ROOM</button><button class="choice-btn" id="caseArchive">OPEN CASE ARCHIVE</button><button class="choice-btn" id="exportBackup">EXPORT CASE BACKUP</button><button class="choice-btn" id="importBackup">IMPORT CASE BACKUP</button><input id="backupFile" type="file" accept="application/json,.json" hidden><p class="micro">BACKUP FILES CONTAIN YOUR CURRENT PROGRESS AND ARCHIVED ENDINGS.</p><button class="choice-btn" id="reset">ERASE CASE FILE AND RESTART</button>';modal.classList.remove("hidden");$("#resume").onclick=()=>modal.classList.add("hidden");$("#caseArchive").onclick=openCaseArchive;$("#exportBackup").onclick=exportCaseBackup;$("#importBackup").onclick=()=>$("#backupFile").click();$("#backupFile").onchange=e=>importCaseBackup(e.target.files&&e.target.files[0]);$("#reset").onclick=()=>{if(confirm("Erase this investigation from this device?")){localStorage.removeItem("null-test-save");run=new Investigation();activeChapter=1;selected="clock1";mode="observe";modal.classList.add("hidden");updateUI();showInspector("clock1");status("A new investigation begins.");}};}

function continueToInterview(){if(!run.unlockInterviewChapter()){status("The reflection has not finished revealing itself.");return;}activeChapter=3;selected="glass";$("#modal").classList.add("hidden");$("#objectName").textContent="SUBJECT RECORD";$("#objectText").textContent="A recording of an interview you do not remember attending. The glass is already occupied." ;$("#sceneHint").textContent="INTERVIEW ROOM / SUBJECT 01";updateUI();status("CHAPTER 03 UNSEALED · The reflection has been waiting for you.");}
function showEpilogue(){
 const pair=(run.state.ending||"")+(run.state.archiveEnding||"")+(run.state.interviewEnding||"");
 const epilogue=Object.values(FINAL_EPILOGUES).find(item=>item.id===run.state.epilogueId)||FINAL_EPILOGUES[pair];
 if(!epilogue)return;
 modalContent.innerHTML='<p class="eyebrow">NULL RESEARCH NETWORK / POST-SESSION RECORD</p><h2>'+epilogue.title+'</h2><div class="epilogue-scene epilogue-'+epilogue.id+'" role="img" aria-label="'+epilogue.scene+'"><div class="epilogue-art"><i></i><i></i><i></i><b></b></div><span>'+epilogue.caption+'</span></div><p>'+epilogue.reveal+'</p><p class="micro">FINAL PATH: '+pair+' / '+epilogue.id.toUpperCase()+'</p><button class="primary-btn" id="followCarrier">FOLLOW SIGNAL 00</button>';
 modal.classList.remove("hidden");
 $("#followCarrier").onclick=()=>{run.state.epilogueSeen=true;run.state.chapter=4;run.save();continueToTransmission();};
}

function continueToTransmission(){activeChapter=4;selected="reel";$("#modal").classList.add("hidden");$("#objectName").textContent="CARRIER SIGNAL";$("#objectText").textContent="The final recording has no source. Five objects remain in a room built around a receiver.";$("#sceneHint").textContent="CARRIER ROOM / SIGNAL 00";updateUI();status("CHAPTER 04 UNSEALED · THE CARRIER IS WAITING.");}
function showTransmissionEnding(){
 const inherited=(run.state.ending||"?")+(run.state.archiveEnding||"?")+(run.state.interviewEnding||"?");
 modalContent.innerHTML='<p class="eyebrow">NULL RESEARCH NETWORK / SIGNAL 00</p><h2>The room is receiving you.</h2><p>The overhead screen shows a person holding a phone. The screen is not displaying a recording. It is displaying this moment.</p><p class="micro">INHERITED CASE SIGNATURE: '+inherited+'</p><p>One final interpretation remains. Is this a message sent forward, or a message received from a future that already happened?</p><button class="choice-btn" id="signalA">A · THE FIRST MESSAGE — the facility assembled a message for a future listener.</button><button class="choice-btn" id="signalB">B · THE LAST RECEIVER — the listener was part of the record from the beginning.</button><p id="signalResult"></p>';
 modal.classList.remove("hidden");
 if(run.state.transmissionEnding){$("#signalA").disabled=true;$("#signalB").disabled=true;$("#signalResult").textContent="FINAL RECORD: "+run.state.trueEnding+" · "+run.state.trueEndingText;const archive=document.createElement("button");archive.className="choice-btn";archive.textContent="OPEN CASE ARCHIVE";archive.onclick=openCaseArchive;$("#signalResult").append(archive);const replay=document.createElement("button");replay.className="choice-btn";replay.textContent="BEGIN NEW INVESTIGATION";replay.onclick=replayInvestigation;$("#signalResult").append(replay);}
 ["signalA","signalB"].forEach((id,i)=>{$("#"+id).onclick=()=>{if(!run.chooseTransmissionEnding(i?"B":"A"))return;$("#signalA").disabled=true;$("#signalB").disabled=true;$("#signalResult").textContent=run.state.trueEnding+" · "+run.state.trueEndingText;const b=document.createElement("button");b.className="primary-btn";b.textContent="CLOSE THE CASE";b.onclick=()=>{modal.classList.add("hidden");status("SIGNAL 00 FILED · "+run.state.trueEnding);};$("#signalResult").append(b);const archive=document.createElement("button");archive.className="choice-btn";archive.textContent="OPEN CASE ARCHIVE";archive.onclick=openCaseArchive;$("#signalResult").append(archive);const replay=document.createElement("button");replay.className="choice-btn";replay.textContent="BEGIN NEW INVESTIGATION";replay.onclick=replayInvestigation;$("#signalResult").append(replay);updateUI();};});
}

function showInterviewEnding(){
 if(run.state.interviewEnding){showEpilogue();return;}
 const chamber=run.state.ending||"UNFILED",archive=run.state.archiveEnding||"UNFILED";
 const clue=chamber==="A"&&archive==="A"?"The interviewer reads the calibration sheet. The voice on the tape knows the test results before you do.":chamber==="B"&&archive==="B"?"The glass copies your posture, then changes first. Every room may have been learning to imitate you.":chamber==="A"?"The archive claims to preserve memories, but the chamber report says your observations were manufactured.":"The archive calls itself a memory engine, while the chamber report describes an adaptive room. One of those records is lying.";
 modalContent.innerHTML='<p class="eyebrow">NULL RESEARCH NETWORK / INTERVIEW 03</p><h2>The subject is still here.</h2><p>The transcript identifies you as both interviewer and interviewee. The recording knows your answers. The reflection knows which version of you entered first.</p><p>'+clue+'</p><p class="micro">INHERITED REPORTS: CHAMBER '+chamber+' / ARCHIVE '+archive+'</p><p>Only one question remains: which side of the glass is the original?</p><button class="choice-btn" id="interviewA">A · THE ORIGINAL SUBJECT — your memories were taken and reconstructed.</button><button class="choice-btn" id="interviewB">B · THE GENERATED RECORD — you are the copy, and the original is outside.</button><p id="interviewResult"></p>';
 modal.classList.remove("hidden");
 if(run.state.interviewEnding){$("#interviewA").disabled=true;$("#interviewB").disabled=true;$("#interviewResult").textContent="FINAL REPORT: "+(run.state.finalOutcome||run.state.interviewEnding);const close=document.createElement("button");close.className="primary-btn";close.textContent="CLOSE FINAL REPORT";close.onclick=()=>modal.classList.add("hidden");$("#interviewResult").append(close);}
 ["interviewA","interviewB"].forEach((id,i)=>{$("#"+id).onclick=()=>{if(!run.chooseInterviewEnding(i?"B":"A"))return;$("#interviewA").disabled=true;$("#interviewB").disabled=true;$("#interviewResult").textContent="FINAL OUTCOME: "+run.state.finalOutcome+". This result combines all three chapter decisions.";const b=document.createElement("button");b.className="primary-btn";b.textContent="REVEAL FINAL SCENE";b.onclick=showEpilogue;$("#interviewResult").append(b);updateUI();};});
}
function continueToArchive(){run.state.chapter=2;run.save();activeChapter=2;selected="monitorA";$("#modal").classList.add("hidden");$("#objectName").textContent="FIELD NOTES";$("#objectText").textContent="Two camera feeds. One recording. A file that knows what you will do.";$("#sceneHint").textContent="MEMORY ARCHIVE / SELECT A RECORD";updateUI();status("CHAPTER 02 ACTIVE · The archive contains a record of your arrival.");}
function showArchiveEnding(){
 const origin=run.state.ending==="A"?"CALIBRATION TEST / THE FACILITY MEASURED YOU":"ADAPTIVE ROOM / THE ENVIRONMENT LEARNED YOU";
 const branch=run.state.ending==="A"?"The archive operator has your clothes and your observation record. The first room may have been measuring you all along.":"The corridor shadow moves before its owner. The archive may be a copy trained on your movements.";
 modalContent.innerHTML='<p class="eyebrow">NULL RESEARCH NETWORK / ARCHIVE 02</p><h2>The memory was not yours.</h2><p>The cameras recorded the same moment from different angles, but the shadows never changed. The cassette carried your voice. FILE 00 described a decision before you made it.</p><p>'+branch+'</p><p class="micro">INHERITED CHAMBER REPORT: '+origin+'</p><button class="choice-btn" id="archiveA">A · THE MEMORY ENGINE — the network stores and replays real memories.</button><button class="choice-btn" id="archiveB">B · THE FALSE RECORD — the network manufactures memories to make its history believable.</button><p id="archiveResult"></p>';
 modal.classList.remove("hidden");
 if(run.state.archiveEnding){$("#archiveA").disabled=true;$("#archiveB").disabled=true;$("#archiveResult").textContent="ARCHIVE REPORT ALREADY FILED: "+run.state.archiveEnding;}
 ["archiveA","archiveB"].forEach((id,i)=>{$("#"+id).onclick=()=>{if(!run.chooseArchiveEnding(i?"B":"A"))return;$("#archiveA").disabled=true;$("#archiveB").disabled=true;$("#archiveResult").textContent=i?"REPORT FILED: THE RECORD IS FABRICATED. The archive writes memories into the gaps.":"REPORT FILED: THE MEMORY ENGINE IS REAL. The archive preserves what observers cannot carry.";const b=document.createElement("button");b.className="primary-btn";b.textContent=run.state.archiveEvidence.includes("mirror-memory")?"CONTINUE TO INTERVIEW 03":"CLOSE ARCHIVE REPORT";b.onclick=run.state.archiveEvidence.includes("mirror-memory")?continueToInterview:()=>{modal.classList.add("hidden");status("CHAPTER 02 COMPLETE · Archive interpretation saved.");};$("#archiveResult").append(b);updateUI();};});
 if(run.state.archiveEnding){const close=document.createElement("button");close.className="primary-btn";close.textContent=run.state.archiveEvidence.includes("mirror-memory")?"CONTINUE TO INTERVIEW 03":"CLOSE ARCHIVE REPORT";close.onclick=run.state.archiveEvidence.includes("mirror-memory")?continueToInterview:()=>modal.classList.add("hidden");$("#archiveResult").append(close);}
}
function showEnding(){
 modalContent.innerHTML='<p class="eyebrow">ARCHIVE 09 / FINAL ENTRY</p><h2>The room was not empty.</h2><p>The clocks changed when left alone. The chair moved without leaving a mark. The drawer contained a report from a date eleven years after the facility closed.</p><p>Then you looked again. Someone had written beneath the report: YOU WERE NOT THE FIRST TO OPEN THIS.</p><p>Two explanations fit the evidence. Neither explains who wrote the second line.</p><button class="choice-btn" id="endingA">A · THE FACILITY TEST — the room is a controlled experiment designed to measure an observer.</button><button class="choice-btn" id="endingB">B · THE ADAPTIVE ROOM — something inside learned to imitate the observer.</button><p id="finalHypothesis"></p><p id="endingResult"></p>';
 modal.classList.remove("hidden");
 $("#finalHypothesis").textContent=run.state.hypothesis?"YOUR HYPOTHESIS: "+run.state.hypothesis:"NO HYPOTHESIS WAS FILED.";
 if(run.state.ending){$("#endingA").disabled=true;$("#endingB").disabled=true;$("#endingResult").textContent="Your report is already filed as interpretation "+run.state.ending+".";const next=document.createElement("button");next.className="primary-btn";next.textContent="CONTINUE TO MEMORY ARCHIVE 02";next.onclick=continueToArchive;$("#endingResult").append(next);}
 ["endingA","endingB"].forEach((id,i)=>{$("#"+id).onclick=()=>{
  if(!run.chooseEnding(i?"B":"A"))return;
  $("#endingA").disabled=true;$("#endingB").disabled=true;updateUI();
  $("#endingResult").textContent=i?"REPORT FILED: SUBJECT / ENVIRONMENT FEEDBACK. The room may have learned the shape of your attention.":"REPORT FILED: NULL OBSERVATION. The facility may have measured what an observer fails to notice.";
  const b=document.createElement("button");b.className="primary-btn";b.textContent="CONTINUE TO MEMORY ARCHIVE 02";b.onclick=continueToArchive;$("#endingResult").append(b);
 }});
}
function action(name){document.querySelectorAll(".controls button").forEach(b=>b.classList.toggle("active",b.dataset.action===name));$("#sceneHint").textContent=name==="observe"?"TAP AN OBJECT TO INSPECT":name==="interact"?"TAP AN OBJECT TO INTERACT":name==="wait"?"TIME ADVANCED / LOOK AGAIN":"INVESTIGATION CONTROLS";if(name==="journal"){openJournal();return;}if(name==="pause"){openPause();return;}if(name==="wait"){const before=activeChapter===1?run.state.notes.length:activeChapter===2?run.state.archiveNotes.length:activeChapter===3?run.state.interviewNotes.length:run.state.transmissionNotes.length;if(activeChapter===1)run.wait();else if(activeChapter===2)run.waitArchive();else if(activeChapter===3)run.waitInterview();else run.waitTransmission();const after=activeChapter===1?run.state.notes.length:activeChapter===2?run.state.archiveNotes.length:activeChapter===3?run.state.interviewNotes.length:run.state.transmissionNotes.length;const newEvidence=after>before;status(newEvidence?"Something changed while you were not looking. Check the journal.":"You wait. Nothing changes in the room.");beep(newEvidence?310:260,newEvidence?.2:.15);updateUI();if(activeChapter===1&&run.state.evidence.length>=6&&run.state.doorUnlocked&&!run.state.ending)setTimeout(showEnding,450);if(activeChapter===2&&run.state.archiveEvidence.length>=4&&run.state.archiveDoorUnlocked&&!run.state.archiveEnding)setTimeout(showArchiveEnding,450);if(activeChapter===3&&run.state.interviewEvidence.length>=4&&run.state.interviewDoorUnlocked&&!run.state.interviewEnding)setTimeout(showInterviewEnding,450);if(activeChapter===4&&run.state.transmissionEvidence.length>=4&&run.state.transmissionDoorUnlocked&&!run.state.transmissionEnding)setTimeout(showTransmissionEnding,450);return;}mode=name;$("#objectActions").innerHTML="";status(name==="observe"?"Observation mode: select an object.":"Interaction mode: select an object.");}
class RoomScene extends Phaser.Scene {
 constructor(){super("RoomScene");}
 preload(){this.load.svg("chamber","./assets/chamber.svg",{width:720,height:960});this.load.svg("archive","./assets/archive.svg",{width:720,height:960});this.load.svg("interview","./assets/interview.svg",{width:720,height:960});this.load.svg("transmission","./assets/transmission.svg",{width:720,height:960});}
 create(){
  scene=this;this.selectedId=null;this.drawRoom();
  this.input.on("pointerdown",p=>{
   const activeHotspots=currentHotspots();
   const hit=activeHotspots.find(h=>p.x>=h.x&&p.x<=h.x+h.w&&p.y>=h.y&&p.y<=h.y+h.h);
   if(hit){
    showInspector(hit.id);
   }
  });
 }
 drawRoom(){
  this.children.removeAll(true);
  this.add.image(180,240,activeChapter===1?"chamber":activeChapter===2?"archive":activeChapter===3?"interview":"transmission").setDisplaySize(360,480);
  const g=this.add.graphics(),ink=0x9aff91,red=0xf05b50,green=0x4b9855;
  if(activeChapter===4){if(run.state.transmissionTapePlayed){g.lineStyle(2,red,.95);g.strokeCircle(180,248,25);}if(run.state.transmissionDecoded){g.lineStyle(2,ink,1);g.strokeRect(29,208,82,78);g.lineStyle(1,red,.8);for(let i=0;i<5;i++)g.lineBetween(38,224+i*10,101,224+i*10);}if(run.state.transmissionDoorUnlocked){g.lineStyle(2,ink,1);g.strokeRect(133,367,94,86);}const h=currentHotspots().find(v=>v.id===this.selectedId);if(h){g.lineStyle(1.5,red,.95);g.strokeRect(h.x,h.y,h.w,h.h);}this.add.text(180,35,"CARRIER ROOM 00",{fontFamily:"monospace",fontSize:"9px",color:"#f05b50",letterSpacing:2}).setOrigin(.5);this.add.text(180,466,"SIGNAL 00 // ORIGIN UNRESOLVED",{fontFamily:"monospace",fontSize:"8px",color:"#7edb83"}).setOrigin(.5);this.fx=this.add.graphics();this.fx.setDepth(20);return;}
  if(activeChapter===2){if(run.state.archiveTapePlayed){g.lineStyle(2,red,.95);g.strokeCircle(90,272,21);}if(run.state.archiveFileDecoded){g.lineStyle(2,ink,1);g.strokeRect(152,266,78,42);g.lineStyle(1,red,.9);g.lineBetween(160,278,220,278);}if(run.state.archiveDoorUnlocked){g.lineStyle(2,ink,1);g.strokeRect(137,375,86,78);}const h=currentHotspots().find(v=>v.id===this.selectedId);if(h){g.lineStyle(1.5,red,.95);g.strokeRect(h.x,h.y,h.w,h.h);}this.add.text(180,35,"MEMORY ARCHIVE 02",{fontFamily:"monospace",fontSize:"9px",color:"#f05b50",letterSpacing:2}).setOrigin(.5);this.add.text(180,466,"SIGNAL 09 // MEMORY INTEGRITY UNKNOWN",{fontFamily:"monospace",fontSize:"8px",color:"#7edb83"}).setOrigin(.5);this.fx=this.add.graphics();this.fx.setDepth(20);return;}
  if(activeChapter===3){if(run.state.interviewTapePlayed){g.lineStyle(2,red,.9);g.strokeCircle(291,265,23);}if(run.state.interviewTranscriptDecoded){g.lineStyle(2,ink,1);g.strokeRect(35,230,68,53);g.lineStyle(1,red,.9);g.lineBetween(42,244,95,244);}if(run.state.interviewDoorUnlocked){g.lineStyle(2,ink,1);g.strokeRect(133,376,94,78);}const h=currentHotspots().find(v=>v.id===this.selectedId);if(h){g.lineStyle(1.5,red,.95);g.strokeRect(h.x,h.y,h.w,h.h);}this.add.text(180,35,"INTERVIEW ROOM 03",{fontFamily:"monospace",fontSize:"9px",color:"#f05b50",letterSpacing:2}).setOrigin(.5);this.add.text(180,466,"SUBJECT 01 // RECORDING IN PROGRESS",{fontFamily:"monospace",fontSize:"8px",color:"#7edb83"}).setOrigin(.5);this.fx=this.add.graphics();this.fx.setDepth(20);return;}
  const clockXs=[105,180,255];
  run.state.clockStates.forEach((v,i)=>{const x=clockXs[i],y=116,a=(v%12)*Math.PI/6-Math.PI/2;g.lineStyle(2,ink,.95);g.lineBetween(x,y,x+Math.cos(a)*13,y+Math.sin(a)*13);g.lineStyle(1,red,.95);g.lineBetween(x,y,x+Math.cos(a+1.7)*18,y+Math.sin(a+1.7)*18);g.fillStyle(red,1);g.fillCircle(x,y,2);});
  if(run.state.chairMoved&&run.state.ending!=="B"){
   g.fillStyle(0x09180f,1);g.fillRect(143,322,74,80);g.lineStyle(1,green,.25);for(let i=0;i<5;i++)g.lineBetween(145,330+i*13,215,330+i*13);
   const cx=273,cy=345;g.fillStyle(0x0b1c11,1);g.lineStyle(2,ink,1);g.fillRoundedRect(cx-28,cy-17,56,28,4);g.strokeRoundedRect(cx-28,cy-17,56,28,4);g.lineBetween(cx-22,cy+8,cx-27,cy+37);g.lineBetween(cx+22,cy+8,cx+27,cy+37);g.lineStyle(1,green,.8);g.lineBetween(cx-22,cy-9,cx+22,cy-9);g.lineStyle(1,red,.55);g.lineBetween(218,353,237,361);g.lineBetween(222,347,241,355);
  }
  if(run.state.deskOpened){g.fillStyle(0x020704,1);g.fillRoundedRect(143,249,74,46,2);g.lineStyle(2,ink,1);g.strokeRoundedRect(139,255,82,39,2);g.fillStyle(0x17351e,1);g.fillRect(145,261,70,27);g.lineStyle(1,red,.9);g.lineBetween(151,267,207,267);g.lineBetween(151,273,199,273);g.fillStyle(red,1);g.fillCircle(180,282,2);}
  if(run.state.doorUnlocked&&run.state.ending!=="B"){g.fillStyle(0x061109,1);g.fillCircle(309,259,9);g.lineStyle(2,ink,1);g.strokeCircle(309,259,7);g.lineStyle(2,red,1);g.lineBetween(284,195,318,195);g.lineBetween(318,195,318,318);g.lineStyle(1,ink,.8);g.lineBetween(284,201,271,188);}
  if(run.state.ending==="B"){g.lineStyle(2,red,.9);g.strokeRect(276,194,49,125);g.lineStyle(1,red,.5);g.lineBetween(278,196,323,317);g.lineBetween(323,196,278,317);}
  if(this.selectedId){const activeHotspots=currentHotspots();const h=activeHotspots.find(v=>v.id===this.selectedId);if(h){const cx=h.x+h.w/2,cy=h.y+h.h/2,r=Math.max(h.w,h.h)*.55;g.lineStyle(1.5,red,.95);g.strokeCircle(cx,cy,r);g.lineStyle(1,ink,.65);g.strokeCircle(cx,cy,r+7);const tick=8;g.lineStyle(2,red,1);g.lineBetween(cx-r-tick,cy,cx-r+2,cy);g.lineBetween(cx+r-2,cy,cx+r+tick,cy);g.lineBetween(cx,cy-r-tick,cx,cy-r+2);g.lineBetween(cx,cy+r-2,cx,cy+r+tick);}}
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
const chapterOneHotspots=[{id:"clock1",x:78,y:85,w:54,h:54},{id:"clock2",x:153,y:85,w:54,h:54},{id:"clock3",x:228,y:85,w:54,h:54},{id:"desk",x:105,y:220,w:150,h:120},{id:"chair",x:135,y:355,w:90,h:65},{id:"door",x:275,y:195,w:52,h:120},{id:"notebook",x:45,y:415,w:100,h:38}];
const chapterTwoHotspots=[{id:"monitorA",x:35,y:90,w:125,h:92},{id:"monitorB",x:200,y:90,w:125,h:92},{id:"recorder",x:45,y:230,w:90,h:82},{id:"cabinet",x:145,y:235,w:95,h:110},{id:"mirror",x:255,y:230,w:75,h:115},{id:"archiveDoor",x:135,y:375,w:90,h:80}];
const chapterThreeHotspots=[{id:"glass",x:36,y:77,w:288,h:121},{id:"terminal",x:28,y:223,w:82,h:92},{id:"interviewChair",x:130,y:205,w:100,h:120},{id:"speaker",x:250,y:226,w:82,h:90},{id:"interviewDoor",x:133,y:376,w:94,h:78}];
const chapterFourHotspots=[{id:"wall",x:25,y:65,w:310,h:115},{id:"console",x:25,y:205,w:90,h:90},{id:"reel",x:132,y:205,w:95,h:85},{id:"receiver",x:245,y:205,w:85,h:90},{id:"hatch",x:130,y:365,w:100,h:90}];
function currentHotspots(){return (activeChapter===1?chapterOneHotspots:activeChapter===2?chapterTwoHotspots:activeChapter===3?chapterThreeHotspots:chapterFourHotspots).map(h=>h.id==="chair"&&run.state.chairMoved?{...h,x:240,y:315,w:70,h:70}:h);}
document.querySelectorAll("#sceneHotspots button[data-object]").forEach(button=>button.addEventListener("click",()=>showInspector(button.dataset.object)));
$("#startBtn").onclick=()=>{intro.classList.add("hidden");game.classList.remove("hidden");run=Investigation.load();activeChapter=run.state.chapter||1;createGame();updateUI();status(activeChapter===1?(run.state.cycle?"Your previous notes have been recovered.":"The room is still. Begin with the clocks."):activeChapter===2?"Archive records recovered. Compare the two camera feeds.":activeChapter===3?"Interview record recovered. The subject chair is waiting.":"Carrier record recovered. The receiver is still tuned to you.");startAmbience();beep(330,.12);if(activeChapter===1&&run.state.ending)setTimeout(showEnding,350);if(activeChapter===2&&run.state.archiveEnding)setTimeout(showArchiveEnding,350);if(activeChapter===3&&run.state.interviewEnding)setTimeout(showInterviewEnding,350);if(activeChapter===4&&run.state.transmissionEnding)setTimeout(showTransmissionEnding,350);};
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