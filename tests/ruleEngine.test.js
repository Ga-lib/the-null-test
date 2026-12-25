import test from "node:test";
import assert from "node:assert/strict";
import { Investigation } from "../src/systems.js";
const storage = new Map();
globalThis.localStorage = {
  setItem(key, value) { storage.set(key, value); },
  getItem(key) { return storage.get(key) ?? null; },
  removeItem(key) { storage.delete(key); }
};
test("watching the middle clock prevents it from moving during that interval", () => {
  const game = new Investigation();
  game.observe("clock2"); game.wait();
  assert.equal(game.has("silent-minute"), false);
  game.wait();
  assert.equal(game.has("silent-minute"), true);
  assert.equal(game.state.clockStates[1], 6);
});
test("the chair moves only after an unattended interval", () => {
  const game = new Investigation();
  game.observe("chair"); game.wait(); game.wait();
  assert.equal(game.state.chairMoved, true);
  assert.equal(game.has("chair-trace"), true);
});
test("matching clock observations reveal the shared mark", () => {
  const game = new Investigation();
  game.observe("clock1"); game.observe("clock3");
  game.wait(); game.wait(); game.wait();
  assert.equal(game.has("paired-time"), true);
});
test("the desk can only be opened after the chair has moved", () => {
  const game = new Investigation();
  assert.equal(game.openDesk().ok, false);
  game.wait(); game.wait();
  assert.equal(game.openDesk().ok, true);
  assert.equal(game.has("desk-record"), true);
  assert.equal(game.openDesk().ok, false);
});
test("revisiting the opened desk reveals contradictory handwriting", () => {
  const game = new Investigation();
  game.wait(); game.wait(); game.openDesk(); game.inspect("desk");
  assert.equal(game.has("second-handwriting"), true);
});
test("the door requires the desk record and enough evidence", () => {
  const game = new Investigation();
  game.wait(); game.wait(); game.observe("clock1"); game.observe("clock3"); game.wait();
  game.openDesk();
  assert.equal(game.unlockDoor().ok, true);
  assert.equal(game.has("door-response"), true);
});
test("ending choice requires the complete evidence trail and is stored", () => {
  const game = new Investigation();
  game.state.doorUnlocked = true;
  assert.equal(game.chooseEnding("A"), false);
  for (let i = 0; i < 6; i++) game.addEvidence("clue-" + i, "Clue " + i);
  assert.equal(game.chooseEnding("B"), true);
  assert.equal(game.state.ending, "B");
  assert.equal(game.has("final-interpretation"), true);
});
test("saved investigations restore progress and tolerate older saves", () => {
  storage.clear();
  const game = new Investigation();
  game.wait(); game.observe("clock1"); game.save();
  const restored = Investigation.load();
  assert.equal(restored.state.cycle, 1);
  assert.equal(restored.state.observed.includes("clock1"), true);
  assert.equal(restored.state.schemaVersion, 8);
  const migrated = new Investigation({ cycle: 3, evidence: ["old-clue"] });
  assert.equal(migrated.state.observedThisCycle.length, 0);
  assert.equal(migrated.state.deskOpened, false);
});

test("separate investigations do not share mutable state", () => {
  const first = new Investigation();
  first.observe("clock1");
  const second = new Investigation();
  assert.equal(second.state.observed.includes("clock1"), false);
  assert.equal(second.state.observedThisCycle.length, 0);
});

test("Memory Archive requires matching feeds, a tape recording, and unattended time", () => {
  const game = new Investigation();
  game.observeArchive("monitorA");
  game.observeArchive("monitorB");
  game.waitArchive();
  assert.equal(game.state.archiveEvidence.includes("duplicate-feed"), true);
  const tape = game.playArchiveTape();
  assert.equal(tape.ok, true);
  game.waitArchive();
  assert.equal(game.state.archiveEvidence.includes("tape-reversal"), true);
  assert.equal(game.decodeArchiveFile().ok, true);
  assert.equal(game.state.archiveEvidence.includes("file-zero"), true);
  assert.equal(game.unlockArchiveDoor().ok, true);
  assert.equal(game.state.archiveDoorUnlocked, true);
});
test("Memory Archive file remains sealed until both prerequisites are met", () => {
  const game = new Investigation();
  assert.equal(game.decodeArchiveFile().ok, false);
  game.playArchiveTape();
  assert.equal(game.decodeArchiveFile().ok, false);
});
test("Memory Archive ending is gated and persists", () => {
  const game = new Investigation();
  assert.equal(game.chooseArchiveEnding("A"), false);
  game.state.archiveDoorUnlocked = true;
  for (let i = 0; i < 4; i++) game.addArchiveEvidence("archive-test-" + i, "Archive clue " + i);
  assert.equal(game.chooseArchiveEnding("B"), true);
  assert.equal(game.state.archiveEnding, "B");
  const restored = new Investigation(game.state);
  assert.equal(restored.state.archiveEnding, "B");
  assert.equal(restored.state.chapter, 1);
});
test("schema v2 saves migrate without losing Chapter 1 progress", () => {
  const old = new Investigation({schemaVersion:2,cycle:4,evidence:["silent-minute"],ending:"A"});
  assert.equal(old.state.schemaVersion,8);
  assert.equal(old.state.cycle,4);
  assert.equal(old.state.ending,"A");
  assert.equal(old.state.archiveEvidence.length,0);
  assert.equal(old.state.chapter,1);
});

test("FILE 00 opens after both feeds are inspected and the tape is played", () => {
  const game = new Investigation();
  game.observeArchive("monitorA");
  game.observeArchive("monitorB");
  game.playArchiveTape();
  assert.equal(game.decodeArchiveFile().ok, true);
  assert.equal(game.state.archiveEvidence.includes("duplicate-feed"), true);
  assert.equal(game.state.archiveEvidence.includes("file-zero"), true);
});

test("Chapter 2 hypothesis is isolated from Chapter 1 hypothesis", () => {
  const game = new Investigation();
  game.state.hypothesis = "The room measures attention.";
  game.state.archiveHypothesis = "The archive manufactures memory.";
  const restored = new Investigation(game.state);
  assert.equal(restored.state.hypothesis, "The room measures attention.");
  assert.equal(restored.state.archiveHypothesis, "The archive manufactures memory.");
});
test("an archive ending cannot be submitted twice or overwritten", () => {
  const game = new Investigation();
  game.state.archiveDoorUnlocked = true;
  for (let i = 0; i < 4; i++) game.addArchiveEvidence("archive-final-" + i, "Archive clue " + i);
  assert.equal(game.chooseArchiveEnding("A"), true);
  assert.equal(game.chooseArchiveEnding("B"), false);
  assert.equal(game.state.archiveEnding, "A");
});

test("Interview chapter unlocks through the decoded archive mirror clue", () => {
  const game = new Investigation();
  assert.equal(game.unlockInterviewChapter(), false);
  game.state.archiveFileDecoded = true;
  game.observeArchive("mirror");
  assert.equal(game.state.archiveEvidence.includes("mirror-memory"), true);
  game.state.archiveEnding = "A";
  game.state.archiveDoorUnlocked = true;
  assert.equal(game.unlockInterviewChapter(), true);
  assert.equal(game.state.chapter, 3);
});
test("Interview sequence records unattended changes and decodes SESSION 00", () => {
  const game = new Investigation();
  game.observeInterview("terminal");
  game.playInterviewTape();
  game.waitInterview();
  assert.equal(game.state.interviewEvidence.includes("chair-shift"), true);
  assert.equal(game.state.interviewEvidence.includes("echo-response"), true);
  assert.equal(game.decodeInterviewTranscript().ok, true);
  assert.equal(game.state.interviewEvidence.includes("session-zero"), true);
  assert.equal(game.unlockInterviewDoor().ok, true);
  assert.equal(game.state.interviewDoorUnlocked, true);
});
test("Interview ending is gated, stored, and advances the saved chapter", () => {
  const game = new Investigation();
  assert.equal(game.chooseInterviewEnding("A"), false);
  game.state.interviewDoorUnlocked = true;
  for (let i = 0; i < 4; i++) game.addInterviewEvidence("interview-test-" + i, "Interview clue " + i);
  assert.equal(game.chooseInterviewEnding("B"), true);
  assert.equal(game.state.interviewEnding, "B");
  assert.equal(game.state.chapter, 3);
  assert.equal(game.chooseInterviewEnding("A"), false);
  const restored = new Investigation(game.state);
  assert.equal(restored.state.interviewEnding, "B");
});
test("Interview notes and hypothesis persist independently", () => {
  const game = new Investigation();
  game.state.archiveHypothesis = "The archive is fabricated.";
  game.state.interviewHypothesis = "The subject is a copy.";
  game.addInterviewEvidence("voice", "The subject voice is familiar.");
  const restored = new Investigation(game.state);
  assert.equal(restored.state.archiveHypothesis, "The archive is fabricated.");
  assert.equal(restored.state.interviewHypothesis, "The subject is a copy.");
  assert.equal(restored.state.interviewNotes.length, 1);
});

test("Chapter 1 interpretation changes the archive evidence and dialogue", () => {
  const measured = new Investigation();
  measured.state.ending = "A";
  measured.playArchiveTape();
  assert.match(measured.state.archiveNotes[0].text, /CALIBRATION TEST/);
  assert.match(measured.describeArchive("monitorB"), /operator/);
  const adaptive = new Investigation();
  adaptive.state.ending = "B";
  adaptive.playArchiveTape();
  assert.match(adaptive.state.archiveNotes[0].text, /LEARNED YOU/);
  assert.match(adaptive.describeArchive("monitorB"), /shadow moves before/);
});
test("Chapter 2 interpretation changes the interview recording", () => {
  const measured = new Investigation();
  measured.state.ending = "A";
  measured.state.archiveEnding = "A";
  measured.playInterviewTape();
  assert.match(measured.state.interviewNotes[0].text, /calibration notes/);
  const fabricated = new Investigation();
  fabricated.state.ending = "B";
  fabricated.state.archiveEnding = "B";
  fabricated.playInterviewTape();
  assert.match(fabricated.state.interviewNotes[0].text, /imitate a memory/);
});
test("all eight combinations of three chapter choices produce distinct final outcomes", () => {
  const outcomes = new Set();
  for (const chamber of ["A","B"]) for (const archive of ["A","B"]) for (const subject of ["A","B"]) {
    const game = new Investigation();
    game.state.ending = chamber;
    game.state.archiveEnding = archive;
    game.state.interviewDoorUnlocked = true;
    for (let i = 0; i < 4; i++) game.addInterviewEvidence("branch-" + i, "Branch clue " + i);
    assert.equal(game.chooseInterviewEnding(subject), true);
    outcomes.add(game.state.finalOutcome);
    assert.match(game.state.interviewNotes.at(-1).text, new RegExp("Chamber " + chamber));
    const restored = new Investigation(game.state);
    assert.equal(restored.state.finalOutcome, game.state.finalOutcome);
  }
  assert.equal(outcomes.size, 8);
});
test("Chapter 3 transcript explicitly carries earlier filed choices", () => {
  const game = new Investigation();
  game.state.ending = "B";
  game.state.archiveEnding = "A";
  game.playInterviewTape();
  game.observeInterview("terminal");
  game.waitInterview();
  assert.equal(game.decodeInterviewTranscript().ok, true);
  assert.match(game.state.interviewNotes.at(-1).text, /CHAMBER B \/ ARCHIVE A/);
});

test("all eight final paths create distinct persistent epilogue scenes", () => {
  const ids = new Set();
  for (const chamber of ["A","B"]) for (const archive of ["A","B"]) for (const subject of ["A","B"]) {
    const game = new Investigation();
    game.state.ending = chamber;
    game.state.archiveEnding = archive;
    game.state.interviewDoorUnlocked = true;
    for (let i = 0; i < 4; i++) game.addInterviewEvidence("epilogue-" + i, "Evidence " + i);
    assert.equal(game.chooseInterviewEnding(subject), true);
    assert.ok(game.state.epilogueId);
    assert.equal(game.state.epilogueSeen, false);
    ids.add(game.state.epilogueId);
    const restored = new Investigation(game.state);
    assert.equal(restored.state.epilogueId, game.state.epilogueId);
    restored.state.epilogueSeen = true;
    restored.save();
    assert.equal(new Investigation(restored.state).state.epilogueSeen, true);
  }
  assert.equal(ids.size, 8);
});

test("hidden fourth chapter records a final carrier verdict and restores it", () => {
  const game = new Investigation();
  game.state.ending = "B";
  game.state.archiveEnding = "A";
  game.state.interviewEnding = "B";
  game.state.chapter = 4;
  assert.equal(game.playTransmissionTape().ok, true);
  game.observeTransmission("console");
  game.waitTransmission();
  assert.equal(game.decodeTransmission().ok, true);
  game.observeTransmission("wall");
  game.observeTransmission("hatch");
  assert.equal(game.state.transmissionEvidence.length >= 4, true);
  assert.equal(game.unlockTransmissionDoor().ok, true);
  assert.equal(game.chooseTransmissionEnding("A"), true);
  assert.equal(game.state.trueEnding, "THE FIRST MESSAGE");
  const restored = new Investigation(game.state);
  assert.equal(restored.state.transmissionEnding, "A");
  assert.equal(restored.state.chapter, 4);
  assert.ok(restored.state.trueEndingText.includes("eventually find the receiver"));
});

test("schema v7 migrates old saves and initializes archive collections",()=>{const g=new Investigation({schemaVersion:5,ending:"A",evidence:["old-clue"]});assert.equal(g.state.schemaVersion,8);assert.equal(g.state.ending,"A");assert.deepEqual(g.state.completedRuns,[]);assert.deepEqual(g.state.unlockedSecrets,[]);});
test("completed run archives before replay and permanent secrets survive",()=>{const g=new Investigation();Object.assign(g.state,{ending:"A",archiveEnding:"B",interviewEnding:"A",finalOutcome:"THE COUNTERFEIT MEMORY",transmissionEnding:"B",trueEnding:"THE LAST RECEIVER",trueEndingText:"Archived ending.",evidence:["one"],unlockedSecrets:["ghost-session"]});assert.equal(g.startReplay(),true);assert.equal(g.state.replayCount,1);assert.equal(g.state.ending,null);assert.equal(g.state.completedRuns[0].signature,"ABA");assert.equal(g.state.completedRuns[0].trueEnding,"THE LAST RECEIVER");assert.deepEqual(g.state.unlockedSecrets,["ghost-session"]);assert.equal(new Investigation(g.state).state.completedRuns.length,1);});
test("replay-only secret unlocks once and persists",()=>{const g=new Investigation();g.state.replayCount=1;g.observe("notebook");g.observe("notebook");assert.deepEqual(g.state.unlockedSecrets,["ghost-session"]);assert.equal(g.state.secretNotes.length,1);assert.deepEqual(new Investigation(g.state).state.unlockedSecrets,["ghost-session"]);});
test("zero-file secret follows A-B path",()=>{const g=new Investigation();g.state.ending="A";g.state.archiveEnding="B";g.playInterviewTape();g.observeInterview("terminal");g.waitInterview();g.decodeInterviewTranscript();assert.ok(g.state.unlockedSecrets.includes("zero-file"));});
test("observer signature secret follows final receiver inspection",()=>{const g=new Investigation();g.state.transmissionEnding="A";g.state.trueEnding="THE FIRST MESSAGE";g.observeTransmission("receiver");assert.ok(g.state.unlockedSecrets.includes("observer-signature"));});

test("case backup round-trips a completed investigation and rejects invalid files",()=>{
  const game=new Investigation();
  Object.assign(game.state,{chapter:4,ending:"A",archiveEnding:"B",interviewEnding:"A",finalOutcome:"THE COUNTERFEIT MEMORY",transmissionEnding:"B",trueEnding:"THE LAST RECEIVER",trueEndingText:"The final receiver.",replayCount:2,completedRuns:[{run:1,signature:"AAA",trueEnding:"THE FIRST MESSAGE"}],unlockedSecrets:["ghost-session"],secretNotes:[{id:"ghost-session",text:"A page dated tomorrow.",replay:1}]});
  const restored=Investigation.importBackup(game.exportBackup());
  assert.equal(restored.state.chapter,4);
  assert.equal(restored.state.finalOutcome,"THE COUNTERFEIT MEMORY");
  assert.equal(restored.state.completedRuns.length,1);
  assert.deepEqual(restored.state.unlockedSecrets,["ghost-session"]);
  assert.throws(()=>Investigation.importBackup("{broken json"),/valid JSON/);
  assert.throws(()=>Investigation.importBackup({format:"other",backupVersion:1,state:{}}),/supported/);
});

test("hidden origin chapter requires the full room puzzle before recording a verdict",()=>{
 const g=new Investigation();
 assert.equal(g.originRoomStatus().unlocked,false);
 assert.equal(g.answerOriginStage(0,"A").ok,false);
 g.state.unlockedSecrets=["ghost-session","zero-file","observer-signature"];
 assert.equal(g.answerOriginStage(0,"A").ok,false);
 assert.equal(g.beginOriginRoom().ok,true);
 assert.equal(g.answerOriginStage(0,"A").ok,false);
 g.observeOrigin("originTerminal");g.observeOrigin("signalMirror");g.waitOrigin();
 assert.ok(g.state.originEvidence.includes("borrowed-shadow"));
 assert.equal(g.interactOrigin("recordPedestal").ok,true);
 g.observeOrigin("observationWindow");
 assert.equal(g.interactOrigin("originDoor").ok,true);
 assert.equal(g.answerOriginStage(0,"A").ok,true);
 assert.equal(g.answerOriginStage(2,"B").ok,false);
 assert.equal(g.answerOriginStage(1,"B").ok,true);
 const final=g.answerOriginStage(2,"A");
 assert.equal(final.complete,true);
 assert.equal(g.state.originEnding,"THE WITNESS BUILT IT");
 assert.equal(new Investigation(g.state).state.originAnswers.join(""),"ABA");
 assert.equal(g.answerOriginStage(2,"B").ok,false);
});
test("schema v7 preserves v6 archives and initializes origin chapter",()=>{
 const g=new Investigation({schemaVersion:6,replayCount:2,unlockedSecrets:["ghost-session"]});
 assert.equal(g.state.schemaVersion,8);
 assert.deepEqual(g.state.originAnswers,[]);
 assert.equal(g.state.replayCount,2);
});

test("origin room requires three secrets and its complete environmental puzzle",()=>{
 const g=new Investigation();
 assert.equal(g.beginOriginRoom().ok,false);
 g.state.unlockedSecrets=["ghost-session","zero-file","observer-signature"];
 assert.equal(g.beginOriginRoom().ok,true);
 g.observeOrigin("originTerminal");g.observeOrigin("signalMirror");
 assert.equal(g.interactOrigin("recordPedestal").ok,false);
 g.waitOrigin();
 assert.ok(g.state.originEvidence.includes("borrowed-shadow"));
 assert.equal(g.interactOrigin("recordPedestal").ok,true);
 g.observeOrigin("observationWindow");
 assert.ok(g.state.originEvidence.includes("origin-grid"));
 assert.ok(g.state.originEvidence.includes("first-carrier"));
 assert.equal(g.interactOrigin("originDoor").ok,true);
 assert.equal(g.originPuzzleStatus().ready,true);
 const restored=new Investigation(g.state);
 assert.equal(restored.state.originDoorUnlocked,true);
 assert.equal(restored.state.originEvidence.length,5);
});
test("origin door remains locked until environmental evidence is complete",()=>{
 const g=new Investigation({unlockedSecrets:["ghost-session","zero-file","observer-signature"]});
 g.beginOriginRoom();g.observeOrigin("originTerminal");g.observeOrigin("signalMirror");g.waitOrigin();g.interactOrigin("recordPedestal");
 assert.equal(g.interactOrigin("originDoor").ok,false);
});

test("replay merges an already archived Origin Room verdict instead of duplicating the run",()=>{
 const g=new Investigation();Object.assign(g.state,{ending:"A",archiveEnding:"B",interviewEnding:"A",finalOutcome:"THE COUNTERFEIT MEMORY",transmissionEnding:"B",trueEnding:"THE LAST RECEIVER",trueEndingText:"Final receiver.",originEnding:"THE ORIGIN IS THE PLAYER",replayCount:0,completedRuns:[{run:1,originEnding:"THE ORIGIN IS THE PLAYER"}]});
 assert.equal(g.startReplay(),true);assert.equal(g.state.completedRuns.length,1);assert.equal(g.state.completedRuns[0].signature,"ABA");assert.equal(g.state.completedRuns[0].originEnding,"THE ORIGIN IS THE PLAYER");
});
