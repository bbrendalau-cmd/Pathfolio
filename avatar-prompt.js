/* Builds the avatar request from the student's choices. Shared by the page (preview / fallback) and the
   server function (the server only ever uses this whitelist, never free text from the browser). */
(function(root){
const OPT={
 style:{pixar:'a polished Pixar-style 3D animated character',real:'a realistic 3D digital-human avatar, like a high-end game character render'},
 outfit:{blouseOpen:'a white blouse with the first two buttons open',blouse:'a white blouse, neatly buttoned',shirt:'a crisp white collared shirt',blazer:'a tailored navy blazer over a white top',knit:'a soft cream knit sweater',own:'the same outfit as in the photo'},
 tie:{none:'',tie:'with a slim dark necktie',bow:'with a small black bow tie',ribbon:'with a thin ribbon tie at the collar'},
 hair:{keep:'Keep the hairstyle exactly as in the photo',ponytail:'Hair tied up in a high ponytail',bun:'Hair tied up in a neat bun',down:'Hair worn down and loose',half:'Hair half-up, half-down'},
 expr:{keep:'Keep the natural expression from the photo',smile:'A warm, friendly smile',big:'A big, happy smile',calm:'A calm, gentle expression',confident:'A confident, self-assured look'},
 glasses:{keep:'',on:'wearing simple glasses',off:'not wearing glasses'}
};
const LABELS={
 style:{pixar:'Pixar-style',real:'Realistic 3D'},
 outfit:{blouseOpen:'White blouse, top two open',blouse:'White blouse, buttoned',shirt:'White shirt',blazer:'Blazer',knit:'Knit sweater',own:'Keep my outfit'},
 tie:{none:'No tie',tie:'Necktie',bow:'Bow tie',ribbon:'Ribbon'},
 hair:{keep:'As in my photo',ponytail:'Tied up, ponytail',bun:'Tied up, bun',down:'Down',half:'Half-up'},
 expr:{keep:'As in my photo',smile:'Warm smile',big:'Big smile',calm:'Calm',confident:'Confident'},
 glasses:{keep:'As in my photo',on:'Add glasses',off:'No glasses'}
};
const DEF={style:'pixar',outfit:'blouseOpen',tie:'none',hair:'keep',expr:'keep',glasses:'keep'};
const HOLD={chart:'a small tablet showing a bar chart',people:'a team planning board',film:'a film clapperboard',globe:'a globe',scissors:'a pair of hairdressing scissors',yarn:'a ball of yarn and a crochet hook',palette:'a paint palette and brush',camera:'a camera',mic:'a microphone',music:'headphones around the neck',book:'an open book',pen:'a notebook and pen',whisk:'a whisk',ball:'a football',shoe:'a running shoe with tied laces',dumbbell:'a small dumbbell',plant:'a small potted plant',game:'a game controller',wrench:'a wrench',flask:'a glass beaker',laptop:'a slim laptop',code:'a slim laptop',teach:'a small chalkboard',
 bulb:'a glowing light bulb',brain:'a glowing light bulb',sun:'a sunflower',smile:'a sunflower',heart:'a small red heart cushion',
 bowl:'a handmade ceramic bowl',crane:'an origami crane',basketball:'a basketball',racket:'a sports racket',guitar:'a miniature guitar',keys:'a small piano keyboard',
 lens:'a magnifying glass',planner:'a pocket planner',chess:'a chess knight',compass:'a brass compass'};
function build(o){
 o=o||{};const g=k=>OPT[k][Object.prototype.hasOwnProperty.call(OPT[k],o[k])?o[k]:DEF[k]];
 const holds=[...new Set((Array.isArray(o.holds)?o.holds:[]).filter(h=>Object.hasOwn(HOLD,h)).map(h=>HOLD[h]))].slice(0,2);
 const tie=g('tie'),gl=g('glasses');
 return `Completely redraw the adult or student in image 1 as a visibly stylized 3D animated character in the art style of image 2. Image 1 alone defines identity, expression, face shape, complexion, hair colour, distinctive marks and head tilt. Image 2 is only a style guide for proportions, large expressive eyes, soft rounded features, fine hair and polished studio shading. Keep the face in crisp focus, with clear iris detail, defined eyelashes, fine individual hair strands and clean edges. Do not copy the identity or folded-hand pose of the template. Avoid photographic skin and any original background. Dress the person in ${g('outfit')}${tie?' '+tie:''}. ${g('hair')}. ${g('expr')}${gl?', '+gl:''}. ${holds.length?'Represent these skills and personality traits with exactly these objects, shown naturally, one per hand where appropriate, clear of the face: '+holds.join(' and ')+'.':''} Waist-up, face prominent, centered, small margins around all hair, hands and objects. Pure white seamless solid background. No text, logos or other people.`;

}
const api={build,OPT,LABELS,DEF,HOLD};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AvatarPrompt=api;
})(typeof self!=='undefined'?self:this);
