const DEFAULT_STATE = {
  schemaVersion: 8, replayCount: 0, originAnswers: [], originEnding: null, originStarted: false, originCycle: 0, originObserved: [], originObservedThisCycle: [], originEvidence: [], originNotes: [], originRecordRetrieved: false, originDoorUnlocked: false, completedRuns: [], unlockedSecrets: [], secretNotes: [], cycle: 0, observed: [], observedThisCycle: [], evidence: [], notes: [],
  chairMoved: false, deskOpened: false, doorUnlocked: false, ending: null,
  clockStates: [2, 5, 8], lastAction: "", hypothesis: "", chapter: 1,
  archiveCycle: 0, archiveObserved: [], archiveObservedThisCycle: [], archiveEvidence: [], archiveNotes: [],
  archiveTapePlayed: false, archiveFileDecoded: false, archiveDoorUnlocked: false, archiveEnding: null, archiveHypothesis: "", interviewCycle: 0, interviewObserved: [], interviewObservedThisCycle: [], interviewEvidence: [], interviewNotes: [], interviewTapePlayed: false, interviewTranscriptDecoded: false, interviewDoorUnlocked: false, interviewEnding: null, interviewHypothesis: "", finalOutcome: null, epilogueId: null, epilogueSeen: false, transmissionCycle: 0, transmissionObserved: [], transmissionObservedThisCycle: [], transmissionEvidence: [], transmissionNotes: [], transmissionTapePlayed: false, transmissionDecoded: false, transmissionDoorUnlocked: false, transmissionEnding: null, transmissionHypothesis: "", trueEnding: null, trueEndingText: ""
};

export const FINAL_EPILOGUES = {
  "AAA": {
    "id": "preserved-original",
    "title": "THE PRESERVED ORIGINAL",
    "reveal": "The operator behind the glass raises one hand. Your reflection does not. A calibration sheet slides under the door with your signature already dry.",
    "caption": "THE ORIGINAL WAS KEPT. THE WITNESS WAS NOT.",
    "scene": "A figure stands behind a pane of green glass; three clock faces align at 02:17."
  },
  "AAB": {
    "id": "borrowed-witness",
    "title": "THE BORROWED WITNESS",
    "reveal": "The transcript rewrites its final line while you read it: YOU ARE THE COPY. A second line appears beneath it in your handwriting: I KNOW.",
    "caption": "THE RECORD HAS LEARNED TO TESTIFY.",
    "scene": "A paper transcript unspools from a terminal, its final line glowing as if freshly typed."
  },
  "ABA": {
    "id": "counterfeit-memory",
    "title": "THE COUNTERFEIT MEMORY",
    "reveal": "Every archive shelf loses its label. The photographs remain, but every face is yours. FILE 00 closes itself and its index returns one blank entry.",
    "caption": "A MEMORY CAN BE PERFECT AND STILL BE FALSE.",
    "scene": "Endless dark archive shelves fade into blank phosphor rectangles; one file drawer hangs open."
  },
  "ABB": {
    "id": "memory-escaped",
    "title": "THE MEMORY THAT ESCAPED",
    "reveal": "The exit seal releases without a sound. Green footprints cross the threshold from the room toward the corridor. None lead back to you.",
    "caption": "SOMETHING LEFT BEFORE YOU DID.",
    "scene": "A sealed steel door stands ajar; luminous footprints continue beyond the frame."
  },
  "BAA": {
    "id": "imitation-subject",
    "title": "THE IMITATION SUBJECT",
    "reveal": "A second chair appears beside the first. Its seat is warm. The speaker asks which one of you should answer, then records both voices under SUBJECT 01.",
    "caption": "THE ROOM NO LONGER NEEDS AN ORIGINAL.",
    "scene": "Two identical steel interview chairs face the observation glass under a single red recording light."
  },
  "BAB": {
    "id": "replaced-observer",
    "title": "THE REPLACED OBSERVER",
    "reveal": "Your reflection moves away from the glass and sits at the terminal. The screen changes to SUBJECT 01. The chair on your side is now empty.",
    "caption": "THE OBSERVER HAS BECOME THE OBSERVED.",
    "scene": "A mirror-like glass pane shows a seated silhouette at the opposite terminal, while the near chair is empty."
  },
  "BBA": {
    "id": "self-written-record",
    "title": "THE SELF-WRITTEN RECORD",
    "reveal": "The field notebook opens to a page you never wrote. It contains this report, including the choice you just made. The final sentence is unfinished: NEXT TIME, DO NOT—",
    "caption": "THE REPORT WAS WRITTEN FROM INSIDE THE TEST.",
    "scene": "An open field notebook fills the desk; green handwriting appears line by line beneath a desk lamp."
  },
  "BBB": {
    "id": "null-original",
    "title": "THE NULL ORIGINAL",
    "reveal": "Every clock face goes blank. The speaker repeats the first sentence from the chamber, but the words arrive in reverse order. The terminal prints: NO ORIGINAL FOUND.",
    "caption": "THE NULL RECORD IS THE ONLY RECORD.",
    "scene": "Three blank clock faces hang above a silent terminal; a red indicator remains lit."
  }
};
export class Investigation {
  constructor(saved = null) {
    const source = saved && typeof saved === "object" ? saved : {};
    this.state = { ...DEFAULT_STATE, ...source, schemaVersion: 8 };
    this.state.replayCount = Number.isInteger(source.replayCount) && source.replayCount >= 0 ? source.replayCount : 0;
    this.state.completedRuns = Array.isArray(source.completedRuns) ? source.completedRuns.slice(-20) : [];
    this.state.unlockedSecrets = Array.isArray(source.unlockedSecrets) ? [...new Set(source.unlockedSecrets)] : [];
    this.state.secretNotes = Array.isArray(source.secretNotes) ? [...source.secretNotes] : [];
    this.state.originAnswers = Array.isArray(source.originAnswers) ? source.originAnswers.slice(0,3) : [];
    for (const key of ["observed", "observedThisCycle", "evidence", "notes", "archiveObserved", "archiveObservedThisCycle", "archiveEvidence", "archiveNotes", "interviewObserved", "interviewObservedThisCycle", "interviewEvidence", "interviewNotes", "transmissionObserved", "transmissionObservedThisCycle", "transmissionEvidence", "transmissionNotes", "originObserved", "originObservedThisCycle", "originEvidence", "originNotes"]) {
      this.state[key] = Array.isArray(source[key]) ? [...source[key]] : [...DEFAULT_STATE[key]];
    }
    this.state.clockStates = Array.isArray(source.clockStates) && source.clockStates.length === 3
      ? [...source.clockStates]
      : [...DEFAULT_STATE.clockStates];
  }
  save() { try { localStorage.setItem("null-test-save", JSON.stringify(this.state)); } catch (error) {} }
  exportBackup() {
    return JSON.stringify({ format: "the-null-test-case", backupVersion: 1, exportedAt: new Date().toISOString(), state: this.state }, null, 2);
  }
  static importBackup(raw) {
    let payload;
    try { payload = typeof raw === "string" ? JSON.parse(raw) : raw; } catch (error) { throw new Error("The backup file is not valid JSON."); }
    if (!payload || payload.format !== "the-null-test-case" || payload.backupVersion !== 1 || !payload.state || typeof payload.state !== "object" || Array.isArray(payload.state)) {
      throw new Error("This file is not a supported THE NULL TEST case backup.");
    }
    if (payload.state.schemaVersion != null && (!Number.isInteger(payload.state.schemaVersion) || payload.state.schemaVersion < 1 || payload.state.schemaVersion > 8)) {
      throw new Error("The case file version is not supported.");
    }
    const restored = new Investigation(payload.state);
    if (!Number.isInteger(restored.state.chapter) || restored.state.chapter < 1 || restored.state.chapter > 5) throw new Error("The case file contains an invalid chapter marker.");
    return restored;
  }
  static load() {
    try { return new Investigation(JSON.parse(localStorage.getItem("null-test-save") || "null")); }
    catch (error) { return new Investigation(); }
  }
  has(id) { return this.state.evidence.includes(id); }
  unlockSecret(id, text) {
    const s = this.state;
    if (s.unlockedSecrets.includes(id)) return false;
    s.unlockedSecrets.push(id); s.secretNotes.push({ id, text, replay: s.replayCount }); this.save(); return true;
  }
  startReplay() {
    const s = this.state;
    if (!s.transmissionEnding || !s.trueEnding) return false;
    const signature = (s.ending || "?") + (s.archiveEnding || "?") + (s.interviewEnding || "?");
    const runNumber=s.replayCount+1;
    const archived={run:runNumber,signature,finalOutcome:s.finalOutcome||"UNRESOLVED",trueEnding:s.trueEnding,trueEndingText:s.trueEndingText,choices:[s.ending,s.archiveEnding,s.interviewEnding,s.transmissionEnding],evidenceCount:s.evidence.length+s.archiveEvidence.length+s.interviewEvidence.length+s.transmissionEvidence.length,originEnding:s.originEnding||null};
    const existing=s.completedRuns.findIndex(item=>item.run===runNumber);
    if(existing>=0)s.completedRuns[existing]={...s.completedRuns[existing],...archived};else s.completedRuns.push(archived);
    const replayCount=runNumber,completedRuns=s.completedRuns.slice(-20),unlockedSecrets=[...s.unlockedSecrets],secretNotes=[...s.secretNotes];
    this.state={...DEFAULT_STATE,replayCount,completedRuns,unlockedSecrets,secretNotes,schemaVersion:8}; this.save(); return true;
  }
  caseArchive() { return { replayCount:this.state.replayCount, completedRuns:this.state.completedRuns, unlockedSecrets:this.state.unlockedSecrets, secretNotes:this.state.secretNotes, outcomes:Object.values(FINAL_EPILOGUES).map(item=>({id:item.id,title:item.title})) }; }
  originRoomStatus() {
    const s=this.state, required=["ghost-session","zero-file","observer-signature"];
    return { unlocked:required.every(id=>s.unlockedSecrets.includes(id)), answers:s.originAnswers, ending:s.originEnding, remaining:required.filter(id=>!s.unlockedSecrets.includes(id)) };
  }
  answerOriginStage(stage, choice) {
    const s=this.state, required=["ghost-session","zero-file","observer-signature"];
    if(!required.every(id=>s.unlockedSecrets.includes(id))) return {ok:false,message:"Three secret records are required to reconstruct the origin room."};
    if(!s.originStarted||!s.originDoorUnlocked||s.originEvidence.length<4) return {ok:false,message:"Complete the Origin Room puzzle and open its exit before answering the final questions."};
    if(s.originEnding) return {ok:false,message:"The origin report is already sealed."};
    if(!Number.isInteger(stage)||stage<0||stage>2||!["A","B"].includes(choice)) return {ok:false,message:"Invalid origin response."};
    if(stage!==s.originAnswers.length) return {ok:false,message:"The origin questions must be answered in sequence."};
    s.originAnswers.push(choice);
    if(s.originAnswers.length===3){
      const key=s.originAnswers.join("");
      const verdicts={AAA:"THE NETWORK WAS BUILT",AAB:"THE NETWORK WAS COPIED",ABA:"THE WITNESS BUILT IT",ABB:"THE WITNESS WAS COPIED",BAA:"THE ROOM BUILT THE NETWORK",BAB:"THE ROOM WAS COPIED",BBA:"THE RECORD BUILT THE ROOM",BBB:"THE ORIGIN IS THE PLAYER"};
      s.originEnding=verdicts[key]||"THE ORIGIN IS UNRESOLVED";
      s.completedRuns.push({run:s.replayCount+1,signature:(s.ending||"?")+(s.archiveEnding||"?")+(s.interviewEnding||"?"),finalOutcome:s.finalOutcome||"UNRESOLVED",trueEnding:s.trueEnding||"UNFILED",originEnding:s.originEnding,choices:[...s.originAnswers]});
      s.completedRuns=s.completedRuns.slice(-20);
    }
    s.lastAction="answered origin question "+(stage+1);this.save();
    return {ok:true,complete:!!s.originEnding,message:s.originEnding||"The answer is recorded. The room has one more question."};
  }

  addEvidence(id, text) {
    if (this.has(id)) return false;
    this.state.evidence.push(id);
    this.state.notes.push({ cycle: this.state.cycle, id, text });
    this.save();
    return true;
  }
  observe(id) {
    const s = this.state;
    if (!s.observed.includes(id)) s.observed.push(id);
    if (!s.observedThisCycle.includes(id)) s.observedThisCycle.push(id);
    s.lastAction = "observed " + id;
    if (id === "notebook" && s.replayCount > 0) this.unlockSecret("ghost-session", "A page has appeared, dated tomorrow. It describes a replay you have not started yet.");
    if (id === "desk" && s.deskOpened) {
      this.addEvidence("second-handwriting", "A second line has appeared beneath the first: YOU WERE NOT THE FIRST TO OPEN THIS. The ink is still wet.");
    }
    this.save();
  }
  wait() {
    const s = this.state;
    const watched = new Set(s.observedThisCycle);
    s.cycle += 1;
    if (s.cycle >= 1 && !watched.has("clock2") && !this.has("silent-minute")) {
      s.clockStates[1] = (s.clockStates[1] + 1) % 12;
      this.addEvidence("silent-minute", "The middle clock advanced during an interval in which it was not observed.");
    }
    if (s.cycle >= 2 && !watched.has("chair") && !s.chairMoved) {
      s.chairMoved = true;
      this.addEvidence("chair-trace", "The chair shifted during an interval in which nobody observed it. No scrape marks lead to its new position.");
    }
    if (s.cycle >= 3 && s.observed.includes("clock1") && s.observed.includes("clock3")) {
      this.addEvidence("paired-time", "The first and third clocks share a faint pencil mark beneath their faces. Both stopped at exactly 02:17.");
    }
    s.observedThisCycle = [];
    s.lastAction = "waited";
    this.save();
  }
  openDesk() {
    const s = this.state;
    if (!s.chairMoved) return { ok: false, message: "The drawer handle will not turn. Something about the chair may matter." };
    if (s.deskOpened) return { ok: false, message: "The drawer is already open." };
    s.deskOpened = true;
    this.addEvidence("desk-record", "A carbon copy lists a test subject on a date eleven years after the facility was sealed. The signature line is blank.");
    s.lastAction = "opened desk";
    this.save();
    return { ok: true, message: "The drawer opens. A carbon copy is inside. The signature line is blank." };
  }
  unlockDoor() {
    const s = this.state;
    if (!s.deskOpened) return { ok: false, message: "The lock does not respond. The desk record may explain what the room expects." };
    if (s.evidence.length < 4) return { ok: false, message: "The lock remains still. You need more evidence before testing it." };
    if (s.doorUnlocked) return { ok: false, message: "The lock has already released." };
    s.doorUnlocked = true;
    this.addEvidence("door-response", "The lock clicks open only after the drawer's record has been recovered. The door was never connected to the room's power.");
    s.lastAction = "unlocked door";
    this.save();
    return { ok: true, message: "The lock releases. The door was never connected to the room's power." };
  }
  inspect(id) { this.observe(id); return this.describe(id); }
  describe(id) {
    const s = this.state;
    if (id === "clock1") return "CLOCK A · Stopped at 02:17. The glass is cold. A tiny pencil dash sits beneath the twelve.";
    if (id === "clock2") return "CLOCK B · The hands look ordinary. Its second hand seems to hesitate when you stare directly at it.";
    if (id === "clock3") return "CLOCK C · Stopped at 02:17. The same pencil dash appears beneath the twelve.";
    if (id === "chair") return s.chairMoved ? "CHAIR · It is no longer where you left it. The floor beneath it is clean." : "CHAIR · A plain wooden chair faces the desk. Its front legs are slightly worn.";
    if (id === "desk") return s.deskOpened ? "DESK · The drawer is open. A carbon copy remains inside. A second line may appear if you look again." : "DESK · One locked drawer. The wood around its handle is scratched from the inside.";
    if (id === "door") return s.doorUnlocked ? "EXIT · The lock has released. The door opens into a darkness that smells of rain." : "DOOR · No handle on this side. A narrow label reads: SUBJECT MUST CONFIRM.";
    if (id === "notebook") return "FIELD NOTEBOOK · The previous investigator wrote one sentence: “Absence is also a measurement.”";
    return "Nothing unusual.";
  }
  observeArchive(id) {
    const s = this.state;
    if (!s.archiveObserved.includes(id)) s.archiveObserved.push(id);
    if (!s.archiveObservedThisCycle.includes(id)) s.archiveObservedThisCycle.push(id);
    s.lastAction = "observed archive " + id;
    if (id === "mirror" && s.archiveFileDecoded) {
      this.addArchiveEvidence("mirror-memory", "The mirror shows the archive technician standing behind you. The room log says the technician died before this facility was built.");
    }
    this.save();
    return this.describeArchive(id);
  }
  describeArchive(id) {
    const s = this.state;
    if (id === "monitorA") return s.ending === "A" ? "MONITOR A · CAMERA 04. The corridor is empty. A measurement grid tracks the area you failed to observe in the first room." : s.ending === "B" ? "MONITOR A · CAMERA 04. The corridor is empty. A second silhouette follows your movements one frame late." : "MONITOR A · CAMERA 04. The archive corridor is empty. Timestamp: 03:14:08.";
    if (id === "monitorB") return s.ending === "A" ? "MONITOR B · CAMERA 04. An operator watches the empty corridor. The operator is wearing your clothes." : s.ending === "B" ? "MONITOR B · CAMERA 04. The same corridor, but the shadow moves before its owner." : "MONITOR B · CAMERA 04. The same corridor, from a different angle. Timestamp: 03:14:08.";
    if (id === "recorder") return s.archiveTapePlayed ? "TAPE RECORDER · The cassette has stopped. A voice on the tape used your exact words before you entered the room." : "TAPE RECORDER · A labelled cassette waits inside. Its handwritten label carries today's date.";
    if (id === "cabinet") return s.archiveFileDecoded ? "CABINET · FILE 00 is open. Its subject photograph has been removed." : "CABINET · A locked drawer marked FILE 00. The keypad has two worn keys: PLAY and RECALL.";
    if (id === "mirror") return "MIRROR · The glass is dark enough to reflect the room. Your reflection seems a fraction late.";
    if (id === "archiveDoor") return s.archiveDoorUnlocked ? "ARCHIVE EXIT · The magnetic lock is released. Beyond it, a voice repeats the last sentence you thought but never said aloud." : "ARCHIVE EXIT · A sealed fire door. The panel reads: MEMORY INTEGRITY REQUIRED.";
    return "Nothing unusual.";
  }
  addArchiveEvidence(id, text) {
    const s = this.state;
    if (s.archiveEvidence.includes(id)) return false;
    s.archiveEvidence.push(id);
    s.archiveNotes.push({ cycle: s.archiveCycle, id, text });
    this.save();
    return true;
  }
  waitArchive() {
    const s = this.state;
    s.archiveCycle += 1;
    if (s.archiveObserved.includes("monitorA") && s.archiveObserved.includes("monitorB") && !s.archiveEvidence.includes("duplicate-feed")) {
      this.addArchiveEvidence("duplicate-feed", "Two cameras show different angles, but their timestamps and every moving shadow are identical. One feed may be a copy of the other.");
    }
    if (!s.archiveObservedThisCycle.includes("recorder") && s.archiveTapePlayed && !s.archiveEvidence.includes("tape-reversal")) {
      this.addArchiveEvidence("tape-reversal", "While unattended, the cassette rewound itself. The final voice now says: DO NOT TRUST THE FIRST MEMORY.");
    }
    s.archiveObservedThisCycle = [];
    s.lastAction = "waited in archive";
    this.save();
  }
  playArchiveTape() {
    const s = this.state;
    if (s.archiveTapePlayed) return { ok: false, message: "The cassette has already been played. Its reels are still warm." };
    s.archiveTapePlayed = true;
    this.addArchiveEvidence("voiceprint", s.ending === "A" ? "The recording contains your voice describing the archive. An operator then says: THE FIRST ROOM WAS A CALIBRATION TEST." : "The recording contains your voice describing the archive. A second voice answers in your exact cadence: THE ROOM LEARNED YOU FIRST.");
    this.save();
    return { ok: true, message: "The tape plays. The voice is yours, but the recording predates your arrival." };
  }
  decodeArchiveFile() {
    const s = this.state;
    if (!s.archiveTapePlayed || !s.archiveObserved.includes("monitorA") || !s.archiveObserved.includes("monitorB")) return { ok: false, message: "FILE 00 remains sealed. Inspect both camera feeds and play the cassette first." };
    if (!s.archiveEvidence.includes("duplicate-feed")) this.addArchiveEvidence("duplicate-feed", "The two camera feeds carry the same timestamp and repeat the same movement. Their apparent difference is a recording artifact.");
    if (s.archiveFileDecoded) return { ok: false, message: "FILE 00 is already open." };
    s.archiveFileDecoded = true;
    this.addArchiveEvidence("file-zero", s.ending === "A" ? "FILE 00 contains the first room observer measurements. Your missed observations are labelled as deliberate responses by an operator." : "FILE 00 contains a reconstruction of the first room. Your movements are listed as training examples for an adaptive environment.");
    this.save();
    return { ok: true, message: "FILE 00 opens. The final page describes a choice you have not made yet." };
  }
  unlockArchiveDoor() {
    const s = this.state;
    if (!s.archiveFileDecoded || s.archiveEvidence.length < 4) return { ok: false, message: "The exit requires FILE 00 and four archive records." };
    if (s.archiveDoorUnlocked) return { ok: false, message: "The archive exit is already unlocked." };
    s.archiveDoorUnlocked = true;
    this.addArchiveEvidence("archive-exit", "The exit panel accepts a memory that does not belong to you. The lock releases.");
    this.save();
    return { ok: true, message: "The lock releases. The panel has accepted someone else's memory." };
  }

  unlockInterviewChapter() {
    const s = this.state;
    if (!s.archiveEnding || !s.archiveDoorUnlocked || !s.archiveEvidence.includes("mirror-memory")) return false;
    s.chapter = 3;
    this.save();
    return true;
  }
  observeInterview(id) {
    const s = this.state;
    if (!s.interviewObserved.includes(id)) s.interviewObserved.push(id);
    if (!s.interviewObservedThisCycle.includes(id)) s.interviewObservedThisCycle.push(id);
    if (id === "glass" && s.interviewTranscriptDecoded) {
      this.addInterviewEvidence("glass-witness", "The one-way glass reflects the interview room from the other side. Someone is sitting in the chair, wearing your clothes.");
    }
    this.save();
    return this.describeInterview(id);
  }
  describeInterview(id) {
    const s = this.state;
    if (id === "interviewChair") return s.interviewEvidence.includes("chair-shift") ? "SUBJECT CHAIR · The chair has moved closer to the glass. Its seat is still warm." : "SUBJECT CHAIR · A steel chair faces the one-way glass. A restraint strap hangs loose.";
    if (id === "speaker") return s.interviewTapePlayed ? "WALL SPEAKER · The voice has stopped. The final syllable continues after the power indicator goes dark." : s.archiveEnding === "A" ? "WALL SPEAKER · A red indicator blinks. A recorded operator asks whether the subject remembers being measured." : "WALL SPEAKER · A red indicator blinks. A voice in your cadence asks whether the subject remembers being copied.";
    if (id === "terminal") return s.interviewTranscriptDecoded ? "INTERVIEW TERMINAL · Transcript decoded. The subject field contains your name, but the date is eleven years old." : "INTERVIEW TERMINAL · SESSION 00 is locked. A prompt reads: PLAY THE SUBJECT RECORDING.";
    if (id === "glass") return s.interviewTranscriptDecoded ? "ONE-WAY GLASS · You can see the observation booth. Someone is standing behind the glass." : "ONE-WAY GLASS · The glass reflects the room, but the chair in the reflection is occupied.";
    if (id === "interviewDoor") return s.interviewDoorUnlocked ? "EXIT · The door is open. The corridor beyond is lit from the wrong direction." : "EXIT · A sealed interview-room door. The access panel asks for a completed transcript.";
    return "Nothing unusual.";
  }
  addInterviewEvidence(id, text) {
    const s = this.state;
    if (s.interviewEvidence.includes(id)) return false;
    s.interviewEvidence.push(id);
    s.interviewNotes.push({ cycle: s.interviewCycle, id, text });
    this.save();
    return true;
  }
  waitInterview() {
    const s = this.state;
    s.interviewCycle += 1;
    if (!s.interviewObservedThisCycle.includes("interviewChair") && !s.interviewEvidence.includes("chair-shift")) {
      this.addInterviewEvidence("chair-shift", "The chair has moved closer to the glass. There are no drag marks on the floor.");
    }
    if (s.interviewTapePlayed && !s.interviewObservedThisCycle.includes("speaker") && !s.interviewEvidence.includes("echo-response")) {
      this.addInterviewEvidence("echo-response", "After the recording ends, the speaker repeats a sentence that was never on the tape: YOU ARE THE RECORDING.");
    }
    s.interviewObservedThisCycle = [];
    s.lastAction = "waited in interview room";
    this.save();
  }
  playInterviewTape() {
    const s = this.state;
    if (s.interviewTapePlayed) return { ok: false, message: "The subject recording has already played. The speaker is still warm." };
    s.interviewTapePlayed = true;
    this.addInterviewEvidence("subject-voice", s.ending === "A" && s.archiveEnding === "A" ? "The interviewer reads the original observer measurements aloud. Your answers match the calibration notes word for word." : s.ending === "B" && s.archiveEnding === "B" ? "The interviewer describes how the room learned your gestures, then asks the recording to imitate a memory you never shared." : s.ending === "A" ? "The interviewer says the measurements were fabricated after the room began copying you. Your voice disagrees." : s.archiveEnding === "A" ? "The interviewer says the archive preserves real memories, but your voice insists the first room was never real." : "The recording is an interview with your voice. The interviewer asks questions you remember answering, but you have never been here.");
    s.interviewObservedThisCycle = [];
    this.save();
    return { ok: true, message: "The subject recording begins. You recognize every answer, but not the questions." };
  }
  decodeInterviewTranscript() {
    const s = this.state;
    if (!s.interviewTapePlayed || !s.interviewObserved.includes("terminal") || s.interviewCycle < 1) return { ok: false, message: "SESSION 00 remains locked. Play the subject recording, inspect the terminal, and allow one interval to pass." };
    if (s.interviewTranscriptDecoded) return { ok: false, message: "SESSION 00 is already decoded." };
    s.interviewTranscriptDecoded = true;
    if (s.ending === "A" && s.archiveEnding === "B") this.unlockSecret("zero-file", "FILE 00 appears twice in the index: once as an original record, once as a manufactured copy. Both entries carry your signature.");
    this.addInterviewEvidence("session-zero", "SESSION 00 lists the interviewer as SUBJECT 01 and the interviewee as YOU. The session predates your birth. Earlier reports: CHAMBER " + (s.ending || "UNFILED") + " / ARCHIVE " + (s.archiveEnding || "UNFILED") + ".");
    this.save();
    return { ok: true, message: "SESSION 00 decoded. The interviewer and subject fields have been reversed." };
  }
  unlockInterviewDoor() {
    const s = this.state;
    if (!s.interviewTranscriptDecoded || s.interviewEvidence.length < 4) return { ok: false, message: "The exit requires SESSION 00 and four interview records." };
    if (s.interviewDoorUnlocked) return { ok: false, message: "The interview-room exit is already unlocked." };
    s.interviewDoorUnlocked = true;
    this.addInterviewEvidence("interview-exit", "The exit accepts the subject record. The corridor lights turn on one by one, approaching from behind you.");
    this.save();
    return { ok: true, message: "The door unlocks. The corridor lights are approaching from behind." };
  }

  observeTransmission(id) {
    const s = this.state;
    if (!s.transmissionObserved.includes(id)) s.transmissionObserved.push(id);
    if (!s.transmissionObservedThisCycle.includes(id)) s.transmissionObservedThisCycle.push(id);
    if (id === "receiver" && s.transmissionEnding) this.unlockSecret("observer-signature", "The receiver displays an observer signature matching the device holding this case file.");
    if (id === "wall" && s.transmissionDecoded) this.addTransmissionEvidence("wall-phrase", "A sentence appears beneath the paint: THE FIRST MESSAGE WAS YOURS.");
    if (id === "hatch" && s.transmissionDecoded) this.addTransmissionEvidence("hatch-response", "The hatch vibrates in the rhythm of the three decisions you filed. It is answering, not opening.");
    s.lastAction = "observed transmission " + id; this.save(); return this.describeTransmission(id);
  }
  describeTransmission(id) {
    const s = this.state;
    if (id === "console") return s.transmissionDecoded ? "SIGNAL CONSOLE · A waveform made from your three earlier choices. The waveform continues beyond the recorded end." : "SIGNAL CONSOLE · A dead terminal with one input: DECODE CARRIER.";
    if (id === "reel") return s.transmissionTapePlayed ? "REEL DECK · The tape has stopped, but the counter continues into negative numbers." : "REEL DECK · An unlabelled reel. Its hub is turning although the power is off.";
    if (id === "receiver") return s.transmissionTapePlayed ? "RECEIVER · A voice is waiting between stations. It uses the exact cadence of your own thoughts." : "RECEIVER · No station is tuned. The speaker cone moves with no sound.";
    if (id === "wall") return s.transmissionDecoded ? "WALL · Beneath the peeling paint, a message has been written from the other side: THE FIRST MESSAGE WAS YOURS." : "WALL · The room is covered in acoustic foam. One panel is warmer than the others.";
    if (id === "hatch") return s.transmissionDoorUnlocked ? "FLOOR HATCH · Open. Beneath it is not a shaft, but a lit screen showing this room from above." : "FLOOR HATCH · A sealed maintenance hatch. Its lock has four empty evidence slots.";
    return "Nothing unusual.";
  }
  addTransmissionEvidence(id, text) {
    const s = this.state; if (s.transmissionEvidence.includes(id)) return false;
    s.transmissionEvidence.push(id); s.transmissionNotes.push({cycle:s.transmissionCycle,id,text}); this.save(); return true;
  }
  playTransmissionTape() {
    const s = this.state; if (s.transmissionTapePlayed) return {ok:false,message:"The reel has already played. The counter is still moving."};
    s.transmissionTapePlayed = true;
    this.addTransmissionEvidence("carrier-voice", "The reel contains a voice reading your three decisions in order. It says: WE DID NOT RECORD YOU. YOU COMPLETED THE CIRCUIT.");
    s.lastAction = "played carrier reel"; this.save(); return {ok:true,message:"The reel plays. It contains the choices you have not yet made in this room."};
  }
  waitTransmission() {
    const s = this.state; s.transmissionCycle += 1;
    if (s.transmissionTapePlayed && !s.transmissionObservedThisCycle.includes("receiver")) this.addTransmissionEvidence("dead-air", "While unattended, the receiver tuned itself to a silent carrier. The silence contains a repeating pulse.");
    if (s.transmissionCycle >= 2 && s.transmissionObserved.includes("wall")) this.addTransmissionEvidence("carrier-pattern", "The wall panels vibrate in the same pattern as the three choices in your case file.");
    s.transmissionObservedThisCycle = []; s.lastAction = "waited in transmission room"; this.save();
  }
  decodeTransmission() {
    const s = this.state;
    if (!s.transmissionTapePlayed || !s.transmissionObserved.includes("console") || s.transmissionCycle < 1) return {ok:false,message:"The carrier is locked. Play the reel, inspect the console, and allow one interval to pass."};
    if (s.transmissionDecoded) return {ok:false,message:"The carrier is already decoded."};
    s.transmissionDecoded = true; this.addTransmissionEvidence("choice-waveform", "The waveform is built from your three earlier choices. A fourth space remains empty, waiting for your answer.");
    this.save(); return {ok:true,message:"Carrier decoded. The fourth space is shaped like a question."};
  }
  unlockTransmissionDoor() {
    const s = this.state;
    if (!s.transmissionDecoded || s.transmissionEvidence.length < 4) return {ok:false,message:"The hatch requires a decoded carrier and four transmission records."};
    if (s.transmissionDoorUnlocked) return {ok:false,message:"The hatch is already open."};
    s.transmissionDoorUnlocked = true; this.addTransmissionEvidence("overhead-feed", "The hatch opens onto a screen showing the room from above. A figure is holding a device and watching you play.");
    this.save(); return {ok:true,message:"The hatch opens. The screen below shows the room from an impossible angle."};
  }
  chooseTransmissionEnding(choice) {
    const s = this.state;
    if (!s.transmissionDoorUnlocked || s.transmissionEvidence.length < 4 || !["A","B"].includes(choice) || s.transmissionEnding) return false;
    s.transmissionEnding = choice; s.trueEnding = choice === "A" ? "THE FIRST MESSAGE" : "THE LAST RECEIVER";
    s.trueEndingText = choice === "A"
      ? "The signal was sent before the first test. The rooms were assembling a message for whoever would eventually find the receiver. Your three decisions were its grammar. The final choice is the reply."
      : "The signal was received before it was sent. The network learned the shape of a player from every saved session. The room is not inside the facility. The facility is inside the record you just completed.";
    this.addTransmissionEvidence("final-carrier", "The receiver records your final answer, then emits the same pulse again.");
    s.chapter = 4; s.lastAction = "filed final carrier interpretation " + choice; this.save(); return true;
  }

  beginOriginRoom() { const s=this.state,req=["ghost-session","zero-file","observer-signature"]; if(!req.every(x=>s.unlockedSecrets.includes(x)))return {ok:false,message:"Three permanent secret records are required."}; if(s.originEnding)return {ok:true,message:"The origin report is already sealed."}; s.originStarted=true;s.chapter=5;this.save();return {ok:true,message:"CHAPTER 05 ACTIVE · The origin room has no recorded architect."}; }
  addOriginEvidence(id,text) { const s=this.state;if(s.originEvidence.includes(id))return false;s.originEvidence.push(id);s.originNotes.push({cycle:s.originCycle,id,text});this.save();return true; }
  observeOrigin(id) { const s=this.state;if(!s.originStarted)return "The room does not recognize this input.";if(!s.originObserved.includes(id))s.originObserved.push(id);if(!s.originObservedThisCycle.includes(id))s.originObservedThisCycle.push(id);if(id==="originTerminal")this.addOriginEvidence("origin-grid","The terminal displays a floor plan dated before the facility was designed. Its center is labelled with your current position.");if(id==="observationWindow"&&s.originRecordRetrieved)this.addOriginEvidence("first-carrier","Beyond the glass, a signal light flashes in the rhythm of your earlier decisions.");this.save();return this.describeOrigin(id); }
  describeOrigin(id) { const s=this.state;const lines={originTerminal:"ORIGIN TERMINAL · A blueprint with no author. The room is drawn around a blank central square.",signalMirror:s.originCycle?"SIGNAL MIRROR · Your reflection is facing away. The glass shows the room before it was built.":"SIGNAL MIRROR · Four mirrored panels reflect the terminal, but one reflection is missing.",recordPedestal:s.originRecordRetrieved?"RECORD PEDESTAL · The spool is empty. A strip of paper continues feeding from its center.":"RECORD PEDESTAL · An unlabelled spool waits beneath a red recording light.",observationWindow:s.originRecordRetrieved?"OBSERVATION WINDOW · A signal light flashes beyond the glass. It is answering the recovered record.":"OBSERVATION WINDOW · The glass is opaque. Something is standing on the other side.",originDoor:s.originDoorUnlocked?"ORIGIN EXIT · The seal has released. The corridor contains no shadows.":"ORIGIN EXIT · A sealed door with four empty evidence marks."};return lines[id]||"Nothing unusual."; }
  waitOrigin() { const s=this.state;if(!s.originStarted)return;s.originCycle++;if(s.originObserved.includes("signalMirror")&&!s.originEvidence.includes("borrowed-shadow"))this.addOriginEvidence("borrowed-shadow","While unobserved, the mirror turned toward the room. A second shadow appeared behind your position.");s.originObservedThisCycle=[];s.lastAction="waited in origin room";this.save(); }
  interactOrigin(id) { const s=this.state;if(!s.originStarted)return {ok:false,message:"The origin room is sealed."};if(id==="recordPedestal"){if(!s.originObserved.includes("originTerminal")||!s.originObserved.includes("signalMirror")||s.originCycle<1)return {ok:false,message:"Inspect the terminal and mirror, then leave the mirror unobserved for one interval."};if(s.originRecordRetrieved)return {ok:false,message:"The authorless record has already been recovered."};s.originRecordRetrieved=true;this.addOriginEvidence("authorless-record","The spool contains a blank recording with a voice track: I WAS RECORDED BEFORE I EXISTED.");this.save();return {ok:true,message:"The spool releases. The recording has no author, but its voice is yours."};}if(id==="originDoor"){if(!s.originRecordRetrieved||!s.originEvidence.includes("first-carrier")||s.originEvidence.length<4)return {ok:false,message:"The exit requires the recovered spool and all four origin records. Inspect the window after recovering the record."};if(s.originDoorUnlocked)return {ok:false,message:"The origin exit is already open."};s.originDoorUnlocked=true;this.addOriginEvidence("origin-exit","The door opens onto a corridor that ends at the other side of the observation window.");this.save();return {ok:true,message:"The origin door opens. The corridor loops back into this room."};}return {ok:false,message:"There is no interaction available for this object."}; }
  originPuzzleStatus() { const s=this.state,req=["ghost-session","zero-file","observer-signature"];return {unlocked:req.every(x=>s.unlockedSecrets.includes(x)),started:s.originStarted,cycle:s.originCycle,evidence:s.originEvidence,doorUnlocked:s.originDoorUnlocked,recordRetrieved:s.originRecordRetrieved,ready:s.originDoorUnlocked&&s.originEvidence.length>=4}; }
  chooseInterviewEnding(choice) {
    const s = this.state;
    if (!s.interviewDoorUnlocked || s.interviewEvidence.length < 4 || !["A", "B"].includes(choice) || s.interviewEnding) return false;
    s.interviewEnding = choice;
    const pair = (s.ending || "?") + (s.archiveEnding || "?") + choice;
    const outcomes = { AAA: "THE PRESERVED ORIGINAL", AAB: "THE BORROWED WITNESS", ABA: "THE COUNTERFEIT MEMORY", ABB: "THE MEMORY THAT ESCAPED", BAA: "THE IMITATION SUBJECT", BAB: "THE REPLACED OBSERVER", BBA: "THE SELF-WRITTEN RECORD", BBB: "THE NULL ORIGINAL" };
    s.finalOutcome = outcomes[pair] || "THE UNRESOLVED SUBJECT";
    s.epilogueId = FINAL_EPILOGUES[pair]?.id || null;
    s.epilogueSeen = false;
    this.addInterviewEvidence("interview-interpretation", "Final interpretation " + pair + ": " + s.finalOutcome + ". Chamber " + (s.ending || "unfiled") + "; archive " + (s.archiveEnding || "unfiled") + "; subject " + choice + ".");
    s.chapter = 3;
    s.lastAction = "filed interview interpretation " + choice;
    this.save();
    return true;
  }
  chooseArchiveEnding(choice) {
    const s = this.state;
    if (!s.archiveDoorUnlocked || s.archiveEvidence.length < 4 || !["A", "B"].includes(choice) || s.archiveEnding) return false;
    s.archiveEnding = choice;
    this.addArchiveEvidence("archive-interpretation", choice === "A"
      ? "Final archive interpretation: the network stores memories and plays them back as evidence."
      : "Final archive interpretation: the network manufactures memories to make its records appear true.");
    s.lastAction = "filed archive interpretation " + choice;
    this.save();
    return true;
  }
  chooseEnding(choice) {
    if (!this.state.doorUnlocked || this.state.evidence.length < 6 || !["A", "B"].includes(choice)) return false;
    this.state.ending = choice;
    this.addEvidence("final-interpretation", choice === "A"
      ? "Final interpretation: the facility designed a test to measure an observer's ability to detect absence."
      : "Final interpretation: the room adapted to the observer and began reproducing signs of human attention.");
    this.state.lastAction = "filed interpretation " + choice;
    this.save();
    return true;
  }
}