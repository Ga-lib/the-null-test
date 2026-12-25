const DEFAULT_STATE = {
  schemaVersion: 2, cycle: 0, observed: [], observedThisCycle: [], evidence: [], notes: [],
  chairMoved: false, deskOpened: false, doorUnlocked: false, ending: null,
  clockStates: [2, 5, 8], lastAction: "", hypothesis: ""
};
export class Investigation {
  constructor(saved = null) {
    const source = saved && typeof saved === "object" ? saved : {};
    this.state = { ...DEFAULT_STATE, ...source, schemaVersion: 2 };
    for (const key of ["observed", "observedThisCycle", "evidence", "notes"]) {
      this.state[key] = Array.isArray(source[key]) ? [...source[key]] : [...DEFAULT_STATE[key]];
    }
    this.state.clockStates = Array.isArray(source.clockStates) && source.clockStates.length === 3
      ? [...source.clockStates]
      : [...DEFAULT_STATE.clockStates];
  }
  save() { try { localStorage.setItem("null-test-save", JSON.stringify(this.state)); } catch (error) {} }
  static load() {
    try { return new Investigation(JSON.parse(localStorage.getItem("null-test-save") || "null")); }
    catch (error) { return new Investigation(); }
  }
  has(id) { return this.state.evidence.includes(id); }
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