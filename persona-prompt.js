/* The request that turns a student's skills into the icons, greetings and notes around their avatar.
   Shared by the page and the server function (OpenAI when deployed). */
(function(root){
const KEYS=['scissors','yarn','brain','bulb','smile','sun','heart','laptop','code','chart','palette','camera','mic','music','book','pen','whisk','ball','shoe','dumbbell','plant','game','wrench','flask','globe','people','teach','film'];
const objects=(typeof module!=='undefined'&&module.exports?require('./avatar-prompt.js'):root.AvatarPrompt).HOLD;
const clip=(s,n)=>String(s||'').replace(/[\u0000-\u001f]/g,' ').slice(0,n);
function build(inp){inp=inp||{};
 return `You design the "personality halo" around a student's avatar on a hiring site. Employers see small icons, greeting bubbles and short notes around the avatar.
Student input:
- Skills: ${clip(inp.skills,400)||'(none)'}
- Languages: ${clip(inp.languages,200)||'(none)'}
- Personality words: ${clip(inp.traits,200)||'(none)'}
- Usual expression: ${clip(inp.expr,20)||'warm'} (warm=smile, laugh, calm, confident, focused)
Return JSON only, no prose: {"items":[...],"notes":[...]}
items: one per skill or personality word (max 7), plus one greeting per non-English language, plus one mood item for the expression.
- Icon item: {"t":"icon","icon":<one of ${KEYS.join(', ')}>,"label":<2-3 words>,"note":<first person, under 14 words, tells an employer what it says about the student>}. Use "shoe" for running or jogging, "scissors" for haircutting, "yarn" for crochet, "brain" for creativity, "smile" for an optimistic smile. Add "mood":1 on the expression item.
- For each skill or trait icon add "source" with the exact corresponding input phrase and "prop" with one fitting key from ${Object.keys(objects).join(', ')}. Match real tools to skills and symbolic objects to traits. Use an empty string if nothing fits. Do not assign props to greetings or the default expression.
- Greeting item: {"t":"say","text":<a short warm greeting written in that language's own script, e.g. 你好！, Selamat datang!, Lí hó! for Hokkien>,"lang":<language name>,"note":"I speak <language>."}
notes: 2 to 4 objects {"k":<short label, e.g. "Scissors & crochet">,"v":<one friendly sentence for employers, under 16 words, first person>} grouping related items, e.g. hands-on skills together and languages together.
Only use what the student wrote. Do not invent skills, awards or languages.`;}
const api={build,KEYS};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.PersonaPrompt=api;
})(typeof self!=='undefined'?self:this);
