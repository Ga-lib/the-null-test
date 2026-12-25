export class Investigation {
  constructor(saved=null){this.state=saved||{cycle:0,observed:[],evidence:[],notes:[],chairMoved:false,deskOpened:false,doorUnlocked:false,ending:null,clockStates:[2,5,8],lastAction:"",observedThisCycle:[]};}
  save(){try{localStorage.setItem("null-test-save",JSON.stringify(this.state));}catch(e){}}
  static load(){try{return new Investigation(JSON.parse(localStorage.getItem("null-test-save")||"null"));}catch(e){return new Investigation();}}
  has(id){return this.state.evidence.includes(id);}
  addEvidence(id,text){if(!this.has(id)){this.state.evidence.push(id);this.state.notes.push({cycle:this.state.cycle,text});this.save();return true;}return false;}
  observe(id){if(!this.state.observed.includes(id))this.state.observed.push(id);if(!this.state.observedThisCycle.includes(id))this.state.observedThisCycle.push(id);this.state.lastAction="observed "+id;this.save();}
  wait(){const s=this.state;const watched=s.observedThisCycle||[];s.cycle++;
    // Each interval is a controlled test: an object changes only if it was left unattended during that interval.
    if(s.cycle>=1&&!watched.includes("clock2")&&!this.has("silent-minute")){s.clockStates[1]=(s.clockStates[1]+1)%12;this.addEvidence("silent-minute","The middle clock advanced during an interval in which it was not observed.");}
    if(s.cycle>=2&&!watched.includes("chair")&&!s.chairMoved){s.chairMoved=true;this.addEvidence("chair-trace","The chair shifted during an interval in which nobody observed it. No scrape marks lead to its new position.");}
    if(s.cycle>=3&&s.observed.includes("clock1")&&s.observed.includes("clock3"))this.addEvidence("paired-time","The first and third clocks share a faint pencil mark beneath their faces.");
    if(s.cycle>=4&&s.chairMoved&&s.observed.includes("desk")){s.deskOpened=true;this.addEvidence("desk-record","A page in the desk describes an observer who was never entered in the staff register.");}
    s.observedThisCycle=[];s.lastAction="waited";this.save();
  }
    inspect(id){this.observe(id);const s=this.state;
    if(id==="clock1")return "CLOCK A · Stopped at 02:17. The glass is cold. A tiny pencil dash sits beneath the twelve.";
    if(id==="clock2")return "CLOCK B · The hands look ordinary. Its second hand seems to hesitate when you stare directly at it.";
    if(id==="clock3")return "CLOCK C · Stopped at 02:17. The same pencil dash appears beneath the twelve.";
    if(id==="chair")return s.chairMoved?"CHAIR · It is no longer where you left it. The floor beneath it is clean.":"CHAIR · A plain wooden chair faces the desk. Its front legs are slightly worn.";
    if(id==="desk")return s.deskOpened?"DESK · The drawer is open. A carbon copy remains inside.":"DESK · One locked drawer. The wood around its handle is scratched from the inside.";
    if(id==="door")return s.doorUnlocked?"EXIT · The lock has released. The door opens into a darkness that smells of rain.":"DOOR · No handle on this side. A narrow label reads: SUBJECT MUST CONFIRM.";
    if(id==="notebook")return "FIELD NOTEBOOK · The previous investigator wrote one sentence: “Absence is also a measurement.”";
    return "Nothing unusual.";
  }
}