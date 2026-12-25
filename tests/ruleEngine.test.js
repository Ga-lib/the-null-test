import test from "node:test";
import assert from "node:assert/strict";
import {Investigation} from "../src/systems.js";

const storage=new Map();
globalThis.localStorage={setItem(key,value){storage.set(key,value);},getItem(key){return storage.get(key)??null;},removeItem(key){storage.delete(key);}};

test("an unattended middle clock produces evidence",()=>{
 const game=new Investigation();
 game.observe("clock2");game.wait();
 assert.equal(game.has("silent-minute"),false);
 game.wait();
 assert.equal(game.has("silent-minute"),true);
});

test("the chair moves only after an unattended interval",()=>{
 const game=new Investigation();
 game.observe("chair");game.wait();game.wait();
 assert.equal(game.state.chairMoved,true);
 assert.equal(game.has("chair-trace"),true);
});

test("matching clock observations reveal a shared mark",()=>{
 const game=new Investigation();
 game.observe("clock1");game.observe("clock3");
 game.wait();game.wait();game.wait();
 assert.equal(game.has("paired-time"),true);
});

test("desk inspection alone does not open the drawer; interaction is required",()=>{
 const game=new Investigation();
 game.wait();game.wait();
 game.observe("desk");game.wait();game.wait();
 assert.equal(game.state.chairMoved,true);
 assert.equal(game.has("desk-record"),false);
 assert.equal(game.state.deskOpened,false);
 game.state.deskOpened=true;
 game.addEvidence("desk-record","A carbon copy describes an observer absent from the staff register.");
 assert.equal(game.has("desk-record"),true);
});


test("saved investigations restore progress after reload",()=>{
 storage.clear();
 const game=new Investigation();
 game.wait();
 game.observe("clock1");
 game.save();
 const restored=Investigation.load();
 assert.equal(restored.state.cycle,1);
 assert.equal(restored.state.observed.includes("clock1"),true);
 assert.equal(restored.state.observedThisCycle.includes("clock1"),true);
});

test("describing an object does not count as observing it",()=>{
 const game=new Investigation();
 game.describe("clock2");
 assert.equal(game.state.observed.includes("clock2"),false);
 game.inspect("clock2");
 assert.equal(game.state.observed.includes("clock2"),true);
});
