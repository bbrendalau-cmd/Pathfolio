const assert=require('node:assert/strict');
global.window={};
global.AvatarPrompt=require('../avatar-prompt.js');
require('../persona.js');
const P=window.Persona;
function auto(skills,traits='',extra={}){
 const draft={skills,traits,props:['game','book'],hold:false,...extra};
 draft.persona??=P.local(draft);
 return P.props(draft).map(p=>p.key);
}
assert.deepEqual(auto('Cutting hair\nCrochet','Creative, Optimistic'),['scissors','yarn']);
assert.deepEqual(auto('Photography','Creative'),['camera','bulb']);
assert.deepEqual(auto('','Creative and optimistic'),['bulb','sun']);
assert.deepEqual(auto('Coding, python, software','Curious'),['laptop','lens']);
assert.deepEqual(auto('Baking and crochet'),['whisk','yarn']);
assert.deepEqual(auto('','',{expr:'confident',languages:'Chinese'}),[]);
assert.deepEqual(auto('','',{expr:'calm'}),[]);
assert.deepEqual(auto('Zydeco','',{persona:{by:'ai',...P.clean({items:[{t:'icon',label:'Accordion music',source:'Zydeco',prop:'music',icon:'music'}]})}}),['music']);
const prompt=AvatarPrompt.build({holds:auto('Photography','Optimistic')});
assert.match(prompt,/camera and a sunflower/);
assert.doesNotMatch(prompt,/game controller/);
console.log('Automatic prop tests passed');
