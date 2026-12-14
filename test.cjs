// Run with node test.cjs. Minimal DOM stand-ins exercise the app's data logic.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const elements = {}, events = {};
const sandbox = {
 document: {
  querySelector(s){return elements[s] ??= {showModal(){},close(){},querySelector(){return {}}}},
  addEventListener(k,fn){events[k]=fn},
  createElement(){return {click(){}}}
 },
 setTimeout(){},clearTimeout(){},window:{scrollTo(){}},
 localStorage:{getItem(){return null},setItem(k,v){sandbox.persisted=JSON.parse(v)}},
 FormData:class{constructor(){return new Map(Object.entries(sandbox.inputs))}},
 URL:{createObjectURL(){return 'demo'}},
 Blob:class{constructor(data){sandbox.csv=data.join('')}}
};
vm.createContext(sandbox);
const run=s=>vm.runInContext(s,sandbox);
run(fs.readFileSync(__dirname+'/app.js','utf8'));
const click=(action,id='')=>events.click({target:{closest:()=>({dataset:{do:action,id}})}});
function submit(inputs={}){sandbox.inputs=inputs;elements['#form'].onsubmit({preventDefault(){}})}
assert.equal(run('stats(today).join()'),'32,29,2,1,0');
click('go',1);click('add');
const data={name:'Test User',email:'test@example.com',dept:'Sales',role:'QA'};
submit(data);assert.equal(sandbox.persisted.people.length,33);
click('edit',133);submit({...data,role:'QA engineer'});
elements['#search'].oninput({target:{value:'QA engineer'}});
click('export');assert.match(sandbox.csv,/QA engineer/);assert.equal(sandbox.csv.split('\n').length,2);
click('go',2);events.change({target:{dataset:{person:133},value:'Present'}});
click('go',3);click('request');submit({id:'133',type:'Annual',start:run('today'),end:run('today')});
click('approve',0);assert.equal(run('attendanceStatus(db.people[0],today)'),'Leave');
click('reopen',0);click('reject',0);assert.equal(run('attendanceStatus(db.people[0],today)'),'Present');
click('go',1);click('delete',133);submit();assert.equal(sandbox.persisted.people.length,32);
click('reset');submit();assert.equal(sandbox.persisted.next,133);
console.log('Teamflow checks passed');
