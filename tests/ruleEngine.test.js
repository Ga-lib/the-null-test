import test from "node:test";
import assert from "node:assert/strict";
import {Investigation} from "../src/systems.js";

globalThis.localStorage={setItem(){},getItem(){return null;}};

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

test("desk evidence requires the chair to have moved and the desk to be examined",()=>{
 const game=new Investigation();
 game.wait();game.wait();
 game.observe("desk");game.wait();game.wait();
 assert.equal(game.has("desk-record"),true);
});
