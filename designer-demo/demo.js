'use strict';
/* Dylign designer demo (Flow B, P0 scope). Plain script, no build step. */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const PX_IN=50;

/* ---------- icons: Figma files for the shell (F), Lucide for everything else (I) ---------- */
const pascal=n=>n.replace(/(^|-)(\w)/g,(m,a,b)=>b.toUpperCase());
const hasIcon=n=>!!(window.lucide&&lucide.icons&&lucide.icons[pascal(n)]);
function I(n,size=20,label,sw){
  sw=sw||(size>22?2:Math.min(2,30/size));
  const a=label?` role="img" aria-label="${esc(label)}"`:' aria-hidden="true"';
  if(hasIcon(n)){const el=lucide.createElement(lucide.icons[pascal(n)]);el.setAttribute('width',size);el.setAttribute('height',size);el.setAttribute('stroke-width',sw);if(label){el.setAttribute('role','img');el.setAttribute('aria-label',label)}else el.setAttribute('aria-hidden','true');return el.outerHTML}
  return `<svg${a} width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}"><rect x="4" y="4" width="16" height="16" rx="3"/></svg>`;
}
const F=(n,label)=>`<i class="fi fi-${n}"${label?` role="img" aria-label="${esc(label)}"`:' aria-hidden="true"'}></i>`;

/* ---------- catalogue ---------- */
const P={
  pouch:{name:'Stand-Up Pouch',sides:['Outside'],stage:[560,500],main:'Front',dims:['W','H','G'],dimNames:['Width','Height','Gusset'],
    faces:[{id:'Back',x:20,y:24,w:250,h:360},{id:'Front',x:290,y:24,w:250,h:360},{id:'Gusset',x:290,y:412,w:250,h:76}],
    sizes:[[4,6.5,2.25,'4 oz / 113 g'],[5,9.25,2.875,'12 oz / 340 g'],[6,10.5,3.25,'16 oz / 454 g']],
    material:['Classic','Recyclable','Compostable'],lam:['Matte','Gloss','Soft touch'],lamLabel:'Lamination',
    addons:[['zip','Standard zipper'],['pzip','Powder-proof zipper'],['notch','Tear notch'],['valve','Valve'],['ehole','Euro hang hole'],['rhole','Round hang hole']],
    hb:true,extra:[['seal','Seal width',['Narrow','Standard','Wide']],['bottom','Bottom',['Doyen','K-Seal','Plow bottom']]],
    /* dimension lines on the dieline: [index into the size, h or v, left, top, length] */
    dimsAt:[[0,'h',20,394,250],[1,'v',8,24,360],[2,'v',278,412,76]],creases:[],
    fin:['Spot UV','Hot foil','Clear window','Glossy window','Metallic effect'],tiers:[[100,1.86],[500,.92],[1000,.68],[5000,.41]]},
  box:{name:'Mailer Box',sides:['Outside','Inside'],stage:[560,470],main:'Lid',dims:['L','W','D'],dimNames:['Length','Width','Depth'],
    faces:[{id:'Lid',x:190,y:24,w:180,h:120},{id:'Back',x:190,y:152,w:180,h:64},{id:'Base',x:190,y:224,w:180,h:120},{id:'Front',x:190,y:352,w:180,h:64},{id:'Left',x:102,y:224,w:80,h:120},{id:'Right',x:378,y:224,w:80,h:120}],
    sizes:[[6,4,2],[9,6,3],[12,9,4]],
    material:['Kraft','White'],lam:['Single sided','Double sided'],lamLabel:'Printing',
    addons:[],dimsAt:[[0,'h',190,426,180],[1,'v',380,24,120],[2,'v',380,152,64]],creases:[[190,148,180,'h'],[190,220,180,'h'],[190,348,180,'h'],[186,224,120,'v'],[374,224,120,'v']],
    fin:['Spot UV','Hot foil','Emboss','PVC window','Cut-out window'],tiers:[[100,2.95],[500,1.74],[1000,1.32],[5000,.98]]}
};
/* a box starts double sided, so the walkthrough shows the Outside / Inside switch */
const newOpts=k=>({size:1,sizeMode:'Standard',cdim:P[k].sizes[1].slice(0,3),material:0,hb:false,lam:k==='box'?1:0,addons:{},hole:'Standard',extra:{seal:1,bottom:0},notes:{mat:'',lam:'',add:''},ask:'',qty:500});
/* Notes: what the options don't have, in the customer's words. One entry each for material, finish and anything else. */
const noteList=()=>{const p=prod(),n=S.opts.notes;return[['Material',n.mat],[p.lamLabel,n.lam],[p.addons.length?'Add-ons':'Something else',n.add]].filter(x=>x[1])};
const hasNotes=()=>noteList().length>0;
/* Outside / Inside exists only when both sides are printed */
const twoSided=()=>{const p=P[S.product];return p.sides.length>1&&(S.product!=='box'||p.lam[S.opts.lam]==='Double sided')};
const today=()=>new Date().toLocaleDateString('en-US',{month:'short',day:'numeric'});
/* add-ons that can't be combined: picking one turns the other off */
const ADDON_X={zip:'pzip',pzip:'zip',ehole:'rhole',rhole:'ehole'};
const hasZip=()=>!!(S.opts.addons.zip||S.opts.addons.pzip);
/* seal width on the dieline, in stage pixels: Narrow, Standard, Wide */
const sealPx=()=>[8,12,16][S.opts.extra.seal];
const addonNames=()=>{const p=prod(),o=S.opts;return[...p.addons.filter(a=>o.addons[a[0]]).map(a=>a[1]+(/hole$/.test(a[0])?` (${o.hole})`:'')),...(o.notes.add?['To be confirmed']:[])]};
/* a length in the current unit, as the dimension labels on the dieline show it */
const lenLabel=v=>{if(S.unit!=='inch')return Math.round(v*25.4)+' mm';const s=(+v).toFixed(3);return(s.endsWith('0')?(+v).toFixed(2):s)+' inch'};
const fontCss=f=>{const u=S.fonts.find(x=>x.name===f);return u?u.css:`'${f} Variable','${f}',sans-serif`};
const sizeDims=d=>S.unit==='inch'?d.slice(0,3).map(v=>+(+v).toFixed(3)+'"').join(' × ')+' (in)':d.slice(0,3).map(v=>Math.round(v*25.4)).join(' × ')+' (mm)';
const sizeLabel=(p,o)=>{const d=o.sizeMode==='Custom'?o.cdim:p.sizes[o.size];return sizeDims(d)+(o.sizeMode==='Custom'?' · Custom':d[3]?' · '+d[3]:'')};
/* the font names the live designer lists */
const FONTS=['Inter','Montserrat','Poppins','Work Sans','Space Grotesk','Raleway','Josefin Sans','Quicksand'];
const QUICK=['#1C1C1C','#FFFFFF','#195C21','#F3EDE2','#C8552B','#E9B44C','#2F5D8A','#7A3FD1'];
const ICONS=[
  ['Recycling & materials',[['recycle','recycle recycling recyclable',1],['leaf','leaf eco compostable'],['package','package box'],['recycle','recycle green','#2E7D32',1],['package-open','open box'],['trash-2','bin dispose litter'],['box','carton box'],['shopping-bag','paper bag'],['refresh-cw','refill reuse'],['earth','planet earth','#2F5D8A'],['tree-pine','forest paper wood','#2E7D32'],['archive','storage carton']]],
  ['Product claims',[['vegan','vegan plant based',1],['wheat-off','gluten free',1],['milk-off','dairy free',1],['sprout','organic natural',1],['vegan','vegan green','#2E7D32',1],['egg-off','egg free',1],['nut-off','nut free',1],['badge-check','certified approved',1],['shield-check','tested safe',1],['heart-pulse','healthy',1],['rabbit','cruelty free',1],['leafy-green','plant based green','#2E7D32',1],['dumbbell','protein fitness'],['award','award quality','#E0A100'],['hand-heart','handmade']]],
  ['Handling & care',[['umbrella','keep dry'],['wine','fragile glass'],['arrow-up-from-line','this side up'],['thermometer-snowflake','keep frozen cold'],['sun','keep away from sunlight'],['washing-machine','laundry wash care'],['hand','handle with care'],['weight','heavy'],['snowflake','freeze frozen','#2F5D8A'],['refrigerator','refrigerate after opening'],['microwave','microwave'],['scissors','cut here'],['grab','tear pull'],['layers-2','stack limit'],['baby','keep away from children'],['clock','best before']]],
  ['Warnings',[['triangle-alert','warning caution'],['flame','flammable fire'],['skull','toxic poison'],['triangle-alert','warning yellow','#E0A100'],['zap','electric shock'],['biohazard','biohazard'],['radiation','radiation'],['octagon-alert','danger stop'],['ban','do not'],['eye-off','avoid eyes'],['flask-conical','chemical'],['battery-warning','battery'],['flame','flammable red','#B3261E'],['octagon-alert','stop red','#B3261E']]],
  ['Food & drink',[['coffee','coffee cup cafe'],['cookie','cookie snack'],['apple','apple fruit'],['cherry','cherry fruit','#B3261E'],['coffee','coffee brown','#6F4E37'],['cup-soda','drink soda'],['croissant','bakery bread'],['candy','candy sweet'],['wheat','grain wheat'],['citrus','lemon orange citrus'],['citrus','orange citrus color','#C8552B'],['ice-cream-cone','ice cream'],['beer','beer'],['banana','banana fruit'],['banana','banana yellow','#E0A100'],['grape','grape fruit'],['grape','grape purple','#7A3FD1'],['carrot','carrot vegetable'],['carrot','carrot orange','#C8552B'],['salad','salad vegetable'],['soup','soup bowl'],['pizza','pizza'],['sandwich','sandwich'],['fish','fish seafood'],['egg','egg'],['milk','milk dairy'],['cake-slice','cake dessert'],['donut','donut'],['popcorn','popcorn snack'],['popsicle','popsicle ice'],['lollipop','lollipop candy'],['martini','cocktail'],['bean','coffee bean'],['nut','nut acorn'],['ham','ham meat'],['drumstick','chicken drumstick'],['beef','beef steak'],['utensils','fork knife'],['chef-hat','chef kitchen'],['cooking-pot','cooking pot'],['glass-water','water glass'],['ice-cream-bowl','ice cream bowl']]],
  ['Beauty & nature',[['flower-2','flower floral'],['droplet','water drop serum'],['feather','feather soft'],['sparkles','sparkle shine'],['flower','flower petal'],['flower-2','flower pink','#C2577B'],['droplets','water drops blue','#2F5D8A'],['trees','forest tree'],['mountain','mountain'],['shell','shell sea'],['leaf','leaf green','#2E7D32'],['clover','clover'],['sun','sun yellow','#E0A100'],['moon','moon night'],['waves','wave sea'],['wind','wind fresh'],['gem','gem diamond']]],
  ['Arrows',[['arrow-right','arrow right'],['arrow-up','arrow up'],['chevrons-right','chevrons'],['rotate-cw','rotate arrow'],['arrow-left','arrow left'],['arrow-down','arrow down'],['arrow-down-right','arrow diagonal'],['arrow-up-right','arrow diagonal up'],['move-right','long arrow'],['move-down','long arrow down'],['corner-down-right','corner arrow'],['undo-2','curved arrow'],['refresh-cw','circular arrows green','#2E7D32'],['arrow-right','arrow red','#B3261E']]],
  ['Letters & symbols',[['check','check tick'],['star','star'],['crown','crown premium'],['heart','heart love','#C8552B'],['x','cross'],['hash','hash number'],['at-sign','at'],['percent','percent'],['plus','plus'],['asterisk','asterisk'],['ampersand','and'],['dollar-sign','dollar price'],['infinity','infinity'],['star','star yellow','#E0A100'],['check','check green','#2E7D32'],['quote','quote']]],
  ['Social & contact',[['instagram','instagram social'],['facebook','facebook social'],['phone','phone call'],['globe','website web'],['youtube','youtube social'],['mail','email mail'],['map-pin','address location'],['link','link url'],['facebook','facebook blue','#2F5D8A'],['youtube','youtube red','#B3261E'],['twitter','twitter social'],['linkedin','linkedin social'],['message-circle','chat message'],['store','shop store'],['smartphone','mobile phone'],['share-2','share']]]
].map(([g,items])=>[g,items.map(a=>{const o={n:a[0],k:a[1],c:null,cert:0};for(const v of a.slice(2)){if(typeof v==='string')o.c=v;else o.cert=1}return o})]);
/* what the Images tab opens with: things people draw on a pack, one click each. The emoji or drawing is only for the
   stand-in pictures */
const bean=(x,y,r)=>`<g transform="translate(${x} ${y}) rotate(${r})"><ellipse rx="19" ry="27" fill="#7B4A2B"/><path d="M2-26C-9-9 11 9-2 26" fill="none" stroke="#3F2412" stroke-width="5" stroke-linecap="round"/></g>`;
const almond=(x,y,r)=>`<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0-40C24-22 28 14 0 38-28 14-24-22 0-40z" fill="#C08550"/><path d="M0-30C3-10 3 12 0 28M-10-14C-9-2-9 8-10 16M10-14C9-2 9 8 10 16" fill="none" stroke="#8F5A2C" stroke-width="3" stroke-linecap="round"/></g>`;
const mushroom='<path d="M-15 4C-12 18-17 30-19 39-10 47 10 47 19 39 17 30 12 18 15 4z" fill="#F1E4CE"/><ellipse cy="3" rx="42" ry="8" fill="#D8BD95"/><path d="M-46 0C-46-30-22-45 0-45S46-30 46 0C32 7-32 7-46 0z" fill="#A8764B"/><path d="M-31-14C-25-27-12-34 2-35" fill="none" stroke="#C89B6E" stroke-width="5" stroke-linecap="round"/>';
const vanilla='<path d="M-36 46C-18 26 8 4 44-10M-22 49C2 34 26 18 47 4" fill="none" stroke="#4A2E1B" stroke-width="7" stroke-linecap="round"/><g transform="translate(-8 -12)">'+[0,72,144,216,288].map(r=>`<ellipse cy="-21" rx="10" ry="21" transform="rotate(${r})" fill="#F6ECBE" stroke="#D3C27A" stroke-width="1.5"/>`).join('')+'<circle r="9" fill="#E8C545"/></g>';
const SUBJ=[
  ['Fruit',[['Strawberry','🍓'],['Mango','🥭'],['Lemon','🍋'],['Blueberry','🫐'],['Apple','🍎'],['Orange','🍊'],['Banana','🍌'],['Coconut','🥥']]],
  ['Coffee, tea & nuts',[['Coffee beans',bean(-21,-15,-30)+bean(24,-11,24)+bean(1,24,82)],['Tea leaves','🍃'],['Almond',almond(-17,2,-24)+almond(20,2,20)],['Peanut','🥜']]],
  ['Sweets & baked goods',[['Chocolate','🍫'],['Cookie','🍪'],['Honey','🍯'],['Gummies','🧸']]],
  ['Vegetables & spices',[['Chili','🌶️'],['Garlic','🧄'],['Mushroom',mushroom],['Vanilla',vanilla]]],
  ['Plants & flowers',[['Leaves','🌿'],['Flowers','💐'],['Hibiscus','🌺'],['Lavender','🪻']]],
  ['Animals',[['Dog','🐶'],['Cat','🐱'],['Chicken','🐔'],['Fish','🐟']]]
];
const PATS=[null,
  c=>({i:[`radial-gradient(${c} 22%,transparent 24%)`],s:['18px 18px']}),
  c=>({i:[`radial-gradient(${c} 16%,transparent 18%)`],s:['9px 9px']}),
  c=>({i:[`repeating-linear-gradient(0deg,${c} 0 4px,transparent 4px 14px)`],s:['auto']}),
  c=>({i:[`repeating-linear-gradient(90deg,${c} 0 4px,transparent 4px 14px)`],s:['auto']}),
  c=>({i:[`repeating-linear-gradient(45deg,${c} 0 4px,transparent 4px 14px)`],s:['auto']}),
  c=>({i:[`repeating-linear-gradient(-45deg,${c} 0 2px,transparent 2px 9px)`],s:['auto']}),
  c=>({i:[`linear-gradient(${c} 1.5px,transparent 1.5px)`,`linear-gradient(90deg,${c} 1.5px,transparent 1.5px)`],s:['18px 18px','18px 18px']}),
  c=>({i:[`repeating-conic-gradient(${c} 0 25%,transparent 0 50%)`],s:['24px 24px']}),
  c=>({i:[`repeating-linear-gradient(45deg,${c} 0 1.5px,transparent 1.5px 10px)`,`repeating-linear-gradient(-45deg,${c} 0 1.5px,transparent 1.5px 10px)`],s:['auto','auto']}),
  c=>({i:[`repeating-radial-gradient(circle at 50% 50%,${c} 0 2px,transparent 2px 12px)`],s:['48px 48px']}),
  c=>({i:[`radial-gradient(${c} 14%,transparent 16%)`,`radial-gradient(${c} 14%,transparent 16%)`],s:['26px 26px','26px 26px'],p:'0 0,13px 13px'})
];
const PATNAMES=['None','Dots','Small dots','Stripes','Pinstripes','Diagonal','Fine diagonal','Grid','Checks','Crosshatch','Rings','Polka'];

/* ---------- state ---------- */
const defBg=()=>({type:'solid',color:'#FFFFFF',op:1,grad:{kind:'Linear',angle:135,stops:['#F3EDE2','#E9B44C']},pat:0,patColor:'#1C1C1C',patOp:.18});
const newD=()=>({objs:[],bg:{},zip:54,valve:{x:176,y:96}});
let D=newD();
/* the 3D preview: how far it is turned, whether a box shows its base, filled or opened, or the flat proof instead */
const newPv=()=>({ang:0,base:false,mode:'Filled',flat:false});
const S={product:'pouch',side:'Outside',face:'Front',sel:[],editing:null,tab:'assets',panelOpen:true,optsOpen:true,snap:true,rulers:true,dims:true,gtab:'icons',q:'',ifilt:'All',imgKind:'Illustrations',imgN:16,icN:24,ggrp:null,isub:null,aall:null,back:0,recent:['coffee|'],recentAll:false,certOk:false,certPending:null,
  user:false,uploads:[],fonts:[],generated:[],unit:'inch',zoom:1,hand:false,pickFace:false,pv:newPv(),gcol:{},
  opts:newOpts('pouch'),saved:null,ltab:null,lab:{url:'https://example.com',qrColor:'#1C1C1C',qrBg:'#FFFFFF',qrClear:false,btype:'UPC-A',num:'',bFg:'#1C1C1C',bBg:'#FFFFFF',bClear:false,bText:true,editId:null},co:null,liveSnap:false,rename:null,sv:'todo',snap:null,gall:true,tipOff:false,ai:{},busy:null,brush:null};
const hist=[],redo=[];
const prod=()=>P[S.product];
const bgKey=(face=S.face,side=S.side)=>side+'/'+face;
const bgOf=(face,side)=>D.bg[bgKey(face,side)]||(D.bg[bgKey(face,side)]=defBg());
const objsOn=(face,side=S.side)=>D.objs.filter(o=>o.side===side&&o.face===face);
const byId=id=>D.objs.find(o=>o.id===id);
const selObjs=()=>S.sel.map(byId).filter(Boolean);
function commit(fn){hist.push(JSON.stringify(D));if(hist.length>80)hist.shift();redo.length=0;fn();drawAll()}
function live(fn){if(!S.liveSnap){hist.push(JSON.stringify(D));redo.length=0;S.liveSnap=true}fn();drawStage();drawRight()}
function undo(){if(!hist.length)return;redo.push(JSON.stringify(D));D=JSON.parse(hist.pop());S.sel=S.sel.filter(byId);drawAll()}
function redoIt(){if(!redo.length)return;hist.push(JSON.stringify(D));D=JSON.parse(redo.pop());S.sel=S.sel.filter(byId);drawAll()}

/* ---------- colour maths ---------- */
const hex2rgb=h=>{h=h.replace('#','');if(h.length===3)h=[...h].map(c=>c+c).join('');const n=parseInt(h,16);return[(n>>16)&255,(n>>8)&255,n&255]};
const rgb2hex=(r,g,b)=>'#'+[r,g,b].map(v=>clamp(Math.round(v),0,255).toString(16).padStart(2,'0')).join('').toUpperCase();
const rgba=(h,a)=>{const[r,g,b]=hex2rgb(h);return`rgba(${r},${g},${b},${a})`};
function rgb2cmyk(r,g,b){const k=1-Math.max(r,g,b)/255;if(k>=1)return[0,0,0,100];return[(1-r/255-k)/(1-k),(1-g/255-k)/(1-k),(1-b/255-k)/(1-k),k].map(v=>Math.round(v*100))}
const cmyk2rgb=(c,m,y,k)=>[c,m,y].map(v=>255*(1-v/100)*(1-k/100));
function rgb2hsl(r,g,b){r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;let h=0,s=0;if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h*=60}return[Math.round(h),Math.round(s*100),Math.round(l*100)]}
function hsl2rgb(h,s,l){s/=100;l/=100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));return[f(0)*255,f(8)*255,f(4)*255]}
function fmtColor(hex,mode){const[r,g,b]=hex2rgb(hex);return mode==='HEX'?hex.toUpperCase():mode==='RGB'?`${r}, ${g}, ${b}`:mode==='CMYK'?rgb2cmyk(r,g,b).join(', '):rgb2hsl(r,g,b).join(', ')}
function parseColor(v,mode){if(mode==='HEX'){v=v.trim().replace(/^#?/,'#');return/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v)?rgb2hex(...hex2rgb(v)):null}const n=v.split(/[\s,]+/).filter(Boolean).map(Number);if(n.some(isNaN))return null;if(mode==='RGB'&&n.length===3)return rgb2hex(...n);if(mode==='CMYK'&&n.length===4)return rgb2hex(...cmyk2rgb(...n));if(mode==='HSL'&&n.length===3)return rgb2hex(...hsl2rgb(...n));return null}

/* ---------- rendering helpers ---------- */
function bgStyle(b){
  const L=[],Z=[],Pz=[],op=b.op==null?1:b.op,a=c=>op<1?rgba(c,op):c;
  if(b.pat){const p=PATS[b.pat](rgba(b.patColor,b.patOp));p.i.forEach((x,i)=>{L.push(x);Z.push(p.s[i]);Pz.push(p.p?p.p.split(',')[i]:'0 0')})}
  let col='transparent';
  if(b.type==='solid')col=a(b.color);
  else if(b.type==='gradient'){const g=b.grad,st=g.stops.map(a).join(',');L.push(g.kind==='Linear'?`linear-gradient(${g.angle}deg,${st})`:g.kind==='Radial'?`radial-gradient(circle,${st})`:`conic-gradient(from ${g.angle}deg,${st},${a(g.stops[0])})`);Z.push('100% 100%');Pz.push('0 0')}
  else{L.push('repeating-conic-gradient(#E4E4E4 0 25%,#fff 0 50%)');Z.push('16px 16px');Pz.push('0 0')}
  return`background-color:${col};background-image:${L.join(',')||'none'};background-size:${Z.join(',')||'auto'};background-position:${Pz.join(',')||'0 0'};`;
}
const KINDS=['Illustrations','Photos'];
/* stand-in pictures: the real library is licensed, so the demo draws a known subject and uses a plain shape for anything else */
const EMO=Object.fromEntries(SUBJ.flatMap(g=>g[1]).map(([n,e])=>[n.toLowerCase(),e]));
function imgSvg(term,kind,i,cover){
  const ph=kind==='Photos',e=EMO[term.toLowerCase()],v=cover?0:i%4;let bg,art;
  if(e){
    const t=(x,y,s,r)=>e[0]==='<'?`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s/100})">${e}</g>`:`<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle" dominant-baseline="central" transform="rotate(${r} ${x} ${y})">${e}</text>`;
    const a=(ph?['#8A6A4F','#3E5148','#4C4F6B','#9C6B5A']:['#FFFFFF','#FBF3E4','#EDF5EC','#FBEFEB'])[(i+(ph?0:v))%4];
    bg=ph?`<radialGradient id="g" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient><rect width="300" height="300" fill="${a}"/><rect width="300" height="300" fill="url(#g)"/><ellipse cx="150" cy="244" rx="92" ry="12" opacity=".25"/>`:`<rect width="300" height="300" fill="${a}"/>`;
    art=[t(150,154,cover?190:176,0),t(108,172,120,-14)+t(194,136,120,12),t(150,104,100,0)+t(98,200,100,-10)+t(202,200,100,10),t(150,154,196,-20)][v];
  }else{
    const pal=ph?[['#6B4F3A','#C9A27E'],['#2F3E46','#84A98C'],['#3D405B','#E07A5F'],['#5F4B8B','#E6C7E6']]:[['#F3EDE2','#C8552B'],['#EBF5EB','#195C21'],['#FFF4D6','#E9B44C'],['#E8F0FA','#2F5D8A']],[a,b]=pal[i%4];
    const sh=['<circle cx="150" cy="130" r="62"/>','<rect x="88" y="70" width="124" height="124" rx="22"/>','<polygon points="150,58 222,196 78,196"/>','<ellipse cx="150" cy="132" rx="86" ry="52"/>'][(i+term.length)%4];
    bg=`<rect width="300" height="300" fill="${a}"/>`;
    art=`<g fill="${b}" opacity="${ph?.55:.9}">${sh}</g><text x="150" y="262" text-anchor="middle" font-family="Roboto,Arial" font-size="24" fill="${ph?'#fff':b}">${esc(term)} ${i+1}</text>`;
  }
  return'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300">${bg}${art}</svg>`);
}
function qrSvg(text,color,bg){
  let h=2166136261;for(const c of text){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}const n=21;let r='';
  const rnd=()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return(h>>>0)/4294967296};
  const finder=(x,y)=>(x<7&&y<7)||(x>=n-7&&y<7)||(x<7&&y>=n-7);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){let on;if(finder(x,y)){const fx=x<7?x:x-(n-7),fy=y<7?y:y-(n-7);on=fx===0||fx===6||fy===0||fy===6||(fx>=2&&fx<=4&&fy>=2&&fy<=4)}else on=rnd()>.5;if(on)r+=`<rect x="${x+2}" y="${y+2}" width="1.02" height="1.02"/>`}
  return`<svg viewBox="0 0 25 25" shape-rendering="crispEdges">${bg?`<rect width="25" height="25" fill="${bg}"/>`:''}<g fill="${color}">${r}</g></svg>`;
}
const EAN_L=['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011'];
const EAN_G=['0100111','0110011','0011011','0100001','0011101','0111001','0000101','0010001','0001001','0010111'];
const EAN_P=['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL'];
const inv=s=>[...s].map(c=>c==='0'?'1':'0').join('');
function checkDigit(d){let s=0;[...d].reverse().forEach((c,i)=>s+=+c*(i%2===0?3:1));return(10-s%10)%10}
function barcodeSvg(type,num,o={}){
  const fg=o.color||'#1C1C1C',bg=o.bg===undefined?'#FFFFFF':o.bg,txt=o.hrt!==false,H=txt?76:64;
  const full=type==='UPC-A'?'0'+num:num,par=EAN_P[+full[0]];let bits='101';
  for(let i=1;i<=6;i++)bits+=par[i-1]==='L'?EAN_L[+full[i]]:EAN_G[+full[i]];bits+='01010';
  for(let i=7;i<=12;i++)bits+=inv(EAN_L[+full[i]]);bits+='101';
  let r='';[...bits].forEach((b,i)=>{if(b==='1')r+=`<rect x="${i+8}" y="4" width="1" height="54"/>`});
  return`<svg viewBox="0 0 111 ${H}" shape-rendering="crispEdges">${bg?`<rect width="111" height="${H}" fill="${bg}"/>`:''}<g fill="${fg}">${r}</g>${txt?`<text x="55.5" y="71" text-anchor="middle" font-family="Roboto,Arial" font-size="10" fill="${fg}">${num}</text>`:''}</svg>`;
}
function objInner(o){
  if(o.type==='text')return esc(o.text);
  if(o.type==='icon')return I(o.icon,24).replace(/width="24" height="24"/,'');
  if(o.type==='image'){const clip=o.crop==='Rectangle'?'clip-path:inset(10%);':o.crop==='Freeform'?'clip-path:polygon(50% 0,100% 30%,86% 100%,14% 100%,0 30%);':'';return`<img alt="${esc(o.name)}" src="${o.src}" style="${clip}${o.rw?'mix-blend-mode:multiply;':''}">`}
  if(o.type==='qr')return qrSvg(o.url,o.color,o.bg);
  if(o.type==='barcode')return barcodeSvg(o.btype,o.num,o);
  return'';
}
function objHTML(o,inter){
  let st=`left:${o.x}px;top:${o.y}px;width:${o.w}px;opacity:${o.op};transform:rotate(${o.rot||0}deg)${o.fh?' scaleX(-1)':''};`;
  if(o.type==='text')st+=`font-family:${fontCss(o.font)};font-size:${o.size}px;font-weight:${o.weight};font-style:${o.italic?'italic':'normal'};text-decoration:${o.under?'underline':'none'};text-transform:${o.upper?'uppercase':'none'};text-align:${o.align};color:${o.color};`;
  else st+=`height:${o.h}px;color:${o.color||'#1C1C1C'};`;
  if(o.hidden)st+='display:none;';
  const sel=inter&&S.sel.includes(o.id),ed=inter&&S.editing===o.id;
  const h=sel&&S.sel.length===1&&!ed&&!o.lk?'<i class="hnd rot" style="left:calc(50% - 6px);top:-24px"></i><i class="hnd se" style="right:-7px;bottom:-7px"></i>':'';
  return`<div class="obj ${o.type==='text'?'txt':''}${sel?' sel':''}${o.fin?' fin':''}" ${inter?`data-id="${o.id}"`:''} ${ed?'contenteditable="true"':''} style="${st}">${objInner(o)}${h}</div>`;
}
function faceHTML(f,side,inter){
  const on=inter&&S.face===f.id;
  let ad='';
  if(S.product==='pouch'&&f.id!=='Gusset'){
    if(S.opts.addons.notch)ad+=`<div class="addon fixed" style="top:22px"><span>Tear notch</span></div>`;
    if(hasZip())ad+=`<div class="addon${inter?'':' fixed'}" ${inter?'data-zip="1"':''} style="top:${D.zip}px;${inter?'':'background:repeating-linear-gradient(90deg,#B46BFF 0 6px,transparent 6px 10px);height:10px'}"><span>${S.opts.addons.zip?'Standard zipper':'Powder-proof zipper'}</span></div>`;
    if(S.opts.addons.rhole)ad+=`<div style="position:absolute;left:calc(50% - 7px);top:5px;width:14px;height:14px;border-radius:50%;border:1.5px dashed #FF7A59;z-index:3" title="Round hang hole"></div>`;
    if(S.opts.addons.ehole)ad+=`<div style="position:absolute;left:calc(50% - 16px);top:6px;width:32px;height:11px;border-radius:6px;border:1.5px dashed #FF7A59;z-index:3" title="Euro hang hole"></div>`;
    if(S.opts.addons.valve&&f.id==='Front')ad+=`<div class="valve" ${inter?'data-valve="1"':''} style="left:${D.valve.x}px;top:${D.valve.y}px"><span>Valve</span></div>`;
  }
  return`<div class="face${on?' on':''}${inter&&S.pickFace?' pick':''}" ${inter?`data-face="${f.id}"`:''} style="left:${f.x}px;top:${f.y}px;width:${f.w}px;height:${f.h}px;${bgStyle(bgOf(f.id,side))}">${objsOn(f.id,side).map(o=>objHTML(o,inter)).join('')}${inter?ad:ad.replace(/<span>.*?<\/span>/g,'')}${inter&&S.product==='pouch'&&f.id!=='Gusset'?`<i class="sealb" style="inset:${sealPx()}px"></i>`:''}</div>`;
}
function stageMini(side,scale){const p=prod();return`<div style="position:relative;width:${p.stage[0]*scale}px;height:${p.stage[1]*scale}px;flex:none"><div class="mini" style="width:${p.stage[0]}px;height:${p.stage[1]}px;transform:scale(${scale})">${p.faces.map(f=>faceHTML(f,side,false)).join('')}</div></div>`}
function faceMini(fid,side,scale){const f=prod().faces.find(x=>x.id===fid);return`<div class="mini" style="width:${f.w}px;height:${f.h}px;transform:scale(${scale})">${faceHTML({...f,x:0,y:0},side,false)}</div>`}

/* ---------- toast, modal ---------- */
let toastT;
function toast(msg,o={}){const t=$('#toast');t.className=o.err?'err':'';t.innerHTML=`<span>${esc(msg)}</span>${o.act?`<button type="button">${esc(o.act)}</button>`:''}`;t.hidden=false;if(o.act)$('button',t).onclick=()=>{t.hidden=true;o.fn()};clearTimeout(toastT);toastT=setTimeout(()=>t.hidden=true,o.ms||4200)}
function modal(html,bind,cls=''){const m=$('#modal');m.innerHTML=`<div class="dlg${cls}" role="dialog" aria-modal="true"><button type="button" class="ib dx" data-close aria-label="Close">${F('close')}</button>${html}</div>`;m.hidden=false;$$('[data-close]',m).forEach(b=>b.onclick=closeModal);if(bind)bind(m);const f=$('.pri',m)||$('.btn',m);if(f)f.focus()}
function closeModal(){$('#modal').hidden=true;S.brush=null}
/* Log in is asked for by Save, Generate, a font upload, Remove Background and Checkout, same as live, and by Enhance and the save mark. What the customer
   was doing carries on afterwards. */
const WHY={design:'Designs you save are kept in your account.',checkout:'You need an account to check out.',code:'You need an account to generate codes.',save:'Files you save are kept in your account.',font:'Fonts you upload are kept in your account.',view:'Your brand and library are kept in your account.',rmbg:'You need an account to remove backgrounds.',hd:'You need an account to enhance images.'};
function needLogin(why,then){if(S.user)return then();modal(`<h2>Log in to continue</h2><p class="mut">${WHY[why]}</p><div class="acts"><button type="button" class="btn" data-close>Cancel</button><button type="button" class="btn pri" id="lg">Log in</button></div>`,m=>{$('#lg',m).onclick=()=>{closeModal();logIn();then()}})}
/* The Save button shows the status itself, so the toolbar keeps its size: Save with a dot (something isn't saved), Saving…, Saved,
   and Try again when it didn't go through. The time of the last save is in the tooltip, which stays open with the reason after a
   failed save. A save fails here when the browser is offline. Once logged in, changes are also saved every 3 minutes, as on live. */
const SV={todo:['','Save'],busy:['loader-circle','Saving…'],ok:['check','Saved'],fail:['triangle-alert','Try again']},SVMSG='Couldn’t save. Check your connection.';
const snapD=()=>JSON.stringify([S.product,D,{...S.opts,ask:''}],(k,v)=>k==='src'&&v?v.length+v.slice(-24):v);
let svT,svChk,svAuto;
function drawSave(){
  const b=$('#t-save');if(!b)return;const[ic,label]=SV[S.sv],last=S.saved?'Last saved at '+S.saved:'';
  b.dataset.st=S.sv;b.setAttribute('aria-disabled',S.sv==='busy');b.innerHTML=`<span class="svi">${ic?I(ic,20):F('save')}</span><span class="bl">${label}</span>`;
  b.setAttribute('aria-label',S.sv==='todo'?'Save':S.sv==='fail'?'Couldn’t save. Try again':label);
  $('#t-save-tip').textContent=S.sv==='fail'?SVMSG+(last?' '+last+'.':''):last||'Not saved yet';
}
function saveNow(){
  clearTimeout(svT);clearTimeout(svAuto);svAuto=0;S.sv='busy';drawSave();const now=snapD();
  svT=setTimeout(()=>{
    if(!navigator.onLine){S.sv='fail';return drawSave()}
    S.saved=new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit',hour12:false});S.snap=now;S.sv='ok';drawSave();checkSaved()},900);
}
/* after any change to the design or the options: back to Save, or still Saved when an undo brings back what was saved */
function checkSaved(){
  clearTimeout(svChk);svChk=setTimeout(()=>{if(S.sv==='busy')return;const same=S.snap===snapD();
    if(!same&&S.user&&!svAuto)svAuto=setTimeout(saveNow,180000);if(S.sv==='fail')return;const st=same?'ok':'todo';if(st!==S.sv){S.sv=st;drawSave()}},120);
}
/* same as live: logging in saves the design. The account behind the demo already holds a few things from earlier designs, so
   both states of My Assets can be seen */
function logIn(){
  const pic=(name,saved,src)=>({id:uid(),name,saved,from:true,src,nw:1200,nh:1200});S.user=true;
  S.uploads.push(pic('morning-roast-outline.svg','logo',sampleLogo(true)),pic('leaf-branch.svg','lib',imgSvg('Leaves','Illustrations',0)),pic('coffee-beans.jpg','lib',imgSvg('Coffee beans','Photos',1)));
  S.fonts.push({name:'Morning Serif',css:"Georgia,'Times New Roman',serif"});
  S.generated.push({id:uid(),type:'qr',url:'https://example.com/our-story',color:'#1C1C1C',bg:'#FFFFFF',at:today(),saved:'lib',from:true});
  /* after what asked for the login has run, so a code that was just generated is saved too */
  setTimeout(saveNow);drawPanel();drawFtb();
}

/* ---------- adding objects ---------- */
function addObj(o){
  if(!S.face){toast('Select a face on the dieline first.',{err:true});S.pickFace=true;drawStage();return false}
  const f=prod().faces.find(x=>x.id===S.face),w=Math.min(o.w||80,f.w-16),h=o.h?o.h*(w/(o.w||80)):0;
  const n=objsOn(S.face).length;
  commit(()=>{const ob=Object.assign({id:uid(),side:S.side,face:S.face,x:Math.round((f.w-w)/2)+(n%4)*6,y:Math.round(Math.min(f.h-(h||30)-8,Math.max(8,(f.h-(h||30))/2+(n%4)*6))),w,h,rot:0,op:1,color:'#1C1C1C'},o,{w,h});D.objs.push(ob);S.sel=[ob.id]});
  return true;
}
const addText=(text,size,weight)=>addObj({type:'text',name:text,text,font:'Inter',size,weight,italic:false,under:false,align:'center',w:200,h:0});
function addIcon(it){const go=()=>{if(S.face){const k=it.n+'|'+(it.c||'');S.recent=[k,...S.recent.filter(x=>x!==k)].slice(0,12)}addObj({type:'icon',name:it.k.charAt(0).toUpperCase()+it.k.split(' ')[0].slice(1),icon:it.n,color:it.c||'#1C1C1C',w:64,h:64,lock:true})};/* the check before a certification mark is P2: shown only with the notes on */if(it.cert&&!S.certOk&&AN.on){S.certPending=it;drawPanel()}else go()}
const addImage=(src,name,nw,nh)=>{const r=nw&&nh?nh/nw:1;return addObj({type:'image',name,src,nw:nw||600,w:r>1?Math.round(120/r):120,h:r>1?120:Math.round(120*r),lock:true})};

/* ---------- shell: top toolbar, bottom toolbar, rail ---------- */
function applyShell(){const a=$('#app');a.classList.toggle('pc',!S.panelOpen);a.classList.toggle('oc',!S.optsOpen);a.classList.toggle('nr',!S.rulers);$('#mid').classList.toggle('hs',prod().sides.length>1)}
function reflow(){fit();drawStage()}
function drawTop(){
  $('#top').innerHTML=`<div class="seg" role="group" aria-label="Units">${['inch','mm'].map(u=>`<button type="button" class="${S.unit===u?'on':''}" data-unit="${u}" aria-pressed="${S.unit===u}">${u}</button>`).join('')}</div>
  <span class="vr"></span>
  <div class="tgrp"><span class="tipw"><button type="button" class="btn" id="t-save" aria-describedby="t-save-tip"></button><span class="ttip" id="t-save-tip" role="tooltip" aria-live="polite"></span></span><button type="button" class="btn" id="t-dl" aria-label="Download dieline" title="Download dieline">${F('download')}<span class="bl">Dieline</span></button><button type="button" class="ib" id="t-more" aria-label="More" aria-haspopup="menu">${F('more')}</button></div>`;
  drawSave();$('#t-save').onclick=()=>{if(S.sv!=='busy')needLogin('design',saveNow)};
  $('#t-dl').onclick=()=>toast('This demo doesn’t create the dieline file.');
  /* Rename and Duplicate are P2, the tutorial is P1: listed only while the walkthrough notes are on */
  $('#t-more').onclick=e=>menuPop(e.currentTarget,[['Rename',null,'P2'],['Duplicate',null,'P2'],['Show tutorial',null,'P1']]);
  $$('[data-unit]').forEach(b=>b.onclick=()=>{S.unit=b.dataset.unit;drawTop();drawStage();drawRight()});
}
function setZoom(z){S.auto=false;S.zoom=clamp(Math.round(z*20)/20,.5,2);drawStage()}
function drawBot(){
  const pct=Math.round(S.zoom*100)+'%',sw=(id,on,ic,label,tip)=>`<button type="button" class="ib${on?' on':''}" id="${id}" aria-label="${label}" title="${tip}" aria-pressed="${on}">${F(ic)}</button>`;
  $('#bot').innerHTML=`<div class="tgrp"><button type="button" class="ib" id="t-undo" aria-label="Undo" title="Undo"${hist.length?'':' disabled'}>${F('undo')}</button><button type="button" class="ib" id="t-redo" aria-label="Redo" title="Redo"${redo.length?'':' disabled'}>${F('redo')}</button></div>
  <span class="vr"></span><div class="tgrp"><button type="button" class="zb" id="z-menu" aria-label="Zoom ${pct}" aria-haspopup="menu"><b>${pct}</b>${F('chev')}</button><button type="button" class="ib${S.hand?' on':''}" id="z-hand" aria-label="Hand tool" title="Hand tool" aria-pressed="${!!S.hand}">${I('hand',20)}</button></div>
  <span class="vr"></span><div class="tgrp">${sw('z-dim',S.dims,'dims','Dimensions',S.dims?'Hide dimensions':'Show dimensions')}${sw('z-rul',S.rulers,'rulers','Rulers',S.rulers?'Hide rulers':'Show rulers')}${sw('z-snap',S.snap,'magnet','Snapping',S.snap?'Hold ⌘ / Ctrl while dragging to temporarily disable snapping.':'Turn on snapping')}</div>`;
  $('#z-dim').onclick=()=>{S.dims=!S.dims;drawStage()};$('#z-rul').onclick=()=>{S.rulers=!S.rulers;applyShell();drawStage()};$('#z-snap').onclick=()=>{S.snap=!S.snap;drawBot()};
  $('#t-undo').onclick=undo;$('#t-redo').onclick=redoIt;
  $('#z-hand').onclick=()=>{S.hand=!S.hand;$('#mid').classList.toggle('hand',S.hand);drawBot()};
  $('#z-menu').onclick=e=>menuPop(e.currentTarget,[['Zoom in',()=>setZoom(S.zoom+.1)],['Zoom out',()=>setZoom(S.zoom-.1)],['Fit to screen',()=>{S.auto=true;reflow()}],...[.5,1,1.5,2].map(v=>[v*100+'%',()=>setZoom(v)])]);
}
function switchProduct(to){
  modal(`<h2>Switch product?</h2><p>Switching to ${P[to].name} clears your current design. This can’t be undone.</p><div class="acts"><button type="button" class="btn" data-close>Cancel</button><button type="button" class="btn pri" id="sw">Switch</button></div>`,m=>{$('#sw',m).onclick=()=>{closeModal();S.product=to;S.side=P[to].sides[0];S.face=P[to].main;S.sel=[];D=newD();hist.length=0;redo.length=0;S.opts=newOpts(to);S.pv=newPv();S.auto=true;fit();drawAll()}})
}
/* Seven entries. Six in the main group: your own files first (My Assets, with My Brand and My Library inside), then what goes on
   the packaging, and Product last (switches the packaging, rarely used). Layers stays alone at the bottom: null splits the two.
   Templates (P2) and AI (P3) go between My Assets and Text later; nothing stands in for them until then. */
const RAIL=[['assets','My Assets','f:rail-myassets'],['text','Text','f:rail-text'],['graphics','Graphics','f:rail-graphics'],['background','Background','paint-bucket'],['labels','Labels','f:rail-labels'],['product','Product','f:rail-product'],null,['layers','Layers','f:rail-layers']];
function drawRail(){
  const it=r=>{const on=S.tab===r[0]&&S.panelOpen;return`<button type="button" class="${on?'on':''}" data-tab="${r[0]}" aria-pressed="${on}"><span class="ri">${r[2].startsWith('f:')?F(r[2].slice(2)):I(r[2])}</span>${r[1]}</button>`},cut=RAIL.indexOf(null),sc=$('#rail .rmain'),top=sc?sc.scrollTop:0;
  $('#rail').innerHTML=`<div class="rmain">${RAIL.slice(0,cut).map(it).join('')}</div>${RAIL.slice(cut+1).map(it).join('')}`;$('#rail .rmain').scrollTop=top;
  $$('#rail [data-tab]').forEach(b=>b.onclick=()=>{const was=S.panelOpen;S.ltab=S.ggrp=S.isub=S.aall=null;S.tab=b.dataset.tab;S.panelOpen=true;S.certPending=null;drawRail();drawPanel();if(!was)reflow()});
}

/* ---------- panels ---------- */
const PH=(t,x='')=>`<div class="pht"><h2>${t}</h2><button type="button" class="ib" data-collapse aria-label="Collapse panel" title="Collapse panel">${F('collapse')}</button></div>${x}`;
function drawPanel(){const el=$('#panel'),sc=el.scrollTop;el.dataset.sub=S.tab==='labels'&&S.ltab?S.ltab:'';({product:pProduct,assets:pAssets,text:pText,graphics:pGraphics,background:pBackground,labels:pLabels,layers:pLayers})[S.tab](el);el.scrollTop=sc;
  $$('[data-collapse]',el).forEach(b=>b.onclick=()=>{S.panelOpen=false;drawRail();reflow()});
  if($('#wt-on'))drawWt();if(AN.list)drawNotes()}
const prodThumb=(k,s=48)=>k==='pouch'
  ?`<svg viewBox="0 0 48 48" width="${s}" height="${s}" aria-hidden="true"><path d="M13 7h22l2 31a4 4 0 0 1-4 4H15a4 4 0 0 1-4-4z" fill="#F3EDE2" stroke="#1C1C1C" stroke-width="1.25" stroke-linejoin="round"/><path d="M13.4 13h21.2" stroke="#1C1C1C" stroke-width="1.25"/></svg>`
  :`<svg viewBox="0 0 48 48" width="${s}" height="${s}" aria-hidden="true"><path d="M6 18l18-8 18 8v16l-18 8-18-8z" fill="#E7D3B5" stroke="#1C1C1C" stroke-width="1.25" stroke-linejoin="round"/><path d="M6 18l18 8 18-8M24 26v16" fill="none" stroke="#1C1C1C" stroke-width="1.25" stroke-linejoin="round"/></svg>`;
const prodNote=k=>P[k].faces.length+' faces'+(P[k].sides.length>1?', outside and inside':'');
function pProduct(el){
  const cur=S.product,others=Object.keys(P).filter(k=>k!==cur);
  el.innerHTML=`${PH('Product')}
  <div class="pcur"><span class="th">${prodThumb(cur)}</span><span class="nm"><span class="small mut">Current product</span><b>${P[cur].name}</b><span class="small mut">${prodNote(cur)}</span></span></div>
  <h3>Switch product</h3>
  <div class="grid2">${others.map(k=>`<button type="button" class="tl" data-prod="${k}"><span class="tile">${prodThumb(k,88)}</span><span class="cap">${P[k].name}</span></button>`).join('')}</div>
  <p class="mut" style="margin-top:16px">Switching clears your design. Size, material and add-ons are in Options on the right.</p>`;
  $$('[data-prod]',el).forEach(b=>b.onclick=()=>switchProduct(b.dataset.prod));
}
const sampleLogo=line=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><circle cx="150" cy="150" r="138" fill="${line?'#FFFFFF':'#195C21'}" stroke="#195C21" stroke-width="6"/><path d="M95 190c0-60 40-100 110-100-4 66-44 106-110 100z" fill="${line?'#195C21':'#EBF5EB'}"/><text x="150" y="246" text-anchor="middle" font-family="Georgia,serif" font-size="20" letter-spacing="1" fill="${line?'#195C21':'#fff'}">MORNING ROAST</text></svg>`);
/* a file that can't be used is left out. One toast says which files and why, nothing stays in the list */
const UPNO={type:'Use PNG, JPG, WebP or SVG.',size:'Files can be up to 10 MB.',read:'We couldn’t read this file.',net:'We’ll try again when you save.'};
function upToast(out){
  const q=out.map(x=>`“${x[0]}”`),n=q.length,names=n>3?`${q[0]}, ${q[1]} and ${n-2} more files`:n>1?q.slice(0,-1).join(', ')+' and '+q[n-1]:q[0],same=out.every(x=>x[1]===out[0][1]);
  toast(`Couldn’t upload ${names}. ${!same?'Use PNG, JPG, WebP or SVG, up to 10 MB each.':out[0][1]==='read'&&n>1?'We couldn’t read these files.':UPNO[out[0][1]]}`,{err:true,ms:7000});
}
function takeFiles(files,to){
  let list=[...files];
  if(list.length>10){list=list.slice(0,10);toast('You can upload 10 files at a time. The first 10 were added.',{ms:7000})}
  const out=[];let left=list.length;const done=why=>{if(why)out.push(why);if(!--left&&out.length)upToast(out)};
  /* as on live, an upload also lands on the current face, and stays there when it couldn't be sent. A logo only goes to its slot */
  const land=it=>{S.uploads.unshift(it);drawPanel();if(!to&&S.face)addImage(it.src,it.name,it.nw,it.nh)};
  list.forEach(f=>{const it={id:uid(),name:f.name,saved:to||false,t:Date.now()},no=k=>done([f.name,k]);
    if(!/^image\/(png|jpeg|webp|svg\+xml)$/.test(f.type))return no('type');if(f.size>10*1024*1024)return no('size');
    const rd=new FileReader();rd.onload=()=>{const im=new Image();im.onload=()=>{it.src=rd.result;it.nw=im.naturalWidth;it.nh=im.naturalHeight;land(it);navigator.onLine?done():no('net')};im.onerror=()=>no('read');im.src=rd.result};rd.readAsDataURL(f)});
}
/* My Assets has three groups. Uploaded in this project: every file uploaded here, saved or not. Codes made here are listed in Labels. My Brand: the logos and fonts the
   customer chose, which the Font list and later the templates read. My Library: pictures and codes saved by hand, sorted by
   type. it.saved is false (this project only), 'lib' or 'logo'. Nothing guesses what a
   logo is: it is a logo because the customer put it in that slot. it.from marks what the account brought from earlier designs. */
const IN={lib:'My Library',logo:'My Brand'};
const nameOf=it=>it.type==='qr'?it.url:it.type==='barcode'?it.btype+' '+it.num:it.name;
const findIt=id=>S.uploads.find(x=>x.id===id)||S.generated.find(x=>x.id===id);
const svBtn=(it,size,cls='')=>{const nm=esc(nameOf(it)),on=!!it.saved,code=!!it.type;return`<button type="button" class="ib sv${cls}" data-sv="${it.id}" aria-pressed="${on}"${code?'':' aria-haspopup="menu"'} aria-label="${code?(on?`Remove ${nm} from My Library`:`Save ${nm} to My Library`):on?`${nm}, saved in ${IN[it.saved]}`:`Save ${nm}`}" title="${code?(on?'Remove from My Library':'Save to My Library'):on?'Saved in '+IN[it.saved]:'Save'}">${I(on?'bookmark-check':'bookmark',size)}</button>`};
function saveTo(it,to){needLogin('save',()=>{it.saved=to;drawPanel();toast(to==='logo'?'Saved to My Brand as a logo.':'Saved to My Library.')})}
function unsave(it){const was=it.saved,L=it.type?S.generated:S.uploads,i=L.indexOf(it);it.saved=false;if(it.from)L.splice(i,1);drawPanel();
  toast(`Removed from ${IN[was]}.`,{act:'Undo',fn:()=>{it.saved=was;if(it.from)L.splice(i,0,it);drawPanel()},ms:7000})}
/* a code can only go to the library, so its mark is a switch. A picture asks where it goes: the library or the logo slot */
function markPick(b,it){
  if(it.type)return it.saved?unsave(it):saveTo(it,'lib');
  menuPop(b,it.saved==='logo'?[['Move to My Library',()=>saveTo(it,'lib')],['Remove from My Brand',()=>unsave(it)]]
    :it.saved?[['Save as logo',()=>saveTo(it,'logo')],['Remove from My Library',()=>unsave(it)]]
    :[['Save to My Library',()=>saveTo(it,'lib')],['Save as logo',()=>saveTo(it,'logo')]]);
}
/* fonts: one list for Text, the Font menu and My Brand */
function pickFont(){needLogin('font',()=>{let i=$('#font-in');if(!i){i=document.createElement('input');i.type='file';i.id='font-in';i.accept='.ttf,.otf,.woff,.woff2';i.hidden=true;document.body.appendChild(i)}i.value='';i.onchange=()=>{if(i.files[0])addFont(i.files[0])};i.click()})}
async function addFont(f){
  const name=f.name.replace(/\.[^.]+$/,'').replace(/[-_'"]+/g,' ').trim();
  try{const ff=new FontFace(name,await f.arrayBuffer());await ff.load();document.fonts.add(ff);S.fonts=[{name,css:`'${name}',sans-serif`},...S.fonts.filter(x=>x.name!==name)];drawPanel();drawFtb();toast(`Added “${name}” to My Brand.`)}
  catch(e){toast('Couldn’t read this font. Use a TTF, OTF, WOFF or WOFF2 file.',{err:true})}
}
function dropFont(name){
  const i=S.fonts.findIndex(f=>f.name===name),f=S.fonts[i],used=D.objs.filter(o=>o.font===name);S.fonts.splice(i,1);used.forEach(o=>o.font='Inter');drawPanel();drawStage();drawRight();
  toast(`Removed “${name}”.${used.length?' Text that used it is now in Inter.':''}`,{act:'Undo',fn:()=>{S.fonts.splice(i,0,f);used.forEach(o=>o.font=name);drawPanel();drawStage();drawRight()},ms:7000});
}
/* a page inside a panel: opens at the top, and Back returns to where the list was */
function subOpen(set){const p=$('#panel');S.back=p.scrollTop;set();drawPanel();p.scrollTop=0}
function subBack(set){set();drawPanel();$('#panel').scrollTop=S.back||0}
/* tiles that Labels and My Assets share */
const codeTile=g=>{const nm=esc(nameOf(g));return`<div class="tl up"><button type="button" class="tlb" data-usegen="${g.id}" aria-label="Add ${nm} to the design"><span class="tile">${g.type==='qr'?`<span class="qrt">${qrSvg(g.url,g.color,g.bg||'#FFFFFF')}</span>`:`<span class="qrt bar">${barcodeSvg(g.btype,g.num,{color:g.color,bg:g.bg,hrt:g.hrt})}</span>`}</span><span class="cap small">${nm}</span></button>${svBtn(g,14,' svx')}${g.saved?'':`<button type="button" class="ib rmx" data-rm="${g.id}" aria-label="Remove ${nm}" title="Remove">${I('x',14)}</button>`}</div>`};
function bindTiles(el){
  $$('[data-usegen]',el).forEach(b=>b.onclick=()=>placeGen(findIt(b.dataset.usegen)));
  $$('[data-sv]',el).forEach(b=>b.onclick=()=>markPick(b,findIt(b.dataset.sv)));
  $$('[data-rm]',el).forEach(b=>b.onclick=()=>{const it=findIt(b.dataset.rm),L=it.type?'generated':'uploads',i=S[L].indexOf(it);S[L].splice(i,1);drawPanel();toast(`Removed “${nameOf(it)}”.`,{act:'Undo',fn:()=>{S[L].splice(i,0,it);drawPanel()},ms:7000})});
}
/* logged out, My Library has nothing to list, so a card says what is kept there. It can be closed; the title then keeps the link.
   Label tables (P1) and templates (P2) show only with the notes on */
const libCard=()=>{const row=(ic,t,id,st)=>`<li${id?` id="${id}"`:''}${st?' class="ltr"':''}>${I(ic,18)}<span>${t}</span>${st?`<span class="ant ${st}">${ST[st][0]}</span>`:''}</li>`;
  return`<div class="card tipc libc" id="u-lib"><b>Log in to see what you’ve saved</b><button type="button" class="ib" id="u-lcx" aria-label="Close" title="Close">${F('close')}</button><ul>${row('image','Images and codes')}${row('table-2','Nutrition and Supplement Facts','u-nfd','p1')}${row('layout-template','Templates','u-tpl','p2')}</ul><button type="button" class="btn block" data-login>Log in</button></div>`};
function pAssets(el){
  const tile=u=>`<div class="tl up"><button type="button" class="tlb" data-use="${u.id}" aria-label="Add ${esc(u.name)} to the design"><span class="tile"><img src="${u.src}" alt=""></span><span class="cap small">${esc(u.name)}</span></button>${svBtn(u,14,' svx')}${u.saved?'':`<button type="button" class="ib rmx" data-rm="${u.id}" aria-label="Remove ${esc(u.name)}" title="Remove">${I('x',14)}</button>`}</div>`;
  const at=w=>S.uploads.filter(u=>u.saved===w).map(tile);
  const mine=(L,f)=>L.filter(x=>!x.from).sort((a,b)=>(b.t||0)-(a.t||0)).map(f),here=mine(S.uploads,tile);
  /* name, tiles, how many show before See all */
  const G={here:['Uploaded in this project',here,6],logo:['Logo',at('logo'),2],images:['Images',at('lib'),3],codes:['Codes',S.generated.filter(g=>g.saved).map(codeTile),3]};
  if(S.aall&&!G[S.aall][1].length)S.aall=null;
  if(S.aall)el.innerHTML=`${PH(`<button type="button" class="ib" id="u-back" aria-label="Back to My Assets" title="Back to My Assets">${I('arrow-left',20)}</button>${G[S.aall][0]}`)}<div class="grid3">${G[S.aall][1].join('')}</div>`;
  else{
    const lib=G.images[1].length+G.codes[1].length;
    const all=k=>G[k][1].length>G[k][2]?`<button type="button" class="link" data-all="${k}" aria-label="See all in ${G[k][0]}">See all</button>`:'';
    const some=k=>G[k][1].slice(0,G[k][2]).join('');
    const view=S.user?'':'<button type="button" class="link" data-login>Log in to view</button>';
    el.innerHTML=`${PH('My Assets')}
    <button type="button" class="drop" id="u-file"><b>Upload files</b><span>Logos, photos, illustrations, patterns</span><span>PNG, JPG, WebP or SVG, up to 10 MB each</span></button>
    <input type="file" id="u-in-file" accept=".png,.jpg,.jpeg,.webp,.svg" multiple hidden><input type="file" id="u-in-logo" accept=".png,.jpg,.jpeg,.webp,.svg" multiple hidden>
    ${S.tipOff?'':`<div class="card tipc" id="u-fa"><b>Finished artwork?</b><button type="button" class="ib" id="u-fax" aria-label="Close" title="Close">${F('close')}</button><p class="mut">Upload a print-ready dieline to skip designing. Get a 3D preview and a price.</p><button type="button" class="link" id="u-fago">Upload dieline</button></div>`}
    <h3 id="u-here-h"><span>Uploaded in this project</span>${all('here')}</h3>
    ${G.here[1].length?`<div class="grid3" id="u-here">${some('here')}</div>`:'<p class="mut" id="u-here">Files you upload appear here.</p>'}
    
    <h3 class="cross" id="u-brand-h"><span>My Brand</span>${view}</h3>
    <div class="subh" id="u-logo-h"><span>Logo</span>${all('logo')}</div>
    <div class="grid3" id="u-logo">${some('logo')}<button type="button" class="tl addt" id="u-addlogo"><span class="tile">${F('plus')}</span><span class="cap small">Add logo</span></button></div>
    <div class="subh" id="u-fonts-h"><span>Fonts</span></div>
    <div class="stack" id="u-fonts" style="gap:8px">${S.fonts.map(f=>`<div class="li"><span class="nm" style="font-family:${f.css}">${esc(f.name)}</span><button type="button" class="ib" data-frm="${esc(f.name)}" aria-label="Remove ${esc(f.name)}" title="Remove">${I('x',16)}</button></div>`).join('')}<button type="button" class="btn block" id="u-font">Upload a font</button></div>
    ${RESV('u-brandc','p3','Brand colors','品牌色，不一定做。')}
    <h3 class="cross" id="u-lib-h"><span>My Library</span>${S.libOff?view:''}</h3>
    ${!S.user?(S.libOff?'':libCard()):lib?['images','codes'].filter(k=>G[k][1].length).map(k=>`<div class="subh" id="u-${k}-h"><span>${G[k][0]}</span>${all(k)}</div><div class="grid3" id="u-${k}">${some(k)}</div>`).join(''):'<p class="mut" id="u-lib">Images and codes you save appear here. Use them in any project.</p>'}
    ${S.user?RESV('u-nfd','p1','Saved label data','填过的营养表。')+RESV('u-tpl','p2','My templates','自己存的模板。'):''}`;
    if($('#u-lcx'))$('#u-lcx').onclick=()=>{S.libOff=true;drawPanel();$('#u-lib-h [data-login]').focus()};
    const pick=$('#u-in-file'),z=$('#u-file');
    pick.onchange=e=>takeFiles(e.target.files);$('#u-in-logo').onchange=e=>takeFiles(e.target.files,'logo');
    z.onclick=()=>pick.click();z.ondragover=e=>{e.preventDefault();z.classList.add('over')};z.ondragleave=()=>z.classList.remove('over');z.ondrop=e=>{e.preventDefault();z.classList.remove('over');takeFiles(e.dataTransfer.files)};
    /* a tip: once closed it doesn't come back */
    if(!S.tipOff){$('#u-fago').onclick=()=>toast('This demo stays in the designer.');$('#u-fax').onclick=()=>{S.tipOff=true;drawPanel();$('#u-file').focus()}}
    $('#u-addlogo').onclick=()=>needLogin('save',()=>$('#u-in-logo').click());
    $('#u-font').onclick=pickFont;
  }
  if($('#u-back'))$('#u-back').onclick=()=>subBack(()=>{S.aall=null});
  $$('[data-all]',el).forEach(b=>b.onclick=()=>subOpen(()=>{S.aall=b.dataset.all}));
  $$('[data-login]',el).forEach(b=>b.onclick=()=>needLogin('view',()=>{}));
  $$('[data-frm]',el).forEach(b=>b.onclick=()=>dropFont(b.dataset.frm));
  $$('[data-use]',el).forEach(b=>b.onclick=()=>{const u=findIt(b.dataset.use);addImage(u.src,u.name,u.nw,u.nh)});
  bindTiles(el);
}
function pText(el){
  el.innerHTML=`${PH('Text')}<button type="button" class="btn block" id="x-add">Add a text box</button>
  <h3>Fonts</h3><div class="stack"><button type="button" class="btn block" id="x-font">Upload a font</button><button type="button" class="btn block" id="x-man">Manage fonts</button></div>
  <p class="mut" style="margin-top:16px">Select text on the canvas to change its font, size and color. Double-click to edit the words.</p>
  ${RESV('x-req','p3','Styles','艺术字：现成的文字样式，净含量、成分表也在里面。')}`;
  $('#x-add').onclick=()=>addText('Your text here',18,400);
  $('#x-font').onclick=pickFont;
  $('#x-man').onclick=()=>{S.tab='assets';S.aall=null;drawRail();drawPanel();$('#u-fonts-h').scrollIntoView({block:'start'})};
}
const iconMatches=q=>ICONS.flatMap(([g,its])=>its.filter(it=>hasIconOrAny(it)&&(it.k.includes(q)||g.toLowerCase().includes(q))));
const hasIconOrAny=it=>!window.lucide||hasIcon(it.n);
const filt=it=>S.ifilt==='All'||(S.ifilt==='Color'?!!it.c:!it.c);
const ICPAGE=24;
/* Graphics: one search over two tabs. Results of both show together under All, each with its own See all. Icons opens with a row
   per group, and See all opens the whole group. Images opens with things people draw on a pack. These groups are the P2 version:
   Flow B goes out with the live categories and filters. A group or a subject opens as a page with a back arrow, as on live. */
function pGraphics(el){
  if(S.certPending){const it=S.certPending;
    el.innerHTML=`${PH('Graphics')}<div class="card warn"><div class="row" style="margin-bottom:8px"><span style="color:${it.c||'#1C1C1C'}">${I(it.n,40)}</span><b>Check before using this mark</b></div><p>Only use this mark if it applies to this product and you have permission to use it. Adding it to your design does not certify your product.</p><div class="row" style="margin-top:12px"><button type="button" class="btn sm" id="c-no">Cancel</button><button type="button" class="btn sm pri" id="c-ok">Add mark</button></div></div>`;
    $('#c-no').onclick=()=>{S.certPending=null;drawPanel()};$('#c-ok').onclick=()=>{S.certOk=true;S.certPending=null;addIcon(it);drawPanel()};return}
  const ph='Search icons and images',on=t=>S.q&&S.gall?t==='all':S.gtab===t&&!(S.q&&S.gall);
  el.innerHTML=`${PH('Graphics',`<div class="search">${F('search')}<input id="g-q" type="search" placeholder="${ph}" aria-label="${ph}" value="${esc(S.q)}">${S.q?`<button type="button" class="clr" id="g-clr" aria-label="Clear search">${F('close')}</button>`:''}</div>`)}
  <div class="tabs" role="tablist">${[...(S.q?[['all','All']]:[]),['icons','Icons'],['images','Images']].map(t=>`<button type="button" role="tab" aria-selected="${on(t[0])}" class="${on(t[0])?'on':''}" data-gt="${t[0]}">${t[1]}</button>`).join('')}</div>
  ${S.q||S.ggrp!=null||S.isub?'':RESV('g-p2','p2','Categories, filters','这是重新分类后的效果。Flow B 上线时先用线上的分类和筛选。')}
  <div id="g-res"></div>`;
  const inp=$('#g-q');inp.oninput=()=>{const had=!!$('#g-clr');S.q=inp.value;S.imgN=16;S.icN=ICPAGE;S.ggrp=S.isub=null;if(!had)S.gall=true;if(had!==!!S.q){drawPanel();const i=$('#g-q');i.focus();i.setSelectionRange(i.value.length,i.value.length)}else gResults()};
  if($('#g-clr'))$('#g-clr').onclick=()=>{S.q='';drawPanel();$('#g-q').focus()};
  $$('[data-gt]',el).forEach(b=>b.onclick=()=>{S.gall=b.dataset.gt==='all';if(!S.gall)S.gtab=b.dataset.gt;drawPanel()});
  gResults();
}
function gResults(){
  const el=$('#g-res'),q=S.q.trim().toLowerCase(),term=q?S.q.trim():S.isub;let h='';
  const cell=it=>`<button class="cell" data-ic="${it.n}|${it.c||''}" aria-label="${esc(it.k)}" title="${esc(it.k)}" style="color:${it.c||'#1C1C1C'}">${I(it.n,32)}${it.cert?'<span class="tag">Mark</span>':''}</button>`;
  const others=()=>{if(!q)return'';const a=[];const ni=iconMatches(q).length;
    if(S.gtab!=='icons'&&ni)a.push(`<button class="link" data-go="icons">View ${ni} ${ni===1?'match':'matches'} in Icons</button>`);
    if(S.gtab!=='images')a.push(`<button class="link" data-go="images">Search Images for “${esc(S.q.trim())}”</button>`);return a.join('<br>')};
  const empty=what=>`<div class="card" style="margin-top:12px"><b>No ${what} match “${esc(S.q.trim())}”</b><p class="mut" style="margin-top:6px">Check the spelling or try another word.</p>${others()}</div>`;
  const labelsHit=/\b(qr|barcode|bar code|upc|ean)\b/.test(q)?`<div class="card" style="margin-top:12px">QR codes and barcodes are made in Labels. <button class="link" data-golabels>Go to Labels</button></div>`:'';
  const back=(name,to)=>`<button type="button" class="back" id="g-back" aria-label="Back to ${to}">${I('arrow-left',20)}<span>${esc(name)}</span></button>`;
  const more=on=>on?'<button type="button" class="btn block" id="g-more" style="margin-top:12px">Load more</button>':'';
  const pic=(i)=>`<button class="cell" data-im="${i}" aria-label="${esc(term)} ${i+1}"><img src="${imgSvg(term,S.imgKind,i)}" alt=""></button>`;
  if(q&&S.gall){const r=iconMatches(q),sec=(t,go)=>`<h3 class="gh"><span>${t}</span>${go?`<button type="button" class="link" data-go="${go}" aria-label="See all ${t.toLowerCase()}">See all</button>`:''}</h3>`;
    h+=labelsHit+sec('Icons',r.length>8?'icons':'')+(r.length?`<div class="grid4">${r.slice(0,8).map(cell).join('')}</div>`:`<p class="mut">No icons match “${esc(term)}”.</p>`)+sec('Images','images')+`<div class="grid4">${Array.from({length:8},(_,i)=>pic(i)).join('')}</div>`;
  }else if(S.gtab==='icons'){
    const grp=!q&&S.ggrp!=null?ICONS[S.ggrp]:null;
    if(grp)h+=back(grp[0],'all icons');
    else if(!q){const all=ICONS.flatMap(g=>g[1]),rec=S.recent.map(k=>all.find(x=>x.n+'|'+(x.c||'')===k)).filter(Boolean),show=S.recentAll?rec:rec.slice(0,4);
      h+=`<h3 class="first" id="g-rec"><span>Recently used</span>${rec.length>4?`<button type="button" class="link" id="g-recall">${S.recentAll?'Show less':'View all'}</button>`:''}</h3>${rec.length?`<div class="grid4">${show.map(it=>`<div class="rc">${cell(it)}<button type="button" class="ib rmx" data-rrm="${it.n}|${it.c||''}" aria-label="Remove ${esc(it.k)} from recently used" title="Remove">${I('x',12)}</button></div>`).join('')}</div>`:'<p class="mut">Icons you use appear here.</p>'}`}
    h+=`<div class="chips" id="g-colors" style="margin:${q||grp?12:20}px 0 12px" role="group" aria-label="Icon color">${['All','Black','Color'].map(f=>`<button class="chip${S.ifilt===f?' on':''}" data-if="${f}" aria-pressed="${S.ifilt===f}">${f}</button>`).join('')}</div>`;
    if(q||grp){const r=(q?iconMatches(q):grp[1].filter(hasIconOrAny)).filter(filt);h+=r.length?`<div class="grid4">${r.slice(0,S.icN).map(cell).join('')}</div>${more(r.length>S.icN)}`:q?empty('icons'):'<p class="mut">No icons in this color.</p>'}
    else h+=ICONS.map(([g,its],i)=>{const r=its.filter(hasIconOrAny).filter(filt);return r.length?`<h3 class="gh"><span>${esc(g)}</span>${r.length>4?`<button type="button" class="link" data-grp="${i}" aria-label="See all ${esc(g)}">See all</button>`:''}</h3><div class="grid4">${r.slice(0,4).map(cell).join('')}</div>`:''}).join('');
    h+=labelsHit;
  }else if(term){
    h+=`${q?'':back(term,'all images')}<div class="chips" id="g-kinds" style="margin:12px 0" role="group" aria-label="Image type">${KINDS.map(f=>`<button class="chip${S.imgKind===f?' on':''}" data-ik="${f}" aria-pressed="${S.imgKind===f}">${f}</button>`).join('')}</div>
      <div class="grid4">${Array.from({length:S.imgN},(_,i)=>pic(i)).join('')}</div>${more(S.imgN<48)}${labelsHit}`;
  }else{
    h+=`<p class="mut small" style="margin:12px 0 0">Images come from a third-party library.</p>`+SUBJ.map(([g,its],i)=>`<h3 class="gh"${i?'':' id="g-themes" style="margin-top:16px"'}><span>${esc(g)}</span></h3><div class="grid4">${its.map(([n],j)=>`<button type="button" class="tl" data-subj="${esc(n)}"><span class="tile cv"><img src="${imgSvg(n,'Illustrations',j+i,1)}" alt=""></span><span class="cap small">${esc(n)}</span></button>`).join('')}</div>`).join('');
  }
  el.innerHTML=h;
  $$('[data-if]',el).forEach(b=>b.onclick=()=>{S.ifilt=b.dataset.if;S.icN=ICPAGE;gResults()});
  $$('[data-ik]',el).forEach(b=>b.onclick=()=>{S.imgKind=b.dataset.ik;S.imgN=16;gResults()});
  $$('[data-grp]',el).forEach(b=>b.onclick=()=>subOpen(()=>{S.ggrp=+b.dataset.grp;S.icN=ICPAGE}));
  $$('[data-subj]',el).forEach(b=>b.onclick=()=>subOpen(()=>{S.isub=b.dataset.subj;S.imgN=16}));
  if($('#g-back',el))$('#g-back',el).onclick=()=>subBack(()=>{if(S.gtab==='icons')S.ggrp=null;else S.isub=null});
  if($('#g-more',el))$('#g-more',el).onclick=()=>{if(S.gtab==='icons')S.icN+=ICPAGE;else S.imgN+=16;gResults()};
  if($('#g-recall',el))$('#g-recall',el).onclick=()=>{S.recentAll=!S.recentAll;gResults()};
  $$('[data-rrm]',el).forEach(b=>b.onclick=()=>{S.recent=S.recent.filter(k=>k!==b.dataset.rrm);gResults()});
  $$('[data-ic]',el).forEach(b=>b.onclick=()=>{const[n,c]=b.dataset.ic.split('|');const it=ICONS.flatMap(g=>g[1]).find(x=>x.n===n&&(x.c||'')===c);addIcon(it)});
  $$('[data-im]',el).forEach(b=>b.onclick=()=>addImage(imgSvg(term,S.imgKind,+b.dataset.im),term+' '+(+b.dataset.im+1),1200));
  $$('[data-go]',el).forEach(b=>b.onclick=()=>{S.gtab=b.dataset.go;S.gall=false;drawPanel()});
  $$('[data-golabels]',el).forEach(b=>b.onclick=()=>{S.tab='labels';S.ltab=/qr/.test(q)?'qr':'barcode';drawRail();drawPanel()});
}
function swatches(cur,attr){return`<div class="row wrap">${QUICK.map(c=>`<button class="sw${cur.toUpperCase()===c?' on':''}" style="background:${c}" data-${attr}="${c}" aria-label="${c}"></button>`).join('')}<button class="sw custom" data-${attr}-custom aria-label="Custom color"></button></div>`}
function pBackground(el){
  if(!S.face){el.innerHTML=`${PH('Background')}<div class="card" id="b-none"><b>Select a face</b><p class="mut" style="margin:6px 0 0">Click a face on the dieline to change its background.</p></div>`;return}
  const b=bgOf(S.face),others=prod().faces.filter(f=>f.id!==S.face);if(b.op==null)b.op=1;
  const opF=`<div class="field" style="margin-top:10px"><label for="b-op">Opacity <span class="mut" style="font-weight:400">${Math.round(b.op*100)}%</span></label><input id="b-op" type="range" min="0" max="100" value="${Math.round(b.op*100)}"></div>`;
  el.innerHTML=`${PH('Background')}
  <div class="facebar"><span>Editing <b>${S.face}</b>${prod().sides.length>1?' · '+S.side:''}</span><button class="link" id="b-change">Change</button></div>
  <div class="seg" style="width:100%" role="group" aria-label="Fill type">${[['solid','Solid'],['gradient','Gradient'],['transparent','None']].map(t=>`<button style="flex:1" class="${b.type===t[0]?'on':''}" data-bt="${t[0]}">${t[1]}</button>`).join('')}</div>
  ${b.type==='solid'?`<h3>Color</h3>${swatches(b.color,'bc')}<p class="mut small" style="margin-top:8px">${fmtColor(b.color,'HEX')} · CMYK ${fmtColor(b.color,'CMYK')}</p>${opF}`:''}
  ${b.type==='gradient'?`<h3>Gradient</h3><div class="row"><select class="inp" id="b-gk" aria-label="Gradient type">${['Linear','Radial','Angular'].map(k=>`<option${b.grad.kind===k?' selected':''}>${k}</option>`).join('')}</select>${b.grad.kind!=='Radial'?`<input class="inp" id="b-ga" type="number" min="0" max="360" value="${b.grad.angle}" aria-label="Angle in degrees" style="width:92px">`:''}</div>
    <div class="row wrap" style="margin-top:10px">${b.grad.stops.map((c,i)=>`<span class="row" style="gap:2px"><button class="sw" style="background:${c}" data-stop="${i}" aria-label="Color stop ${i+1}, ${c}"></button>${b.grad.stops.length>2?`<button class="ib" style="width:24px;height:24px" data-stoprm="${i}" aria-label="Remove color stop ${i+1}">${I('x',14)}</button>`:''}</span>`).join('')}${b.grad.stops.length<5?`<button class="btn sm" id="b-addstop">${I('plus',16)}Add color</button>`:''}</div>${opF}`:''}
  ${b.type==='transparent'?`<p class="mut" style="margin-top:12px">No background color. The material shows through.</p>`:''}
  <h3>Pattern</h3><div class="grid4">${PATS.map((p,i)=>`<button class="pat${b.pat===i?' on':''}" data-pat="${i}" aria-label="${PATNAMES[i]}" title="${PATNAMES[i]}" style="${p?bgStyle({type:'solid',color:'#fff',pat:i,patColor:'#1C1C1C',patOp:.55}):''}">${p?'':I('ban',18)}</button>`).join('')}</div>
  ${b.pat?`<h3>Pattern color</h3>${swatches(b.patColor,'pc')}<div class="field" style="margin-top:10px"><label for="b-po">Pattern opacity <span class="mut" style="font-weight:400">${Math.round(b.patOp*100)}%</span></label><input id="b-po" type="range" min="5" max="100" value="${Math.round(b.patOp*100)}"></div>`:''}
  <button class="btn block" id="b-apply" style="margin-top:20px"${others.length?'':' disabled'}>${I('copy',18)}Apply to other faces</button>`;
  $('#b-change').onclick=()=>{S.pickFace=true;S.sel=[];drawStage();toast('Click a face on the dieline.')};
  $$('[data-bt]',el).forEach(x=>x.onclick=()=>commit(()=>{b.type=x.dataset.bt}));
  $$('[data-bc]',el).forEach(x=>x.onclick=()=>commit(()=>{b.color=x.dataset.bc}));
  $$('[data-pc]',el).forEach(x=>x.onclick=()=>commit(()=>{b.patColor=x.dataset.pc}));
  $$('[data-bc-custom]',el).forEach(x=>x.onclick=()=>colorPop(x,b.color,c=>live(()=>{b.color=c}),drawPanel,true));
  $$('[data-pc-custom]',el).forEach(x=>x.onclick=()=>colorPop(x,b.patColor,c=>live(()=>{b.patColor=c}),drawPanel,true));
  $$('[data-pat]',el).forEach(x=>x.onclick=()=>commit(()=>{b.pat=+x.dataset.pat}));
  $$('[data-stop]',el).forEach(x=>x.onclick=()=>colorPop(x,b.grad.stops[+x.dataset.stop],c=>live(()=>{b.grad.stops[+x.dataset.stop]=c}),drawPanel));
  $$('[data-stoprm]',el).forEach(x=>x.onclick=()=>commit(()=>{b.grad.stops.splice(+x.dataset.stoprm,1)}));
  if($('#b-addstop'))$('#b-addstop').onclick=()=>commit(()=>{b.grad.stops.push('#195C21')});
  if($('#b-gk'))$('#b-gk').onchange=e=>commit(()=>{b.grad.kind=e.target.value});
  if($('#b-ga'))$('#b-ga').onchange=e=>commit(()=>{b.grad.angle=clamp(+e.target.value||0,0,360)});
  if($('#b-po')){$('#b-po').oninput=e=>live(()=>{b.patOp=+e.target.value/100});$('#b-po').onchange=()=>{S.liveSnap=false;drawPanel()}}
  if($('#b-op')){$('#b-op').oninput=e=>live(()=>{b.op=+e.target.value/100});$('#b-op').onchange=()=>{S.liveSnap=false;drawPanel()}}
  const HINT={Color:'Copies the color or gradient and its opacity. Each face keeps its own pattern.',Pattern:'Copies the pattern, its color and opacity. Each face keeps its own color.',Both:'Copies the color and the pattern.'};
  $('#b-apply').onclick=()=>modal(`<h2>Apply ${S.face} background to other faces</h2>
    <div class="field"><span class="lbl">What to copy</span><div class="seg" id="ap-what">${['Color','Pattern','Both'].map((w,i)=>`<button type="button" class="${i===0?'on':''}" data-w="${w}" aria-pressed="${i===0}">${w}</button>`).join('')}</div><span class="small mut" id="ap-hint">${HINT.Color}</span></div>
    <div class="field" style="margin-top:16px" id="ap-faces"><span class="lbl">Faces${prod().sides.length>1?' · '+S.side:''}</span>${others.map(f=>`<label class="ck"><input type="checkbox" checked value="${f.id}">${f.id}</label>`).join('')}</div>
    <p class="mut small" style="margin:12px 0 0">This copies once. Later changes only affect the face you’re editing.</p>
    <div class="acts"><button type="button" class="btn" data-close>Cancel</button><button type="button" class="btn pri" id="ap-go">Apply</button></div>`,m=>{
      let what='Color';$$('[data-w]',m).forEach(x=>x.onclick=()=>{what=x.dataset.w;$$('[data-w]',m).forEach(y=>{y.classList.toggle('on',y===x);y.setAttribute('aria-pressed',y===x)});$('#ap-hint',m).textContent=HINT[what]});
      $('#ap-go',m).onclick=()=>{const ids=$$('input:checked',m).map(i=>i.value);if(!ids.length){toast('Choose at least one face.',{err:true});return}closeModal();
        commit(()=>ids.forEach(id=>{const t=bgOf(id);if(what!=='Pattern'){t.type=b.type;t.color=b.color;t.op=b.op;t.grad=JSON.parse(JSON.stringify(b.grad))}if(what!=='Color'){t.pat=b.pat;t.patColor=b.patColor;t.patOp=b.patOp}}));
        toast(`Background applied to ${ids.length} ${ids.length===1?'face':'faces'}.`,{act:'Undo',fn:undo,ms:7000})}});
}
function upcState(){const t=S.lab.btype,n=S.lab.num.replace(/\D/g,''),need=t==='UPC-A'?12:13;
  if(!n)return{msg:''};if(n.length===need-1)return{ok:true,num:n+checkDigit(n),msg:`Check digit ${checkDigit(n)} will be added.`};
  if(n.length===need){const c=checkDigit(n.slice(0,-1));return +n.slice(-1)===c?{ok:true,num:n,msg:'Check digit is correct.'}:{err:true,msg:`The last digit should be ${c}. Check the number.`}}
  return{err:true,msg:`Enter ${need-1} or ${need} digits. You entered ${n.length}.`}}
function pLabels(el){
  const L=S.lab;
  /* first screen: one card per tool. Each tool opens as a full page, so the nutrition table has room when it comes */
  if(!S.ltab){
    const made=S.generated.filter(g=>!g.from).sort((a,b)=>(b.t||0)-(a.t||0)).map(codeTile);
    el.innerHTML=`${PH('Labels')}
    <div class="stack" style="gap:12px">
      <button type="button" class="lcard" data-lt="qr"><span class="th">${I('qr-code',24)}</span><span class="tx2"><b>QR Code</b><span class="mut">A link or text people can scan</span></span>${I('chevron-right',20)}</button>
      <button type="button" class="lcard" data-lt="barcode"><span class="th">${F('rail-labels')}</span><span class="tx2"><b>Barcode</b><span class="mut">UPC-A or EAN-13 for retail</span></span>${I('chevron-right',20)}</button>
      ${RESV('l-nf','p1','Nutrition Facts, Supplement Facts','营养表也放在这里，点进去是一整页。')}
    </div>${made.length?`<h3 id="l-made-h"><span>Generated in this project</span></h3><div class="grid3" id="l-made">${made.join('')}</div>`:''}`;bindTiles(el);
    $$('[data-lt]',el).forEach(b=>b.onclick=()=>{S.ltab=b.dataset.lt;L.editId=null;drawPanel()});
    return;
  }
  const st=upcState(),qr=S.ltab==='qr',kind=qr?'qr':'barcode';
  const ed=L.editId&&byId(L.editId)&&byId(L.editId).type===kind?byId(L.editId):null;
  const fg=qr?L.qrColor:L.bFg,bg=qr?L.qrBg:L.bBg,clear=qr?L.qrClear:L.bClear;
  const colorField=(label,val,attr)=>`<div class="field"><span class="lbl">${label}</span>${swatches(val,attr)}<span class="small mut">CMYK ${fmtColor(val,'CMYK')}</span></div>`;
  const numHint=L.btype==='UPC-A'?'Enter 11 digits and we add the check digit, or enter all 12.':'Enter 12 digits and we add the check digit, or enter all 13.';
  const prevOf=s=>qr?qrSvg(L.url||' ',fg,clear?null:bg):s.ok?barcodeSvg(L.btype,s.num,{color:fg,bg:clear?null:bg,hrt:L.bText}):'';
  const preview=prevOf(st);
  el.innerHTML=`${PH(`<button type="button" class="ib" id="l-back" aria-label="Back to Labels" title="Back to Labels">${I('arrow-left',20)}</button>${qr?'QR Code':'Barcode'}`)}
  <div class="stack" style="gap:14px">
  ${qr?`<div class="field"><label for="l-url">Content</label><input class="inp" id="l-url" value="${esc(L.url)}" placeholder="https://example.com" aria-describedby="l-urlh"><span id="l-urlh" class="small mut">A web address or any text.</span></div>`
  :`<div class="field"><span class="lbl">Barcode format</span><div class="seg">${['UPC-A','EAN-13'].map(v=>`<button type="button" class="${L.btype===v?'on':''}" data-bt2="${v}" aria-pressed="${L.btype===v}">${v}</button>`).join('')}</div></div>
    <div class="field"><label for="l-num">Number</label><input class="inp${st.err?' bad':''}" id="l-num" inputmode="numeric" value="${esc(L.num)}" placeholder="${L.btype==='UPC-A'?'03600029145':'400638133393'}" aria-describedby="l-msg"><span id="l-msg" class="small ${st.err?'errtxt':'mut'}">${st.msg||numHint}</span></div>
    <label class="ck"><input type="checkbox" id="l-hrt"${L.bText?' checked':''}>Human readable text</label>`}
    ${colorField('Foreground',fg,'qc')}
    ${clear?'':colorField('Background',bg,'qg')}
    <label class="ck"><input type="checkbox" id="l-clear"${clear?' checked':''}>Transparent background</label>
    <div class="row"><span class="lprev${qr?'':' wide'}${clear?' clr':''}">${preview}</span><span class="mut small">Keep strong contrast between the code and its background so it scans.</span></div>
    <button type="button" class="btn pri block" id="l-gen">${ed?'Update':'Generate'}</button>
  </div>`;
  $('#l-back').onclick=()=>{S.ltab=null;L.editId=null;drawPanel()};
  if($('#l-url'))$('#l-url').oninput=e=>{L.url=e.target.value.trim();$('.lprev',el).innerHTML=prevOf(st)};
  $$('[data-qc]',el).forEach(x=>x.onclick=()=>{L[qr?'qrColor':'bFg']=x.dataset.qc;drawPanel()});
  $$('[data-qc-custom]',el).forEach(x=>x.onclick=()=>colorPop(x,fg,c=>{L[qr?'qrColor':'bFg']=c},drawPanel,true));
  $$('[data-qg]',el).forEach(x=>x.onclick=()=>{L[qr?'qrBg':'bBg']=x.dataset.qg;drawPanel()});
  $$('[data-qg-custom]',el).forEach(x=>x.onclick=()=>colorPop(x,bg,c=>{L[qr?'qrBg':'bBg']=c},drawPanel,true));
  $('#l-clear').onchange=e=>{L[qr?'qrClear':'bClear']=e.target.checked;drawPanel()};
  if($('#l-hrt'))$('#l-hrt').onchange=e=>{L.bText=e.target.checked;drawPanel()};
  $$('[data-bt2]',el).forEach(x=>x.onclick=()=>{L.btype=x.dataset.bt2;drawPanel()});
  if($('#l-num'))$('#l-num').oninput=e=>{L.num=e.target.value;const s=upcState(),m=$('#l-msg');e.target.classList.toggle('bad',!!s.err);m.className='small '+(s.err?'errtxt':'mut');m.textContent=s.msg||numHint;$('.lprev',el).innerHTML=prevOf(s)};
  $('#l-gen').onclick=()=>{
    let v;
    if(qr){if(!L.url){toast('Enter what the QR code should contain.',{err:true});return}v={url:L.url,color:fg,bg:clear?null:bg}}
    else{const s=upcState();if(!s.ok){toast(s.msg||'Enter the barcode number.',{err:true});return}v={btype:L.btype,num:s.num,color:fg,bg:clear?null:bg,hrt:L.bText}}
    if(ed){commit(()=>{Object.assign(ed,v);if(!qr){ed.name=v.btype;ed.h=Math.round(ed.w*(v.hrt?76:64)/111)}});const g=S.generated.find(x=>x.id===ed.gid);if(g)Object.assign(g,v,{at:today()});toast('Code updated.');drawPanel();return}
    needLogin('code',()=>{const g=Object.assign({id:uid(),type:kind,at:today(),t:Date.now(),saved:false},v);S.generated.unshift(g);if(placeGen(g))toast('Added to the design.',{act:'View codes',fn:seeMade,ms:7000})})};
}
function seeMade(){S.tab='labels';S.ltab=null;S.lab.editId=null;S.panelOpen=true;drawRail();drawPanel();reflow();$('#l-made-h').scrollIntoView({block:'start'})}
function placeGen(g){
  const ok=g.type==='qr'?addObj({type:'qr',name:'QR code',url:g.url,color:g.color,bg:g.bg,gid:g.id,w:72,h:72}):addObj({type:'barcode',name:g.btype,btype:g.btype,num:g.num,color:g.color,bg:g.bg,hrt:g.hrt,gid:g.id,w:120,h:g.hrt===false?69:82});
  drawPanel();return ok}
let dragLayer=null;
function pLayers(el){
  const list=D.objs.filter(o=>o.side===S.side).slice().reverse(),so=selObjs(),canG=so.length>1,canU=so.some(o=>o.g);
  const th=o=>o.type==='text'?I('type',20):o.type==='image'?`<img src="${o.src}" alt="">`:o.type==='icon'?I(o.icon,20,null,2):(o.type==='qr'?I('qr-code',20):F('rail-labels'));
  const gids=[...new Set(D.objs.filter(o=>o.g).map(o=>o.g))],gname=g=>'Group '+(gids.indexOf(g)+1);
  const at=id=>list.findIndex(x=>x.id===id);
  const row=(o,sub)=>`<div class="ly${sub?' sub':''}${S.sel.includes(o.id)?' on':''}${o.hidden?' hid':''}${o.lk?' lk':''}" draggable="true" data-l="${o.id}" tabindex="0"><span class="th">${th(o)}</span>${S.rename===o.id?`<input class="rn" id="ly-rn" value="${esc(o.name)}" aria-label="Layer name">`:`<span class="nm">${esc(o.name)}</span>${o.fin?`<span class="fin" title="${o.fin}" role="img" aria-label="Finish: ${o.fin}">${I('stamp',14)}</span>`:''}<span class="fc">${o.face}</span>`}<span class="ud"${at(o.id)===0?' id="ly-up"':''}><button type="button" class="ib" data-up="${o.id}" aria-label="Move ${esc(o.name)} up" title="Move up"${at(o.id)===0?' disabled':''}>${I('chevron-up',14)}</button><button type="button" class="ib" data-dn="${o.id}" aria-label="Move ${esc(o.name)} down" title="Move down"${at(o.id)===list.length-1?' disabled':''}>${I('chevron-down',14)}</button></span><button type="button" class="ib" data-lk="${o.id}" aria-label="${o.lk?'Unlock':'Lock'} ${esc(o.name)}" title="${o.lk?'Unlock':'Lock'}" aria-pressed="${!!o.lk}">${I(o.lk?'lock':'lock-open',18)}</button><button type="button" class="ib" data-eye="${o.id}" aria-label="${o.hidden?'Show':'Hide'} ${esc(o.name)}">${I(o.hidden?'eye-off':'eye',20)}</button></div>`;
  let h='';const done={};
  list.forEach(o=>{if(!o.g){h+=row(o);return}if(done[o.g])return;done[o.g]=1;const mem=list.filter(x=>x.g===o.g),open=!S.gcol[o.g],all=mem.every(x=>S.sel.includes(x.id));
    h+=`<div class="ly grp${all?' on':''}" data-g="${o.g}" tabindex="0"><button type="button" class="ib" data-gx="${o.g}" aria-expanded="${open}" aria-label="${open?'Collapse':'Expand'} ${gname(o.g)}">${I(open?'chevron-down':'chevron-right',16)}</button><span class="th">${I('folder',20)}</span><span class="nm">${gname(o.g)}</span></div>${open?mem.map(x=>row(x,true)).join(''):''}`});
  el.innerHTML=`${PH('Layers','<p>Top of the list is in front. To select several, hold Shift and click.</p>')}
  <div class="row" style="margin-bottom:12px"><button type="button" class="btn sm" id="ly-g"${canG?'':' disabled'}>Group</button><button type="button" class="btn sm" id="ly-u"${canU?'':' disabled'}>Ungroup</button></div>
  ${list.length?`<div class="lys">${h}</div><p class="mut small" style="margin-top:12px">Drag or use the arrows to reorder. Double-click a name to rename it.</p>`:'<p class="mut" id="ly-none">Add artwork to see its layers here.</p>'}`;
  $('#ly-g').onclick=groupSel;$('#ly-u').onclick=ungroupSel;
  $$('[data-up]',el).forEach(b=>b.onclick=e=>{e.stopPropagation();mvLayer(b.dataset.up,1)});
  $$('[data-dn]',el).forEach(b=>b.onclick=e=>{e.stopPropagation();mvLayer(b.dataset.dn,-1)});
  $$('[data-eye]',el).forEach(b=>b.onclick=e=>{e.stopPropagation();commit(()=>{const o=byId(b.dataset.eye);o.hidden=!o.hidden})});
  $$('[data-lk]',el).forEach(b=>b.onclick=e=>{e.stopPropagation();commit(()=>{const o=byId(b.dataset.lk);o.lk=!o.lk})});
  $$('[data-gx]',el).forEach(b=>b.onclick=e=>{e.stopPropagation();S.gcol[b.dataset.gx]=!S.gcol[b.dataset.gx];drawPanel()});
  $$('[data-g]',el).forEach(r=>r.onclick=e=>{if(e.target.closest('[data-gx]'))return;pick(D.objs.find(o=>o.g===r.dataset.g).id,e.shiftKey);drawAll()});
  $$('[data-l]',el).forEach(r=>{const id=r.dataset.l;
    r.onclick=e=>{if(e.target.closest('input,[data-eye],[data-lk],.ud'))return;pick(id,e.shiftKey);drawAll()};
    r.ondblclick=e=>{if(e.target.closest('[data-eye],[data-lk],.ud'))return;S.rename=id;drawPanel();const i=$('#ly-rn');i.focus();i.select()};
    r.ondragstart=()=>{dragLayer=id};r.ondragover=e=>e.preventDefault();
    r.ondrop=e=>{e.preventDefault();if(!dragLayer||dragLayer===id)return;commit(()=>{const a=D.objs,from=a.findIndex(o=>o.id===dragLayer),it=a.splice(from,1)[0],to=a.findIndex(o=>o.id===id);a.splice(to+1,0,it)});dragLayer=null}});
  const rn=$('#ly-rn');if(rn){const done=()=>{const v=rn.value.trim(),id=S.rename;S.rename=null;if(v&&v!==byId(id).name)commit(()=>{byId(id).name=v});else drawPanel()};rn.onblur=done;rn.onkeydown=e=>{if(e.key==='Enter')rn.blur();if(e.key==='Escape'){S.rename=null;drawPanel()}}}
}
/* one step towards the front (1) or the back (-1), among the objects on this side */
function mvLayer(id,dir){const same=D.objs.filter(o=>o.side===S.side),i=same.findIndex(o=>o.id===id),j=i+dir;if(i<0||j<0||j>=same.length)return;commit(()=>{const a=D.objs,x=a.indexOf(same[i]),y=a.indexOf(same[j]);[a[x],a[y]]=[a[y],a[x]]})}
function groupSel(){const so=selObjs();if(so.length<2)return;commit(()=>{const g=uid();so.forEach(o=>o.g=g)});toast('Grouped '+so.length+' objects.')}
function ungroupSel(){if(selObjs().some(o=>o.g))commit(()=>selObjs().forEach(o=>delete o.g))}

/* ---------- lining things up ----------
   Everything is measured on the face an object sits on, in stage units. A group counts as one thing. */
const r2=v=>Math.round(v*100)/100;
const faceOf=id=>prod().faces.find(f=>f.id===id);
/* text has no stored height: read it from the page, whatever the zoom */
const ht=o=>{if(o.type!=='text')return o.h;const el=$(`#stage .obj[data-id="${o.id}"]`);return el&&el.offsetWidth?el.offsetHeight*o.w/el.offsetWidth:o.size*1.2};
/* the outer box on the flat; a rotated object uses the box around it */
function box(o){const f=faceOf(o.face),h=ht(o),a=(o.rot||0)*Math.PI/180,c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a)),W=o.w*c+h*s,H=o.w*s+h*c,cx=f.x+o.x+o.w/2,cy=f.y+o.y+h/2;return{l:cx-W/2,r:cx+W/2,t:cy-H/2,b:cy+H/2,cx,cy}}
const uni=bs=>{const l=Math.min(...bs.map(b=>b.l)),r=Math.max(...bs.map(b=>b.r)),t=Math.min(...bs.map(b=>b.t)),b=Math.max(...bs.map(q=>q.b));return{l,r,t,b,cx:(l+r)/2,cy:(t+b)/2}};
const units=so=>{const m=new Map();so.forEach(o=>{const k=o.g||o.id;m.set(k,[...(m.get(k)||[]),o])});return[...m.values()]};
/* what a dragged object can line up with: the face's centre lines and edges, the seal boundary, the edges and centres of the rest */
function snapLines(f,skip){
  const x=[],y=[],add=(a,v,k,c,b)=>a.push({v,k,c,b});
  add(x,f.x+f.w/2,'mid',true);add(y,f.y+f.h/2,'mid',true);
  [f.x,f.x+f.w].forEach(v=>add(x,v,'edge'));[f.y,f.y+f.h].forEach(v=>add(y,v,'edge'));
  if(S.product==='pouch'&&f.id!=='Gusset'){const s=sealPx();[f.x+s,f.x+f.w-s].forEach(v=>add(x,v,'seal'));[f.y+s,f.y+f.h-s].forEach(v=>add(y,v,'seal'))}
  objsOn(f.id).forEach(o=>{if(o.hidden||skip.has(o.id))return;const b=box(o);[b.l,b.r].forEach(v=>add(x,v,'obj',false,b));add(x,b.cx,'obj',true,b);[b.t,b.b].forEach(v=>add(y,v,'obj',false,b));add(y,b.cy,'obj',true,b)});
  return{x,y};
}
/* p: the moving edges (e) and centre (c). Edges meet edges, centres meet centres; the closest one within 6 screen pixels wins */
const nearest=(lines,p)=>{let d=null;const t=6/S.zoom;lines.forEach(l=>(l.c?[p.c]:p.e).forEach(v=>{const q=l.v-v;if(Math.abs(q)<=t&&(d===null||Math.abs(q)<Math.abs(d)-.01))d=q}));return d};
const hits=(lines,p)=>lines.filter(l=>(l.c?[p.c]:p.e).some(v=>Math.abs(l.v-v)<.05));
const snapOn=e=>S.snap&&!e.metaKey&&!e.ctrlKey;
function drawGuides(f,b,vx,hy,dist){
  let g=$('#gd');if(!g){g=document.createElement('div');g.id='gd';$('#stage').appendChild(g)}
  g.style.setProperty('--u',1/S.zoom+'px');
  const V=l=>{const a=l.b?Math.min(l.b.t,b.t):f.y,z=l.b?Math.max(l.b.b,b.b):f.y+f.h;return`<i class="v${l.k==='mid'?' mid':''}" style="left:${l.v}px;top:${a}px;height:${z-a}px"></i>`};
  const H=l=>{const a=l.b?Math.min(l.b.l,b.l):f.x,z=l.b?Math.max(l.b.r,b.r):f.x+f.w;return`<i class="h${l.k==='mid'?' mid':''}" style="top:${l.v}px;left:${a}px;width:${z-a}px"></i>`};
  const d=b.t-f.y;
  g.innerHTML=vx.map(V).join('')+hy.map(H).join('')+(dist&&d>1?`<i class="v d" style="left:${b.cx}px;top:${f.y}px;height:${d}px"></i><b style="left:${b.cx}px;top:${f.y+d/2}px">${lenLabel(d/PX_IN)}</b>`:'');
}
const AL=[['l','f:al-left','Align left'],['cx','f:al-cx','Align center'],['r','f:al-right','Align right'],['t','f:al-top','Align top'],['cy','f:al-cy','Align middle'],['b','f:al-bottom','Align bottom']];
/* one object or one group lines up with its face, several line up with each other */
function alignSel(k){
  const so=selObjs(),us=units(so),f=faceOf(so[0].face),ref=us.length>1?uni(so.map(box)):{l:f.x,r:f.x+f.w,t:f.y,b:f.y+f.h,cx:f.x+f.w/2,cy:f.y+f.h/2};
  commit(()=>us.forEach(u=>{if(u.some(o=>o.lk))return;const b=uni(u.map(box)),d=ref[k]-b[k],x='lcxr'.includes(k);u.forEach(o=>{if(x)o.x=r2(o.x+d);else o.y=r2(o.y+d)})}));
}
/* same gap between neighbours; the two outer ones stay where they are */
function distributeSel(ax){
  const lo=ax==='x'?'l':'t',hi=ax==='x'?'r':'b',mid=ax==='x'?'cx':'cy',us=units(selObjs()).map(u=>({u,b:uni(u.map(box))})).sort((p,q)=>p.b[mid]-q.b[mid]);
  const span=us[us.length-1].b[hi]-us[0].b[lo],gap=(span-us.reduce((n,q)=>n+q.b[hi]-q.b[lo],0))/(us.length-1);let at=us[0].b[lo];
  commit(()=>us.forEach(q=>{const d=at-q.b[lo];at+=q.b[hi]-q.b[lo]+gap;if(q.u.some(o=>o.lk))return;q.u.forEach(o=>{o[ax]=r2(o[ax]+d)})}));
}
/* front and back count within a face: objects on other faces never overlap */
const canMove=dir=>{const a=D.objs.filter(o=>o.side===S.side);return a.some((o,i)=>S.sel.includes(o.id)&&a.some((q,j)=>(dir>0?j>i:j<i)&&q.face===o.face&&!S.sel.includes(q.id)))};
function reorder(how){commit(()=>{
  const on=o=>S.sel.includes(o.id),rest=D.objs.filter(o=>o.side!==S.side);let a=D.objs.filter(o=>o.side===S.side);
  if(how==='front')a=[...a.filter(o=>!on(o)),...a.filter(on)];
  else if(how==='back')a=[...a.filter(on),...a.filter(o=>!on(o))];
  else{const up=how==='up';(up?a.filter(on).reverse():a.filter(on)).forEach(o=>{const i=a.indexOf(o),q=up?a.findIndex((n,j)=>j>i&&n.face===o.face&&!on(n)):a.findLastIndex((n,j)=>j<i&&n.face===o.face&&!on(n));if(q<0)return;a.splice(i,1);a.splice(q,0,o)})}
  D.objs=[...rest,...a]})}
/* arrow keys: one step per press, ten with Shift; a run of presses is one Undo */
let nudged={t:0,ids:''};
function nudge(key,n){
  const so=selObjs().filter(o=>!o.lk);if(!so.length)return;const now=Date.now(),ids=S.sel.join();
  if(now-nudged.t>700||nudged.ids!==ids){hist.push(JSON.stringify(D));redo.length=0}nudged={t:now,ids};
  const d={ArrowLeft:[-n,0],ArrowRight:[n,0],ArrowUp:[0,-n],ArrowDown:[0,n]}[key];so.forEach(o=>{o.x=r2(o.x+d[0]);o.y=r2(o.y+d[1])});drawStage();drawRight();
}
/* The PRD leaves the print minimum open. Barcodes use what the live dieline export checks (30 x 12 mm), QR codes 20 mm, only so the reminder can be shown */
const smallCode=o=>{const mm=v=>v/PX_IN*25.4;return o.type==='barcode'?mm(o.w)<30||mm(o.h)<12:o.type==='qr'&&mm(o.w)<20};
/* how light a color is, 0 to 1. A scanner needs dark on light; the .4 gap is ours, the PRD gives no number */
const lightOf=h=>{const[r,g,b]=hex2rgb(h);return(.2126*r+.7152*g+.0722*b)/255};
const scanRisk=o=>!isCode(o)?'':smallCode(o)?'small':lightOf(o.bg||bgOf(o.face,o.side).color||'#FFFFFF')-lightOf(o.color||'#1C1C1C')<.4?'color':'';
function pick(id,add){const o=byId(id);if(!o)return;const mates=o.g?D.objs.filter(x=>x.g===o.g).map(x=>x.id):[id];
  if(add){if(S.sel.includes(id))S.sel=S.sel.filter(x=>!mates.includes(x));else S.sel=[...new Set([...S.sel,...mates])]}else S.sel=mates;
  if(o.face!==S.face){S.face=o.face}}

/* ---------- stage ---------- */
function drawStage(){
  const p=prod(),st=$('#stage'),tight=S.product==='box';st.style.width=p.stage[0]+'px';st.style.height=p.stage[1]+'px';st.style.zoom=S.zoom;
  const dm=S.opts.sizeMode==='Custom'?S.opts.cdim:p.sizes[S.opts.size],pouch=S.product==='pouch';
  /* faces, then the guide lines that never print: crease lines, dimension lines, the seal width */
  st.innerHTML=p.faces.map(f=>faceHTML(f,S.side,true)+`<div class="fname${S.face===f.id?' on':''}" style="left:${f.x+(tight?6:0)}px;top:${f.y+(tight?3:-19)}px">${f.id}</div>`).join('')
    +p.creases.map(c=>`<i class="crease ${c[3]}" style="left:${c[0]}px;top:${c[1]}px;${c[3]==='h'?'width':'height'}:${c[2]}px"></i>`).join('')
    +(S.dims?p.dimsAt.map(m=>`<div class="dimln ${m[1]}" style="left:${m[2]}px;top:${m[3]}px;${m[1]==='h'?'width':'height'}:${m[4]}px"><span>${lenLabel(dm[m[0]])}</span></div>`).join('')
    +(pouch?`<div class="dimln seal" style="left:20px;top:408px"><span>Seal ${lenLabel(sealPx()/PX_IN)}</span></div>`:''):'');
  $('#lgd').innerHTML=`<i></i><span>Trim line</span>${pouch?'<i class="seal"></i><span>Seal boundary</span>':'<i class="crease"></i><span>Crease line</span>'}<span class="cap2">These lines won’t be printed.</span>`;
  const hint=S.pickFace?'Click a face on the dieline':!S.face&&p.faces.length>1?'Select a face to start adding to it':'';
  $('#cvx').innerHTML=`${twoSided()?`<div class="seg" role="group" aria-label="Side">${p.sides.map(s=>`<button type="button" class="${S.side===s?'on':''}" data-side="${s}" aria-pressed="${S.side===s}">${s}</button>`).join('')}</div>`:''}${hint?`<span class="hint">${hint}</span>`:''}`;
  $$('[data-side]').forEach(b=>b.onclick=()=>{if(S.side===b.dataset.side)return;S.side=b.dataset.side;S.sel=[];S.face=null;drawAll()});
  if(S.editing){const e=$(`.obj[data-id="${S.editing}"]`);if(e){e.focus();const r=document.createRange();r.selectNodeContents(e);const s=getSelection();s.removeAllRanges();s.addRange(r);
    e.onblur=()=>{const o=byId(S.editing),v=e.innerText.replace(/\n+$/,'');S.editing=null;if(o&&v&&v!==o.text)commit(()=>{o.text=v;if(/^(Your text here|Heading|Subheading|Body text)$/.test(o.name))o.name=v.slice(0,24)});else drawAll()};
    e.onkeydown=ev=>{if(ev.key==='Escape')e.blur();ev.stopPropagation()}}}
  drawSelBox();drawBot();drawRulers();drawFtb();checkSaved();
}
function drawRulers(){
  const app=$('#app').getBoundingClientRect(),st=$('#stage').getBoundingClientRect(),inch=S.unit==='inch';
  const pu=(inch?PX_IN:PX_IN/25.4)*S.zoom,step=inch?(pu>=36?1:pu>=18?2:5):([10,20,50,100].find(s=>s*pu>=36)||200),sp=step*pu;
  const mk=(o,len,min)=>{let h='';for(let n=Math.floor((min-o)/sp);o+n*sp<len;n++){const x=o+n*sp,m=x+sp/2;if(x>=min)h+=`<i style="--p:${x.toFixed(1)}px"></i><b style="--p:${x.toFixed(1)}px">${n*step}</b>`;if(m>=min&&m<len)h+=`<i class="m" style="--p:${m.toFixed(1)}px"></i>`}return h};
  let L=1e9,T=1e9,R=-1e9,B=-1e9;if(!S.editing)selObjs().forEach(o=>{const el=$(`#stage .obj[data-id="${o.id}"]`);if(!el||o.hidden)return;const r=el.getBoundingClientRect();L=Math.min(L,r.left);T=Math.min(T,r.top);R=Math.max(R,r.right);B=Math.max(B,r.bottom)});const rg=R>L;
  $('#rulerT').innerHTML=(rg?`<em style="left:${L-app.left}px;width:${R-L}px"></em>`:'')+mk(st.left-app.left,app.width,30);$('#rulerL').innerHTML=(rg?`<em style="top:${T-app.top}px;height:${B-T}px"></em>`:'')+mk(st.top-app.top,app.height,18);$('#rulerC').textContent=inch?'in':'mm';
}
const zvBad=()=>{const a=S.opts.addons;return !!a.valve&&hasZip()&&Math.abs(D.valve.y+11-(D.zip+5))<18};
const valveBad=()=>{const a=S.opts.addons;return zvBad()||(!!a.valve&&!!a.notch&&Math.abs(D.valve.y+11-25)<18)};
const zipBad=()=>{const a=S.opts.addons;return zvBad()||(hasZip()&&!!a.notch&&Math.abs(D.zip-22)<14)};
const together=()=>S.editing?[]:selObjs().filter(o=>!o.hidden&&!o.lk);
function drawSelBox(){
  const so=together(),b=so.length>1?uni(so.map(box)):null;S.mb=b;if(!b)return;
  const d=document.createElement('div');d.id='mbox';d.style.cssText=`left:${b.l}px;top:${b.t}px;width:${b.r-b.l}px;height:${b.b-b.t}px`;d.innerHTML='<i class="hnd se" style="right:-7px;bottom:-7px"></i>';$('#stage').appendChild(d);
}
let drag=null,lastDown=null;
/* hand tool: a drag moves the canvas, not what is on it */
$('#scroll').addEventListener('pointerdown',e=>{if(!S.hand)return;e.stopPropagation();e.preventDefault();closePop();const sc=$('#scroll');drag={k:'pan',x0:e.clientX,y0:e.clientY,sl:sc.scrollLeft,st:sc.scrollTop};$('#mid').classList.add('panning')},true);
/* the dotted canvas around the dieline: a press there clears the selection and starts a marquee, as on the dieline itself */
$('#scroll').addEventListener('pointerdown',e=>{const sc=$('#scroll');if(S.hand||e.target!==sc||e.offsetX>sc.clientWidth||e.offsetY>sc.clientHeight)return;closePop();S.sel=[];drawAll();drag={k:'marq',x0:e.clientX,y0:e.clientY,moved:false};e.preventDefault()});
$('#stage').addEventListener('pointerdown',e=>{
  if(S.editing&&e.target.closest('.obj[contenteditable]'))return;
  const z=S.zoom,hn=e.target.closest('.hnd'),zp=e.target.closest('[data-zip]'),vp=e.target.closest('[data-valve]'),ob=e.target.closest('.obj[data-id]'),fc=e.target.closest('[data-face]');
  closePop();
  if(zp){drag={k:'zip',y0:e.clientY,v0:D.zip,before:JSON.stringify(D)};e.preventDefault();return}
  if(vp){drag={k:'valve',x0:e.clientX,y0:e.clientY,v0:{...D.valve},before:JSON.stringify(D)};e.preventDefault();return}
  if(hn&&hn.parentElement.id==='mbox'){const so=together();
    drag={k:'msize',b:uni(so.map(box)),f:faceOf(so[0].face),x0:e.clientX,y0:e.clientY,items:so.map(o=>{const q=box(o);return{o,w:o.w,h:ht(o),s:o.size,cx:q.cx,cy:q.cy,f:faceOf(o.face)}}),before:JSON.stringify(D)};e.preventDefault();return}
  if(hn){const o=byId(S.sel[0]),el=hn.parentElement,r=el.getBoundingClientRect();drag={k:hn.classList.contains('rot')?'rot':'size',o,f:faceOf(o.face),x0:e.clientX,y0:e.clientY,w0:o.w,h0:o.h,s0:o.size,cx:r.left+r.width/2,cy:r.top+r.height/2,before:JSON.stringify(D)};e.preventDefault();return}
  if(ob){const id=ob.dataset.id,now=Date.now(),dbl=lastDown&&lastDown.id===id&&now-lastDown.t<450&&Math.abs(e.clientX-lastDown.x)+Math.abs(e.clientY-lastDown.y)<8;lastDown={id,t:now,x:e.clientX,y:e.clientY};if(S.pickFace){S.pickFace=false}
    /* the stage is redrawn on every press, so the browser never sends dblclick: detect the second press here */
    if(dbl&&!e.shiftKey&&byId(id).type==='text'){lastDown=null;S.sel=[id];S.editing=id;drawAll();e.preventDefault();return}
    if(e.shiftKey){lastDown=null;pick(id,true);drawAll();e.preventDefault();return}
    if(!S.sel.includes(id))pick(id,false);
    if(byId(id).lk){drawAll();e.preventDefault();return}
    drag={k:'move',main:byId(id),x0:e.clientX,y0:e.clientY,items:selObjs().filter(o=>!o.lk).map(o=>({o,x:o.x,y:o.y})),before:JSON.stringify(D),moved:false};drawAll();e.preventDefault();return}
  if(fc){S.face=fc.dataset.face;S.pickFace=false}
  S.sel=[];drawAll();
  drag={k:'marq',x0:e.clientX,y0:e.clientY,moved:false};e.preventDefault();
});
addEventListener('pointermove',e=>{
  if(!drag)return;const z=S.zoom,dx=(e.clientX-drag.x0)/z,dy=(e.clientY-drag.y0)/z;
  if(drag.k==='pan'){const sc=$('#scroll');sc.scrollLeft=drag.sl-(e.clientX-drag.x0);sc.scrollTop=drag.st-(e.clientY-drag.y0);return}
  if(drag.k==='marq'){const m=$('#marq'),w=Math.abs(e.clientX-drag.x0),h=Math.abs(e.clientY-drag.y0);if(w+h>4)drag.moved=true;if(drag.moved){m.hidden=false;m.style.left=Math.min(e.clientX,drag.x0)+'px';m.style.top=Math.min(e.clientY,drag.y0)+'px';m.style.width=w+'px';m.style.height=h+'px'}return}
  if(drag.k==='move'){
    if(Math.abs(dx)+Math.abs(dy)>2)drag.moved=true;if(!drag.moved)return;
    if(!drag.b0){const its=drag.items.map(i=>i.o);drag.f=faceOf(drag.main.face);drag.b0=uni(its.map(box));drag.lines=snapLines(drag.f,new Set(its.map(o=>o.id)))}
    const b=drag.b0,on=snapOn(e),at=(x,y)=>({l:b.l+x,r:b.r+x,cx:b.cx+x,t:b.t+y,b:b.b+y,cy:b.cy+y}),px=q=>({e:[q.l,q.r],c:q.cx}),py=q=>({e:[q.t,q.b],c:q.cy}),raw=at(dx,dy);
    const ox=on?nearest(drag.lines.x,px(raw)):null,oy=on?nearest(drag.lines.y,py(raw)):null,mx=ox===null?Math.round(dx):dx+ox,my=oy===null?Math.round(dy):dy+oy,now=at(mx,my);
    drag.items.forEach(it=>{it.o.x=r2(it.x+mx);it.o.y=r2(it.y+my);const el=$(`.obj[data-id="${it.o.id}"]`);if(el){el.style.left=it.o.x+'px';el.style.top=it.o.y+'px'}});
    const mb=$('#mbox');if(mb&&S.mb){mb.style.left=S.mb.l+mx+'px';mb.style.top=S.mb.t+my+'px'}
    drawGuides(drag.f,now,ox===null?[]:hits(drag.lines.x,px(now)),oy===null?[]:hits(drag.lines.y,py(now)),true);drawRulers();$('#ftb').hidden=true}
  else if(drag.k==='size'){
    const o=drag.o,f=drag.f,txt=o.type==='text',free=!txt&&!o.lock&&(o.type==='image'||o.type==='icon'),k=Math.max(.2,(drag.w0+dx)/drag.w0);
    let w=txt?Math.max(40,drag.w0+dx):free?Math.max(16,drag.w0+dx):Math.max(16,drag.w0*k),h=txt?0:free?Math.max(16,drag.h0+dy):w*drag.h0/drag.w0,vx=[],hy=[],snapped=false;
    /* the bottom right corner is the one that moves: its two edges can meet the same lines */
    if(snapOn(e)&&!((o.rot||0)%360)){
      if(!drag.lines)drag.lines=snapLines(f,new Set([o.id]));const L=f.x+o.x,T=f.y+o.y,p=v=>({e:[v],c:NaN}),ox=nearest(drag.lines.x,p(L+w)),oy=txt?null:nearest(drag.lines.y,p(T+h));
      if(txt||free){if(ox!==null)w+=ox;if(oy!==null)h+=oy}
      else if(ox!==null&&(oy===null||Math.abs(ox)*h<=Math.abs(oy)*w)){h*=(w+ox)/w;w+=ox}else if(oy!==null){w*=(h+oy)/h;h+=oy}
      snapped=ox!==null||oy!==null;if(snapped){vx=hits(drag.lines.x,p(L+w));hy=txt?[]:hits(drag.lines.y,p(T+h))}}
    o.w=snapped?r2(w):Math.round(w);if(!txt)o.h=snapped?r2(h):Math.round(h);
    const el=$(`.obj[data-id="${o.id}"]`);el.style.width=o.w+'px';if(!txt)el.style.height=o.h+'px';drawGuides(f,box(o),vx,hy,false);drawRulers();$('#ftb').hidden=true}
  else if(drag.k==='msize'){
    const b=drag.b,W=b.r-b.l,H=b.b-b.t,tx=drag.items.filter(i=>i.o.type==='text');
    /* one ratio for all of them; text stays between 6 and 200 */
    const lo=Math.max(.05,...drag.items.map(i=>10/i.w),...tx.map(i=>6/i.s)),hi=Math.min(20,...tx.map(i=>200/i.s));
    let k=clamp(((W+dx)*W+(H+dy)*H)/(W*W+H*H),lo,hi),vx=[],hy=[];
    if(snapOn(e)){
      if(!drag.lines)drag.lines=snapLines(drag.f,new Set(drag.items.map(i=>i.o.id)));
      const p=v=>({e:[v],c:NaN}),ox=nearest(drag.lines.x,p(b.l+W*k)),oy=nearest(drag.lines.y,p(b.t+H*k)),n=ox!==null&&(oy===null||Math.abs(ox)<=Math.abs(oy))?k+ox/W:oy!==null?k+oy/H:null;
      if(n!==null&&n>=lo&&n<=hi){k=n;vx=hits(drag.lines.x,p(b.l+W*k));hy=hits(drag.lines.y,p(b.t+H*k))}}
    drag.items.forEach(i=>{const o=i.o;o.w=r2(i.w*k);if(o.type==='text')o.size=Math.round(i.s*k*10)/10;else o.h=r2(i.h*k);o.x=r2(b.l+(i.cx-b.l)*k-i.f.x-o.w/2);o.y=r2(b.t+(i.cy-b.t)*k-i.f.y-i.h*k/2)});
    drawStage();drawGuides(drag.f,S.mb,vx,hy,false);$('#ftb').hidden=true}
  else if(drag.k==='rot'){const o=drag.o;let a=Math.atan2(e.clientY-drag.cy,e.clientX-drag.cx)*180/Math.PI+90;a=Math.round(a);const on=snapOn(e),q=Math.round(a/90)*90;if(e.shiftKey)a=Math.round(a/15)*15;else if(on&&Math.abs(a-q)<=5)a=q;o.rot=((a%360)+360)%360;$(`.obj[data-id="${o.id}"]`).style.transform=`rotate(${o.rot}deg)`;
    const b=box(o),line=on&&o.rot%90===0;drawGuides(drag.f,b,line?[{v:b.cx}]:[],line?[{v:b.cy}]:[],false);drawRulers();$('#ftb').hidden=true}
  else if(drag.k==='zip'){D.zip=clamp(Math.round(drag.v0+(e.clientY-drag.y0)/z),8,300);const bad=zipBad();$$('[data-zip]').forEach(el=>{el.style.top=D.zip+'px';el.classList.toggle('bad',bad)})}
  else if(drag.k==='valve'){const f=prod().faces.find(x=>x.id==='Front');D.valve={x:clamp(Math.round(drag.v0.x+dx),4,f.w-26),y:clamp(Math.round(drag.v0.y+dy),4,f.h-26)};const bad=valveBad();$$('[data-valve]').forEach(el=>{el.style.left=D.valve.x+'px';el.style.top=D.valve.y+'px';el.classList.toggle('bad',bad)})}
});
addEventListener('pointerup',()=>{
  if(!drag)return;const d=drag;drag=null;
  if(d.k==='pan'){$('#mid').classList.remove('panning');return}
  if(d.k==='marq'){const m=$('#marq');if(d.moved){const r=m.getBoundingClientRect(),set=new Set();m.hidden=true;$$('#stage .obj[data-id]').forEach(el=>{const q=el.getBoundingClientRect();if(q.width&&q.right>r.left&&q.left<r.right&&q.bottom>r.top&&q.top<r.bottom){const o=byId(el.dataset.id);(o.g?D.objs.filter(x=>x.g===o.g):[o]).forEach(x=>set.add(x.id))}});S.sel=[...set];drawAll()}return}
  if(d.k==='zip'){if(zipBad()){D.zip=d.v0;toast('The zipper can’t overlap the tear notch or valve. It’s back where it was.',{err:true});drawStage()}else if(D.zip!==d.v0){hist.push(d.before);redo.length=0;drawAll()}return}
  if(d.k==='valve'){if(valveBad()){D.valve=d.v0;toast('The valve can’t overlap the zipper or tear notch. It’s back where it was.',{err:true});drawStage()}else if(D.valve.x!==d.v0.x||D.valve.y!==d.v0.y){hist.push(d.before);redo.length=0;drawAll()}return}
  /* a plain click on one of several selected objects picks just that one */
  if(d.k==='move'&&!d.moved){if(units(selObjs()).length>1){pick(d.main.id,false);drawAll()}else drawFtb();return}
  if(JSON.stringify(D)===d.before){drawAll();return}
  hist.push(d.before);redo.length=0;drawAll();
});
$('#stage').addEventListener('dblclick',e=>{const ob=e.target.closest('.obj.txt[data-id]');if(ob&&!S.editing){S.sel=[ob.dataset.id];S.editing=ob.dataset.id;drawStage()}});
addEventListener('keydown',e=>{
  if(e.target.closest&&e.target.closest('input,textarea,select,[contenteditable=true]'))return;
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){e.preventDefault();const b=S.brush;(e.shiftKey?(b?b.redo:redoIt):(b?b.undo:undo))();return}
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='a'){e.preventDefault();S.sel=D.objs.filter(o=>o.side===S.side&&!o.hidden).map(o=>o.id);drawAll();return}
  if(e.key==='Escape'){closePop();if(!$('#modal').hidden)closeModal();else{S.sel=[];S.pickFace=false;if(S.hand){S.hand=false;$('#mid').classList.remove('hand')}drawAll()}return}
  if(!S.sel.length||!$('#modal').hidden||S.co)return;
  const mod=e.metaKey||e.ctrlKey,key=e.key.toLowerCase();
  if(mod&&key==='g'){e.preventDefault();e.shiftKey?ungroupSel():groupSel();return}
  /* as on the live designer, copy puts a second one on the canvas; copying text from a page still works */
  if(mod&&key==='c'){if(!String(getSelection())){e.preventDefault();dupSel()}return}
  if(/^Arrow/.test(e.key)){if(e.target.closest&&e.target.closest('#notes'))return;e.preventDefault();nudge(e.key,e.shiftKey?10:1);return}
  if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();delSel()}
  else if(e.key==='Enter'){const o=byId(S.sel[0]);if(S.sel.length===1&&o.type==='text'){e.preventDefault();S.editing=o.id;drawStage()}}
});
function delSel(){const ids=S.sel.slice();commit(()=>{D.objs=D.objs.filter(o=>!ids.includes(o.id));S.sel=[]})}
function dupSel(){commit(()=>{const n=selObjs().map(o=>({...o,id:uid(),x:o.x+12,y:o.y+12,name:o.name}));const g=n.length>1&&n.some(o=>o.g)?uid():null;n.forEach(o=>{if(o.g)o.g=g});D.objs.push(...n);S.sel=n.map(o=>o.id)})}

/* ---------- picture tools that cost money per use ----------
   Remove Background (on live) and Enhance (new). Each has its own count per account per day; a try that fails isn't counted.
   Both are stand-ins here, no service is called. */
const AI_MAX=5,aiLeft=k=>Math.max(0,AI_MAX-(S.ai[k]||0));
/* the count starts again at 00:00 UTC, as on live, but is written in the customer's own time */
const aiReset=()=>{const n=new Date(),t=new Date(Date.UTC(n.getUTCFullYear(),n.getUTCMonth(),n.getUTCDate()+1));return t.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})+(t.getDate()===n.getDate()?'':' tomorrow')};
const aiRun=(k,o,go)=>needLogin(k,()=>aiLeft(k)?go(o):toast(`You’ve used all ${AI_MAX} for today. Try again after ${aiReset()}.`,{ms:7000}));
/* off: why the tool isn't needed right now, shown as its tooltip */
const aiBtn=(k,label,busy,off)=>{const left=aiLeft(k);return S.busy===k?`<button type="button" class="tx" data-a="${k}" disabled>${busy}</button>`:`<button type="button" class="tx${S.user&&!left?' out':''}" data-a="${k}" title="${off||(S.user?`${left} of ${AI_MAX} left today`:`Up to ${AI_MAX} uses a day`)}"${off||S.busy?' disabled':''}>${label} <span class="ct">${S.user?left+' left':AI_MAX+' a day'}</span></button>`};
const maxSize=o=>{const w=(o.nw||600)/300*PX_IN;return`${fmtLen(w)} × ${fmtLen(w*o.h/o.w)} ${S.unit==='inch'?'in':'mm'}`};
function enhance(o){
  S.busy='hd';drawFtb();
  setTimeout(()=>{S.busy=null;const x=byId(o.id);if(!x)return drawFtb();S.ai.hd=(S.ai.hd||0)+1;commit(()=>{x.nw=(x.nw||600)*2});
    toast(dpiOf(x)<300?`Image enhanced. It may still print blurry, so keep it within ${maxSize(x)}.`:'Image enhanced.',{act:'Undo',fn:undo,ms:7000})},900);
}
const loadImg=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('image'));i.src=src});
const newCv=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
/* stand-in for the real service: clears what touches the edges, as far as the colour stays about the same */
function cutOut(c){
  const w=c.width,h=c.height,x=c.getContext('2d'),d=x.getImageData(0,0,w,h),p=d.data,seen=new Uint8Array(w*h),q=new Int32Array(w*h);let n=0,k=0;
  const add=i=>{if(!seen[i]){seen[i]=1;q[n++]=i}},near=(i,j)=>{if(!seen[j]&&(p[j*4+3]<8||Math.abs(p[i*4]-p[j*4])+Math.abs(p[i*4+1]-p[j*4+1])+Math.abs(p[i*4+2]-p[j*4+2])<14))add(j)};
  for(let i=0;i<w;i++){add(i);add((h-1)*w+i)}for(let i=0;i<h;i++){add(i*w);add(i*w+w-1)}
  while(k<n){const i=q[k++],X=i%w;if(X>0)near(i,i-1);if(X<w-1)near(i,i+1);if(i>=w)near(i,i-w);if(i<w*(h-1))near(i,i+w)}
  for(let m=0;m<n;m++)p[q[m]*4+3]=0;x.putImageData(d,0,0);
}
async function removeBg(o){
  S.busy='rmbg';drawFtb();let orig,cut;
  try{
    const im=await loadImg(o.src),r=(im.naturalHeight||1)/(im.naturalWidth||1),w=r>1?Math.round(600/r):600,h=r>1?600:Math.round(600*r);
    orig=newCv(w,h);orig.getContext('2d').drawImage(im,0,0,w,h);cut=newCv(w,h);cut.getContext('2d').drawImage(orig,0,0);cutOut(cut);await new Promise(ok=>setTimeout(ok,700));
  }catch(e){S.busy=null;drawFtb();toast('Couldn’t remove the background. Try again.',{err:true});return}
  S.busy=null;S.ai.rmbg=(S.ai.rmbg||0)+1;drawFtb();if(byId(o.id))refineBg(o.id,orig,cut);
}
/* the same window as on live: fix the edges by hand, then Apply */
function refineBg(id,orig,cut){
  const W=orig.width,H=orig.height,first=cut.getContext('2d').getImageData(0,0,W,H),st=[first];let at=0,mode='erase',last=null;
  modal(`<h2>Refine background removal</h2><p class="mut">Restore missing details or erase remaining background.</p>
    <div class="rbv"><canvas id="rb-c" width="${W}" height="${H}" tabindex="0" role="img" aria-label="Preview without the background"></canvas><i id="rb-cur" hidden></i></div>
    <div class="rbt"><div class="seg" role="group" aria-label="Brush"><button type="button" data-rb="restore">Restore</button><button type="button" data-rb="erase">Erase</button></div><label class="rbs">Brush size<input type="range" id="rb-s" min="8" max="120" value="36"></label><span class="rbg"><button type="button" class="ib" id="rb-u" aria-label="Undo" title="Undo">${F('undo')}</button><button type="button" class="ib" id="rb-d" aria-label="Redo" title="Redo">${F('redo')}</button><button type="button" class="link" id="rb-r">Reset</button></span><button type="button" class="link" id="rb-h">Hold to compare</button></div>
    <div class="acts"><button type="button" class="btn" data-close>Cancel</button><button type="button" class="btn pri" id="rb-ok">Apply</button></div>`,m=>{
    const c=$('#rb-c',m),x=c.getContext('2d'),cur=$('#rb-cur',m),pat=x.createPattern(orig,'no-repeat'),size=()=>+$('#rb-s',m).value;
    const show=()=>{x.putImageData(st[at],0,0);$('#rb-u',m).disabled=!at;$('#rb-r',m).disabled=st[at]===first;$('#rb-d',m).disabled=at===st.length-1};
    const keep=d=>{st.length=at+1;st.push(d);if(st.length>25)st.shift();at=st.length-1;show()};
    const tool=k=>{mode=k;$$('[data-rb]',m).forEach(b=>{const on=b.dataset.rb===k;b.className=on?'on':'';b.setAttribute('aria-pressed',on)})};
    const pt=e=>{const r=c.getBoundingClientRect(),k=W/r.width;return{x:(e.clientX-r.left)*k,y:(e.clientY-r.top)*k,k}};
    const dab=(a,b)=>{x.save();x.globalCompositeOperation=mode==='erase'?'destination-out':'source-over';x.strokeStyle=mode==='erase'?'#000':pat;x.lineCap='round';x.lineWidth=size()*b.k;x.beginPath();x.moveTo(a.x,a.y);x.lineTo(b.x+.01,b.y);x.stroke();x.restore()};
    c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);last=pt(e);dab(last,last)};
    c.onpointermove=e=>{const v=c.parentElement.getBoundingClientRect(),s=size();cur.hidden=false;cur.style.cssText=`left:${e.clientX-v.left}px;top:${e.clientY-v.top}px;width:${s}px;height:${s}px`;if(last){const q=pt(e);dab(last,q);last=q}};
    c.onpointerup=c.onpointercancel=()=>{if(last){last=null;keep(x.getImageData(0,0,W,H))}};c.onpointerleave=()=>{cur.hidden=true};
    const step=n=>{const to=clamp(at+n,0,st.length-1);if(to!==at){at=to;show()}},cmp=on=>{if(on){x.clearRect(0,0,W,H);x.drawImage(orig,0,0)}else show()};
    S.brush={undo:()=>step(-1),redo:()=>step(1)};$('#rb-u',m).onclick=S.brush.undo;$('#rb-d',m).onclick=S.brush.redo;$('#rb-r',m).onclick=()=>keep(first);
    $$('[data-rb]',m).forEach(b=>b.onclick=()=>tool(b.dataset.rb));
    const hb=$('#rb-h',m);hb.onpointerdown=()=>cmp(true);hb.onpointerup=hb.onpointerleave=hb.onpointercancel=hb.onblur=()=>cmp(false);hb.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();cmp(true)}};hb.onkeyup=()=>cmp(false);
    $('#rb-ok',m).onclick=()=>{show();const png=c.toDataURL('image/png'),o=byId(id);closeModal();if(!o)return;commit(()=>{o.src=png});toast('Background removed.',{act:'Undo',fn:undo,ms:7000})};
    tool('erase');show();
  },' wide');
}

/* ---------- floating toolbar ---------- */
const fmtLen=px=>S.unit==='inch'?(px/PX_IN).toFixed(2):(px/PX_IN*25.4).toFixed(1);
const dpiOf=o=>Math.round((o.nw||600)/(o.w/PX_IN));
function drawFtb(){
  const t=$('#ftb'),so=selObjs().filter(o=>!o.hidden);
  if(popEl&&popEl.dataset.ids!==undefined&&popEl.dataset.ids!==S.sel.join())closePop();
  if(!so.length||S.editing){t.hidden=true;return}
  /* off: why the button can't be used right now, shown as its tooltip */
  const tb=(a,ic,label,on,off)=>`<button type="button" class="ib${on?' on':''}" data-a="${a}" aria-label="${label}" title="${off||label}"${on!==undefined?` aria-pressed="${!!on}"`:''}${off?' disabled':''}>${ic.startsWith('f:')?F(ic.slice(2)):I(ic,20)}</button>`;
  const us=units(so),still=so.some(o=>o.lk)?'Unlock it in Layers to move it':'',pos=tb('pos','move','Position',undefined,still);
  const last=`${tb('order','f:order','Layer order')}${tb('dup','f:dup','Duplicate')}${tb('del','f:del','Delete')}`;
  const end=(o,pre='')=>`</span><span class="fg">${pre}<button type="button" class="tx${o.fin?' on':''}" data-a="fin" aria-haspopup="menu" aria-pressed="${!!o.fin}">Finish</button>${tb('op','blend','Opacity')}${pos}<span class="vr"></span>${last}</span>`;
  let h='<span class="fg">';
  if(so.length>1){const allG=so.every(o=>o.g&&o.g===so[0].g);const off=so.every(o=>o.face===so[0].face)?'':'Select objects on one face to align them';h+=`<span class="cnt">${so.length} selected</span>${us.length>1?`<span class="vr"></span>${AL.map(a=>tb('al-'+a[0],a[1],a[2],undefined,off)).join('')}${us.length>2?`<span class="vr"></span>${tb('dist-x','f:dist-h','Distribute horizontal spacing',undefined,off)}${tb('dist-y','f:dist-v','Distribute vertical spacing',undefined,off)}`:''}`:pos}</span><span class="fg"><button type="button" class="tx" data-a="${allG?'ungroup':'group'}">${allG?'Ungroup':'Group'}</button>${last}</span>`}
  else{const o=so[0];
    if(o.type==='text')h+=`<button type="button" class="fontb" data-a="font" aria-haspopup="listbox" aria-label="Font: ${esc(o.font)}" title="Font"><span style="font-family:${esc(fontCss(o.font))}">${esc(o.font)}</span>${F('chev')}</button><input type="number" data-a="size" min="6" max="200" value="${o.size}" aria-label="Font size"><select data-a="weight" aria-label="Font weight">${[[400,'Regular'],[500,'Medium'],[600,'Semibold'],[700,'Bold']].map(w=>`<option value="${w[0]}"${+o.weight===w[0]?' selected':''}>${w[1]}</option>`).join('')}</select>
      ${tb('upper','case-upper','Uppercase',!!o.upper)}${tb('italic','italic','Italic',!!o.italic)}${tb('under','underline','Underline',!!o.under)}${tb('align','align-'+o.align,'Align')}<button type="button" class="ib" data-a="color" aria-label="Text color" title="Text color"><span class="dot" style="background:${o.color}"></span></button>${tb('fh','flip-horizontal','Flip',!!o.fh)}${end(o)}`;
    else if(o.type==='image'){const low=dpiOf(o)<300;h+=`<button type="button" class="tx${o.crop?' on':''}" data-a="crop">Crop</button>${tb('fh','flip-horizontal','Flip',!!o.fh)}${aiBtn('rmbg','Remove Background','Removing…')}<button type="button" class="tx${o.rw?' on':''}" data-a="rw" aria-pressed="${!!o.rw}">Remove White</button>${end(o,`${low?`<button type="button" class="ib warn" data-a="lowres" aria-label="Low resolution" title="Low resolution">${I('triangle-alert',20)}</button>`:''}${aiBtn('hd','Enhance','Enhancing…',low?'':'Already sharp at this size')}`)}`}
    else if(o.type==='icon')h+=`<button type="button" class="ib" data-a="color" aria-label="Icon color" title="Icon color"><span class="dot" style="background:${o.color}"></span></button>${tb('fh','flip-horizontal','Flip',!!o.fh)}${end(o)}`;
    else h+=`<button type="button" class="tx" data-a="editcode">Edit</button>${scanRisk(o)?`<button type="button" class="ib warn" data-a="small" aria-label="May not scan" title="May not scan">${I('triangle-alert',20)}</button>`:''}${end(o)}`;
  }
  t.innerHTML=h;t.hidden=false;
  const mid=$('#mid').getBoundingClientRect(),lb=S.panelOpen?$('#left').getBoundingClientRect().right+8:mid.left+8,rb=$('#right').getBoundingClientRect().left-8;
  t.style.maxWidth=Math.max(rb-lb,Math.min(500,innerWidth-lb-8))+'px';t.style.width='';if(t.offsetHeight>60)t.style.width=Math.max(...$$('.fg',t).map(g=>g.offsetWidth))+18+'px';
  if(popEl&&popEl.dataset.ids!==undefined)posFill();let L=1e9,T=1e9,R=-1e9,B=-1e9;
  so.forEach(o=>{const el=$(`.obj[data-id="${o.id}"]`);if(!el)return;const r=el.getBoundingClientRect();L=Math.min(L,r.left);T=Math.min(T,r.top);R=Math.max(R,r.right);B=Math.max(B,r.bottom)});
  const w=t.offsetWidth,hh=t.offsetHeight,top=$('#top').getBoundingClientRect().bottom-mid.top+8,bot=$('#bot').getBoundingClientRect().top-mid.top-8-hh;
  /* stays inside the canvas area when it fits; in a narrow window it may reach over the cards on the right, never over the left panel */
  let x=(L+R)/2-w/2,y=T-mid.top-hh-30;if(y<top)y=B-mid.top+14;
  x=clamp(x,lb,Math.max(lb,w<=rb-lb?rb-w:innerWidth-w-8));
  t.style.left=(x-mid.left)+'px';t.style.top=clamp(y,top,Math.max(top,bot))+'px';
}
$('#ftb').addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');if(!b||b.matches('select,input'))return;const a=b.dataset.a,o=selObjs()[0];
  const set=fn=>commit(()=>selObjs().forEach(fn));
  if(a==='del')delSel();else if(a==='dup')dupSel();else if(a==='group')groupSel();else if(a==='ungroup')ungroupSel();
  else if(a==='upper')set(x=>x.upper=!x.upper);else if(a==='italic')set(x=>x.italic=!x.italic);else if(a==='under')set(x=>x.under=!x.under);
  else if(a==='align')menuPop(b,[['Align left',()=>set(x=>x.align='left')],['Align center',()=>set(x=>x.align='center')],['Align right',()=>set(x=>x.align='right')]]);
  else if(a==='font')fontPop(b,o);else if(a==='pos')posPop(b);else if(a.startsWith('al-'))alignSel(a.slice(3));else if(a.startsWith('dist-'))distributeSel(a.slice(5));
  else if(a==='order'){const up=canMove(1),dn=canMove(-1);menuPop(b,[['Bring to front',up?()=>reorder('front'):null],['Bring forward',up?()=>reorder('up'):null],['Send backward',dn?()=>reorder('down'):null],['Send to back',dn?()=>reorder('back'):null]])}
  else if(a==='small')toast(scanRisk(o)==='small'?'This code may be too small to scan. Make it larger.':'This code may not scan. Use a darker code or a lighter background.',{ms:7000});
  else if(a==='fh')set(x=>x.fh=!x.fh);else if(a==='rw')set(x=>x.rw=!x.rw);
  else if(a==='color')colorPop(b,o.color,c=>live(()=>{o.color=c}),()=>{drawPanel();drawFtb()});
  else if(a==='op')sliderPop(b,'Opacity',Math.round(o.op*100),v=>live(()=>selObjs().forEach(x=>x.op=v/100)));
  else if(a==='crop')menuPop(b,[['Rectangle',()=>set(x=>x.crop='Rectangle')],['Freeform',()=>set(x=>x.crop='Freeform')],...(o.crop?[['Reset crop',()=>set(x=>x.crop=null)]]:[])]);
  else if(a==='fin')menuPop(b,[...prod().fin.map(n=>[n+(o.fin===n?' ✓':''),()=>set(x=>{x.fin=n})]),...(o.fin?[['Remove finish',()=>set(x=>{delete x.fin})]]:[])]);
  else if(a==='rmbg')aiRun(a,o,removeBg);else if(a==='hd')aiRun(a,o,enhance);
  else if(a==='lowres')toast(`This image may print blurry. Enhance it, or keep it within ${maxSize(o)}.`,{act:'Enhance',fn:()=>aiRun('hd',o,enhance),ms:7000});
  else if(a==='editcode'){const L=S.lab;S.tab='labels';S.panelOpen=true;L.editId=o.id;
    if(o.type==='qr'){S.ltab='qr';L.url=o.url;L.qrColor=o.color||'#1C1C1C';L.qrClear=!o.bg;if(o.bg)L.qrBg=o.bg}
    else{S.ltab='barcode';L.btype=o.btype;L.num=o.num;L.bFg=o.color||'#1C1C1C';L.bClear=o.bg===null;if(o.bg)L.bBg=o.bg;L.bText=o.hrt!==false}
    drawRail();drawPanel();reflow()}
});
$('#ftb').addEventListener('change',e=>{
  const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,o=selObjs()[0],v=b.value;
  if(a==='size')commit(()=>o.size=clamp(+v||12,6,200));else if(a==='weight')commit(()=>o.weight=+v);
});
/* fonts: each name is shown in its own font. Uploaded fonts come first. Up and Down move through the list */
function fontPop(anchor,o){
  if(popEl&&popEl.classList.contains('fontp'))return closePop();
  const row=n=>`<button type="button" role="option" aria-selected="${n===o.font}" data-f="${esc(n)}"><span style="font-family:${esc(fontCss(n))}">${esc(n)}</span>${n===o.font?I('check',18):''}</button>`;
  const p=openPop(anchor,`${S.fonts.length?`<div class="pt">My Brand</div>${S.fonts.map(f=>row(f.name)).join('')}<div class="pt">All fonts</div>`:''}${FONTS.map(row).join('')}`,null,'fontp');
  p.setAttribute('role','listbox');p.setAttribute('aria-label','Font');const L=$$('[data-f]',p);
  L.forEach(b=>b.onclick=()=>{closePop();commit(()=>{o.font=b.dataset.f});const n=$('#ftb [data-a="font"]');if(n)n.focus()});
  p.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')return e.stopPropagation();if(e.key==='Escape'){e.stopPropagation();closePop();anchor.focus();return}const i=L.indexOf(document.activeElement),d=e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0;if(d){e.preventDefault();e.stopPropagation();L[clamp(i+d,0,L.length-1)].focus()}};
  const on=L.find(b=>b.dataset.f===o.font);if(on){on.focus({preventScroll:true});p.scrollTop=on.offsetTop-p.clientHeight/2}
}
/* Position: line up with the face, then exact place and size. X and Y count from the face's top left corner */
const isCode=o=>o.type==='qr'||o.type==='barcode';
function posPop(anchor){
  const so=selObjs(),o=so[0],f=faceOf(o.face),one=so.length===1;
  const n=(k,l,name)=>`<label class="pf"><span>${l}</span><input type="text" inputmode="decimal" data-p="${k}" aria-label="${name} in ${S.unit}"></label>`;
  const p=openPop(anchor,`<div class="pt">Align to ${f.id}</div><div class="row" style="gap:2px">${AL.map(a=>`<button type="button" class="ib" data-al="${a[0]}" aria-label="${a[2]}" title="${a[2]}">${F(a[1].slice(2))}</button>`).join('')}</div>
    <div class="pt">Position on ${f.id} (${S.unit})</div><div class="prow">${n('x','X','X')}${n('y','Y','Y')}</div>
    ${one?`<div class="pt">Size (${S.unit})</div><div class="prow">${n('w','W','Width')}${o.type==='text'?'':n('h','H','Height')+'<button type="button" class="ib" id="pp-lock"></button>'}</div><p class="pw" id="pp-small" hidden>This code may be too small to scan. Make it larger.</p>`:''}`,null,'posp');
  p.dataset.ids=S.sel.join();p.setAttribute('role','dialog');p.setAttribute('aria-label','Position');
  /* open away from the selection when the toolbar sits above it */
  const ar=popRect(anchor),el=$(`#stage .obj[data-id="${o.id}"]`).getBoundingClientRect();if(ar.top<el.top&&ar.top-p.offsetHeight-8>=8)p.style.top=ar.top-p.offsetHeight-8+'px';
  $$('[data-al]',p).forEach(b=>b.onclick=()=>alignSel(b.dataset.al));
  $$('[data-p]',p).forEach(i=>i.onchange=()=>{
    const k=i.dataset.p,v=parseFloat(i.value.replace(',','.')),q=(S.unit==='inch'?v:v/25.4)*PX_IN,s=selObjs();if(!isFinite(q)){posFill();return}
    if(k==='x'||k==='y'){const b=uni(s.map(box)),d=q-(k==='x'?b.l-f.x:b.t-f.y);commit(()=>s.forEach(x=>{x[k]=r2(x[k]+d)}))}
    else commit(()=>{const x=s[0],r=x.h/x.w,keep=x.lock||isCode(x),z=clamp(q,12,2000);if(k==='w'){x.w=r2(z);if(x.type!=='text'&&keep)x.h=r2(z*r)}else{x.h=r2(z);if(keep)x.w=r2(z/r)}})});
  p.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();closePop()}};
  if($('#pp-lock',p))$('#pp-lock',p).onclick=()=>commit(()=>{const x=selObjs()[0];x.lock=!x.lock});
  posFill();
}
/* keeps the open popover in step with the canvas: align buttons, arrow keys, Undo */
function posFill(){
  const p=popEl,so=selObjs(),o=so[0];if(!p||!o)return;const f=faceOf(o.face),b=uni(so.map(box)),v={x:b.l-f.x,y:b.t-f.y,w:o.w,h:o.h};
  $$('[data-p]',p).forEach(i=>{i.value=fmtLen(v[i.dataset.p]).replace(/^-(0\.0+)$/,'$1')});
  const l=$('#pp-lock',p),code=isCode(o);if(l){const on=!!o.lock||code,t=code?'Codes keep their proportions':on?'Unlock proportions':'Lock proportions';l.innerHTML=on?F('lock'):I('lock-open',20);l.disabled=code;l.title=t;l.setAttribute('aria-label',t);l.setAttribute('aria-pressed',on)}
  const s=$('#pp-small',p);if(s)s.hidden=!smallCode(o);
}

/* ---------- popovers ---------- */
let popEl=null,popDone=null;
function closePop(){if(popEl){popEl.remove();popEl=null;anSchedule();S.liveSnap=false;const d=popDone;popDone=null;if(d)d()}}
function placePop(p,r){const w=p.offsetWidth,hh=p.offsetHeight,below=r.bottom+8,above=r.top-hh-8;p.style.left=clamp(r.left,8,Math.max(8,innerWidth-w-8))+'px';p.style.top=(below+hh<=innerHeight-8?below:above>=8?above:Math.max(8,innerHeight-hh-8))+'px'}
/* a popover from the floating toolbar clears the whole toolbar, which can have two rows */
const popRect=a=>{const r=a.getBoundingClientRect(),t=a.closest('#ftb');if(!t)return r;const q=t.getBoundingClientRect();return{left:r.left,top:q.top,bottom:q.bottom}};
function openPop(anchor,html,done,cls){closePop();const p=document.createElement('div');p.className='pop'+(cls?' '+cls:'');p.innerHTML=html;document.body.appendChild(p);p.style.position='fixed';placePop(p,popRect(anchor));popEl=p;popDone=done||null;anSchedule();return p}
addEventListener('pointerdown',e=>{if(popEl&&!document.body.classList.contains('picking')&&!popEl.contains(e.target)&&!e.target.closest('#ftb [data-a="color"],#ftb [data-a="op"],#ftb [data-a="crop"],#ftb [data-a="align"],#ftb [data-a="fin"],#ftb [data-a="font"],#ftb [data-a="pos"],#ftb [data-a="order"]'))closePop()},true);
function rgb2hsv(r,g,b){r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;let h=0;if(d){h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h*=60}return[h,mx?d/mx:0,mx]}
function hsv2rgb(h,s,v){const f=n=>{const k=(n+h/60)%6;return(v-v*s*Math.max(0,Math.min(k,4-k,1)))*255};return[f(5),f(3),f(1)]}
/* colors this design already has: text, icons and codes on the canvas, and the faces that were given a background */
function usedColors(){
  const out=new Set(),add=c=>{if(/^#[0-9a-f]{6}$/i.test(c||''))out.add(c.toUpperCase())},plain=JSON.stringify(defBg());
  D.objs.forEach(o=>{if(o.type!=='image'){add(o.color);add(o.bg)}});
  prod().sides.forEach(sd=>prod().faces.forEach(f=>{const b=D.bg[bgKey(f.id,sd)];if(!b||JSON.stringify(b)===plain)return;if(b.type==='solid')add(b.color);if(b.type==='gradient')b.grad.stops.forEach(add);if(b.pat)add(b.patColor)}));
  return[...out].slice(0,16)}
/* roughly the colors inks can't reach: very bright and pure greens, blues, violets and oranges. Yellow, cyan, magenta and red are close to an ink. */
const tooBright=hex=>{const[h,st,v]=rgb2hsv(...hex2rgb(hex));return st>.8&&v>.85&&h>8&&h<318&&!(h>=40&&h<=62)&&!(h>=188&&h<=200)};
/* the color under a point of the canvas, for browsers without an eyedropper of their own */
function colorAt(x,y){
  const el=document.elementsFromPoint(x,y).find(e=>e.closest('#stage .face'));if(!el)return null;
  const ob=el.closest('.obj[data-id]'),o=ob&&byId(ob.dataset.id);
  if(o&&o.type==='image'){const im=$('img',ob),r=im.getBoundingClientRect(),c=document.createElement('canvas'),q=c.getContext('2d');c.width=c.height=1;
    try{q.drawImage(im,(x-r.left)/r.width*im.naturalWidth,(y-r.top)/r.height*im.naturalHeight,1,1,0,0,1,1);const d=q.getImageData(0,0,1,1).data;return d[3]?rgb2hex(d[0],d[1],d[2]):null}catch(e){return null}}
  if(o)return o.color;
  const b=bgOf(el.closest('.face').dataset.face);return b.type==='solid'?b.color:b.type==='gradient'?b.grad.stops[0]:null}
/* the panel and the toolbar step aside while a color is picked. Esc cancels. */
async function pickColor(p,cb){
  const hide=on=>{p.style.visibility=$('#ftb').style.visibility=on?'hidden':'';document.body.classList.toggle('picking',on);anSchedule()};
  hide(true);
  if(window.EyeDropper){try{const r=await new EyeDropper().open();hide(false);return cb(r.sRGBHex.toUpperCase())}catch(e){if(e.name==='AbortError')return hide(false)}}
  const end=()=>{hide(false);removeEventListener('pointerdown',down,true);removeEventListener('keydown',key,true)};
  const down=e=>{e.preventDefault();e.stopImmediatePropagation();const c=colorAt(e.clientX,e.clientY);end();if(c)cb(c)};
  const key=e=>{if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();end()}};
  addEventListener('pointerdown',down,true);addEventListener('keydown',key,true)}
/* board: open the color board at once, for the custom swatch that has the quick colors next to it */
function colorPop(anchor,cur,onChange,done,board){
  /* ink: typed as CMYK, so it is what the inks print */
  let mode='CMYK',val=cur,custom=!!board,ink=false,hsv=rgb2hsv(...hex2rgb(cur));
  const used=usedColors(),ar=popRect(anchor),p=openPop(anchor,'',done,'col');
  const sw=(c,on)=>`<button type="button" class="sw${on&&val.toUpperCase()===c?' on':''}" style="background:${c}" data-c="${c}" aria-label="${c}"></button>`;
  const set=(c,i)=>{val=c;ink=!!i;hsv=rgb2hsv(...hex2rgb(c));onChange(c);paint()};
  const say=()=>{const k=$('#cp-ink',p);if(k){k.textContent='Prints as CMYK '+fmtColor(val,'CMYK');k.style.visibility=mode==='CMYK'?'hidden':''}const w=$('#cp-dull',p),dull=!ink&&tooBright(val);w.className='small '+(dull?'dull':'mut');w.textContent=dull?'Brighter than ink can print. It will come out duller.':'Screen colors are approximate.';w.hidden=!dull&&!custom};
  const paint=()=>{const own=used.includes(val.toUpperCase());
    p.innerHTML=`${used.length?`<div class="mut small swl">Colors in this design</div><div class="row wrap" id="cp-used">${used.map(c=>sw(c,true)).join('')}</div>`:''}
    ${custom?`<div class="svf" id="cp-sv" style="--h:${Math.round(hsv[0])}"><i style="left:${hsv[1]*100}%;top:${(1-hsv[2])*100}%"></i></div>
      <div class="field" style="margin-top:12px"><label for="cp-h" class="row" style="justify-content:space-between;font-weight:400"><span class="mut">Hue</span><span class="mut" id="cp-hv">${Math.round(hsv[0])}°</span></label><input type="range" class="hue" id="cp-h" min="0" max="360" value="${Math.round(hsv[0])}"></div>
      <div class="mut" style="margin:12px 0 6px">Mode</div><div class="modes">${['CMYK','HEX','RGB','HSL'].map(m=>`<button type="button" class="${mode===m?'on':''}" data-m="${m}" aria-pressed="${mode===m}">${m}</button>`).join('')}</div>
      <div class="row" style="margin-top:8px"><input class="inp" id="cp-t" value="${fmtColor(val,mode)}" aria-label="${mode} value"><button type="button" class="ib" id="cp-pick" aria-label="Pick from canvas" title="Pick from canvas">${I('pipette',18)}</button></div>
      <p class="mut small" id="cp-ink" style="margin:10px 0 0"></p>`
    :`<div class="mut small swl">Quick colors</div><div class="row wrap">${QUICK.map(c=>sw(c,!own)).join('')}</div>
      <div class="row" style="margin-top:12px"><button type="button" class="btn sm" id="cp-pick" style="flex:1.4">${I('pipette',16)}Pick from canvas</button><button type="button" class="btn sm" id="cp-c" style="flex:1">Custom</button></div>`}
    <p class="small" id="cp-dull"></p>`;
    say();
    $$('[data-c]',p).forEach(b=>b.onclick=()=>set(b.dataset.c));
    $('#cp-pick',p).onclick=()=>pickColor(p,set);
    if($('#cp-c',p))$('#cp-c',p).onclick=()=>{custom=true;paint()};
    if(custom){
      const sv=$('#cp-sv',p),knob=$('i',sv),put=()=>{val=rgb2hex(...hsv2rgb(...hsv));ink=false;onChange(val);$('#cp-t',p).value=fmtColor(val,mode);say()};
      const move=e=>{const r=sv.getBoundingClientRect();hsv[1]=clamp((e.clientX-r.left)/r.width,0,1);hsv[2]=1-clamp((e.clientY-r.top)/r.height,0,1);knob.style.left=hsv[1]*100+'%';knob.style.top=(1-hsv[2])*100+'%';put()};
      sv.onpointerdown=e=>{sv.setPointerCapture(e.pointerId);move(e);sv.onpointermove=move};sv.onpointerup=()=>{sv.onpointermove=null};
      $('#cp-h',p).oninput=e=>{hsv[0]=+e.target.value;sv.style.setProperty('--h',hsv[0]);$('#cp-hv',p).textContent=hsv[0]+'°';put()};
      $('#cp-t',p).onchange=e=>{const c=parseColor(e.target.value,mode);if(c)set(c,mode==='CMYK');else e.target.classList.add('bad')};
      $$('[data-m]',p).forEach(b=>b.onclick=()=>{mode=b.dataset.m;paint()})}
    placePop(p,ar)};
  paint();
}
function sliderPop(anchor,label,v,onChange){const p=openPop(anchor,`<div class="field"><label for="sp-r">${label} <span class="mut" style="font-weight:400" id="sp-v">${v}%</span></label><input id="sp-r" type="range" min="10" max="100" value="${v}"></div>`,()=>{drawFtb()});$('#sp-r',p).oninput=e=>{$('#sp-v',p).textContent=e.target.value+'%';onChange(+e.target.value)}}
/* an item is [label, action, tag]: no action means not available yet, shown greyed with its tag */
function menuPop(anchor,items){const p=openPop(anchor,`<div class="stack" style="gap:2px">${items.map((it,i)=>`<button type="button" class="btn sm" style="border:0;justify-content:flex-start" data-i="${i}"${it[1]?'':' disabled'}>${it[0]}${it[2]?`<span class="ant ${it[2].toLowerCase()}" style="margin-left:auto">${it[2]}</span>`:''}</button>`).join('')}</div>`,null,'menu');$$('[data-i]',p).forEach(b=>b.onclick=()=>{const f=items[+b.dataset.i][1];closePop();f()})}

/* ---------- right: preview, options, price ---------- */
function price(){const p=prod(),q=S.opts.qty;if(q===1)return{ok:true,sample:true,unit:30,total:30};if(!(q>=100))return{ok:false};
  let u=p.tiers[0][1];p.tiers.forEach(t=>{if(q>=t[0])u=t[1]});u*=1+S.opts.material*.08+S.opts.lam*.05+(S.opts.hb?.06:0);u+=Object.values(S.opts.addons).filter(Boolean).length*.04;return{ok:true,unit:u,total:u*q}}
const money=n=>'$'+n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const range=(n,d=0)=>{const f=v=>'$'+v.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});return f(n)+'–'+f(n*1.235)};
const totText=(pr,o)=>{const nt=pr.ok&&hasNotes(),q=pr.sample?'1 unit':`${o.qty.toLocaleString('en-US')} units`;return`<span class="small mut">${pr.ok?`${nt?'Estimate':pr.sample?'Sample':'Total'} · ${q}`:'Total'}</span><span class="tot${nt?' rng':''}">${pr.ok?(nt?range(pr.total):money(pr.total)):'—'}</span>${pr.ok&&!pr.sample?`<span class="small mut" id="o-unit">${nt?range(pr.unit,2):money(pr.unit)} per unit</span>`:''}`};
const qtyHint=pr=>(pr.ok?(pr.sample?'1 unit is a sample order. ':hasNotes()?'':money(pr.unit)+' per unit. '):'')+'Enter 1 for a sample, or 100 or more.';
/* Other and Something else work as in Flow A: the choices turn into one input, then into a line with edit and remove */
const NASK={mat:['Tell us the material you need','Material'],lam:['Tell us the finish you need','Finish'],add:['Describe the add-on you need','Something else']};
function noteBox(k){const o=S.opts,v=o.notes[k],ph=k==='add'&&!prod().addons.length?'Tell us what you need':NASK[k][0];
  if(o.ask===k)return`<div class="nin"><input id="n-in" maxlength="200" placeholder="${ph}" aria-label="${ph}" value="${esc(v)}"><button type="button" class="tbtn" id="n-ok"${v?'':' disabled'}>Done</button><button type="button" class="ib" id="n-x" aria-label="Cancel" title="Cancel">${F('close')}</button></div><p class="mut small">We’ll review this and confirm your final price within 24 hours.</p>`;
  return`<div class="nrow"><span>${esc(v)}</span><button type="button" class="ib" data-ne="${k}" aria-label="Edit ${NASK[k][1].toLowerCase()} note" title="Edit">${I('pencil',16)}</button><button type="button" class="ib" data-nx="${k}" aria-label="Remove ${NASK[k][1].toLowerCase()} note" title="Remove">${F('close')}</button></div>`}
const noteOn=k=>S.opts.ask===k||!!S.opts.notes[k];
const tbc=k=>S.opts.notes[k]&&S.opts.ask!==k?'<span class="tbc" title="Our team will confirm this and your final price within 24 hours.">To be confirmed</span>':'';
const elseBtn=()=>noteOn('add')?noteBox('add'):`<button type="button" class="tbtn" id="o-more" data-nk="add">${F('plus')}Something else</button>`;
function drawRight(){
  const ob0=$('#opts .ob'),obTop=ob0?ob0.scrollTop:0;
  const p=prod(),o=S.opts,pr=price(),pv=S.pv,box=S.product==='box';
  const sc=box?.9:.46,side=pv.mode==='Opened'&&box?'Inside':'Outside';
  /* how far the pack is turned, from -180 to 180. Past 90 the other side shows. It is never drawn edge-on, where it would vanish */
  const turn=()=>{const r=((pv.ang%360)+540)%360-180,back=Math.abs(r)>90;return{back,deg:box?-32+clamp(r,-34,34):clamp(back?r-180*Math.sign(r):r,-66,66)}};
  const fid=()=>box?(pv.base?'Base':'Lid'):turn().back?'Back':'Front',say=()=>`Preview of the ${fid()} of your ${p.name}. Drag or press the arrow keys to turn it.`;
  const modes=box?[['Filled','Closed'],['Opened','Opened']]:[['Filled','Filled'],['Opened','Opened']];
  const fig=(k,fk)=>{if(pv.flat)return stageMini(S.side,fk);const id=fid(),f=p.faces.find(x=>x.id===id),{deg}=turn();return`<div class="pouch" style="width:${f.w*sc*k}px;height:${f.h*sc*k}px;transform:${box?`rotateX(52deg) rotateZ(${deg}deg)`:`rotateY(${deg}deg)`};${box?'border-radius:4px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.14),1px 1px 0 #cdb892,3px 3px 0 #cdb892,6px 6px 0 #c4ae86,10px 10px 0 #bba57c,16px 16px 14px rgba(0,0,0,.25)':pv.mode==='Opened'?'border-radius:46% 46% 22px 22px/8% 8% 14px 14px':''}">${!box&&pv.mode!=='Opened'?'<span class="seal"></span>':''}${faceMini(id,p.sides.includes(side)?side:'Outside',sc*k)}</div>`};
  $('#tot').innerHTML=`<div class="tl2">${totText(pr,o)}</div><button type="button" class="btn pri" id="o-co"${pr.ok?'':' disabled'}>Checkout</button>`;
  $('#pv3').innerHTML=`<div class="pvbox"${pv.flat?` role="img" aria-label="Flat proof of your ${p.name}"`:` role="img" tabindex="0" aria-label="${say()}"`}>${fig(S.optsOpen?1:1.6,S.optsOpen?.4:.5)}</div>
    <button type="button" class="ib pvfs" id="pv-full" aria-label="Open large preview" title="Open large preview">${F('fullscreen')}</button>
    <div class="pvctl"><div class="seg" role="group" aria-label="Preview state">${modes.map(m=>`<button type="button" class="${pv.mode===m[0]&&!pv.flat?'on':''}" data-pm="${m[0]}" aria-pressed="${pv.mode===m[0]&&!pv.flat}">${m[1]}</button>`).join('')}</div><div class="seg"><button type="button" id="pv-flat" class="${pv.flat?'on':''}" aria-pressed="${pv.flat}">Flat proof</button></div></div>`;
  const u=S.unit==='inch',toU=v=>u?+(+v).toFixed(3):Math.round(v*25.4);
  $('#opts').innerHTML=`<div class="oh"><button type="button" class="ib" id="o-col" aria-expanded="${S.optsOpen}" aria-label="${S.optsOpen?'Collapse options':'Expand options'}" title="${S.optsOpen?'Collapse options':'Expand options'}">${F(S.optsOpen?'expand':'collapse')}</button><h2>Options</h2></div>
  <div class="ob">
  <div class="opt"><div class="lbl"><span>Size</span><div class="seg" role="group" aria-label="Size type">${['Standard','Custom'].map(m=>`<button type="button" class="${o.sizeMode===m?'on':''}" data-sm="${m}" aria-pressed="${o.sizeMode===m}">${m}</button>`).join('')}</div></div>
    ${o.sizeMode==='Standard'?`<div class="selw"><select class="inp" id="o-size" aria-label="Size">${p.sizes.map((s,i)=>`<option value="${i}"${o.size===i?' selected':''}>${sizeDims(s)}${s[3]?'  ·  '+s[3]:''}</option>`).join('')}</select>${F('chev')}</div>`
    :`<div class="dims">${o.cdim.map((v,i)=>`<label>${p.dims[i]}<input class="inp" type="number" step="${u?'0.125':'1'}" min="0" data-cd="${i}" value="${toU(v)}" aria-label="${p.dimNames[i]} in ${S.unit}"></label>`).join('')}<span class="mut">${u?'in':'mm'}</span></div>`}</div>
  <div class="opt"><div class="lbl"><label for="o-qty">Quantity</label><button type="button" class="link sm" id="o-chart">View price chart</button></div><input class="inp${pr.ok?'':' bad'}" id="o-qty" type="number" min="1" value="${o.qty||''}" aria-describedby="o-qh">
    <p id="o-qh" class="small ${pr.ok?'mut':'errtxt'}">${qtyHint(pr)}</p></div>
  <div class="opt"><div class="lbl"><span>Material</span>${tbc('mat')}</div>${noteOn('mat')?noteBox('mat'):`<div class="bg3${p.material.length===3?' two':''}">${p.material.map((m,i)=>`<button type="button" class="${o.material===i?'on':''}" data-om="${i}" aria-pressed="${o.material===i}">${m}</button>`).join('')}<button type="button" data-nk="mat">Other</button></div>`}
    ${p.hb?`<button type="button" class="chip${o.hb?' on':''}" id="o-hb" style="align-self:flex-start" aria-pressed="${!!o.hb}"${o.material===0&&!o.notes.mat?'':' disabled'}>High barrier${o.hb?F('close'):''}</button>${o.material===0&&!o.notes.mat?'':`<p class="mut small">High barrier is only available with ${p.material[0]}.</p>`}`:''}</div>
  <div class="opt"><div class="lbl"><span>${p.lamLabel}</span>${tbc('lam')}</div>${noteOn('lam')?noteBox('lam'):`<div class="bg3${p.lamLabel==='Lamination'?' two':''}">${p.lam.map((m,i)=>`<button type="button" class="${o.lam===i?'on':''}" data-ol="${i}" aria-pressed="${o.lam===i}">${m}</button>`).join('')}${p.lamLabel==='Lamination'?'<button type="button" data-nk="lam">Other</button>':''}</div>`}</div>
  ${p.addons.length?`<div class="opt"><div class="lbl"><span>Add-ons</span>${tbc('add')}</div><div class="chips">${p.addons.map(a=>`<button type="button" class="chip${o.addons[a[0]]?' on':''}" data-oa="${a[0]}" aria-pressed="${!!o.addons[a[0]]}">${a[1]}${o.addons[a[0]]?F('close'):''}</button>`).join('')}</div>
    ${o.addons.ehole||o.addons.rhole?`<div class="lbl"><span>Hang hole size</span></div><div class="bg3">${['Small','Standard','Large'].map(v=>`<button type="button" class="${o.hole===v?'on':''}" data-oh="${v}" aria-pressed="${o.hole===v}">${v}</button>`).join('')}</div>`:''}
    ${elseBtn()}
    ${hasZip()||o.addons.valve?'<p class="mut small">Drag the zipper or valve on the canvas to move it.</p>':''}</div>`:''}
  ${(p.extra||[]).map(x=>`<div class="opt"><div class="lbl"><span>${x[1]}</span></div><div class="bg3">${x[2].map((m,i)=>`<button type="button" class="${o.extra[x[0]]===i?'on':''}" data-ox="${x[0]}" data-v="${i}" aria-pressed="${o.extra[x[0]]===i}">${m}</button>`).join('')}</div></div>`).join('')}
  ${p.addons.length?'':`<div class="opt">${o.notes.add&&o.ask!=='add'?`<div class="lbl"><span>Something else</span>${tbc('add')}</div>`:''}${elseBtn()}</div>`}
  </div>`;
  $('#opts .ob').scrollTop=obTop;checkSaved();
  $('#o-co').onclick=startCheckout;
  /* drag sideways to see the other side, up or down to turn a box over */
  const turnable=(el,k,fk)=>{if(pv.flat)return;let d=null;const show=()=>{el.innerHTML=fig(k,fk);el.setAttribute('aria-label',say())};
    el.onpointerdown=e=>{if(e.button)return;d={x:e.clientX,y:e.clientY,a:pv.ang,b:pv.base};el.setPointerCapture(e.pointerId);el.classList.add('drag')};
    el.onpointermove=e=>{if(!d)return;pv.ang=d.a+(e.clientX-d.x)*.9;if(box)pv.base=Math.abs(e.clientY-d.y)>60?!d.b:d.b;show()};
    el.onpointerup=el.onpointercancel=()=>{d=null;el.classList.remove('drag')};
    el.onkeydown=e=>{const a={ArrowLeft:-45,ArrowRight:45}[e.key];if(a)pv.ang+=a;else if(box&&/^Arrow(Up|Down)$/.test(e.key))pv.base=!pv.base;else return;e.preventDefault();e.stopPropagation();show()}};
  turnable($('.pvbox'),S.optsOpen?1:1.6,S.optsOpen?.4:.5);
  $('#pv-flat').onclick=()=>{pv.flat=!pv.flat;drawRight()};
  $('#pv-full').onclick=()=>modal(`<h2>Preview</h2><div class="pvbig" role="img"${pv.flat?` aria-label="Flat proof of your ${p.name}"`:` tabindex="0" aria-label="${say()}"`}>${fig(1.9,.68)}</div><div class="acts"><button type="button" class="btn pri" data-close>Done</button></div>`,m=>{turnable($('.pvbig',m),1.9,.68);$$('[data-close]',m).forEach(b=>b.onclick=()=>{closeModal();drawRight()})});
  $$('[data-pm]').forEach(b=>b.onclick=()=>{pv.mode=b.dataset.pm;pv.flat=false;drawRight()});
  $('#o-col').onclick=()=>{S.optsOpen=!S.optsOpen;applyShell();drawRight()};
  $$('[data-sm]').forEach(b=>b.onclick=()=>{o.sizeMode=b.dataset.sm;if(o.sizeMode==='Custom')o.cdim=p.sizes[o.size].slice(0,3);drawStage();drawRight()});
  if($('#o-size'))$('#o-size').onchange=e=>{o.size=+e.target.value;drawStage();drawRight()};
  $$('[data-cd]').forEach(i=>i.onchange=()=>{const v=Math.max(0,+i.value||0);o.cdim[+i.dataset.cd]=u?v:v/25.4;drawStage()});
  $$('[data-om]').forEach(b=>b.onclick=()=>{o.material=+b.dataset.om;if(o.material!==0)o.hb=false;drawRight()});$$('[data-ol]').forEach(b=>b.onclick=()=>{o.lam=+b.dataset.ol;if(P[S.product].sides.length>1){if(!twoSided()&&S.side!==P[S.product].sides[0]){S.side=P[S.product].sides[0];S.sel=[];S.face=null}drawAll()}else drawRight()});
  if($('#o-hb'))$('#o-hb').onclick=()=>{o.hb=!o.hb;drawRight()};
  $$('[data-oh]').forEach(b=>b.onclick=()=>{o.hole=b.dataset.oh;drawRight()});
  $$('[data-ox]').forEach(b=>b.onclick=()=>{o.extra[b.dataset.ox]=+b.dataset.v;drawStage();drawRight()});
  $$('[data-oa]').forEach(b=>b.onclick=()=>{const k=b.dataset.oa;o.addons[k]=!o.addons[k];if(o.addons[k]&&ADDON_X[k])o.addons[ADDON_X[k]]=false;if(valveBad())for(const y of [96,D.zip+40,160,230]){D.valve.y=y;if(!valveBad())break}drawStage();drawRight()});
  $$('#opts [data-nk]').forEach(b=>b.onclick=()=>{o.ask=b.dataset.nk;drawRight();$('#n-in').focus()});
  $$('#opts [data-ne]').forEach(b=>b.onclick=()=>{o.ask=b.dataset.ne;drawRight();const n=$('#n-in');n.focus();n.setSelectionRange(n.value.length,n.value.length)});
  const noteOff=k=>{o.notes[k]='';if(o.ask===k)o.ask='';drawRight();const b=$(`#opts [data-nk="${k}"]`);if(b)b.focus()};
  $$('#opts [data-nx]').forEach(b=>b.onclick=()=>noteOff(b.dataset.nx));
  if($('#n-in')){const k=o.ask,n=$('#n-in'),ok=$('#n-ok'),done=()=>{const v=n.value.trim();if(!v)return;o.notes[k]=v;o.ask='';if(k==='mat')o.hb=false;drawRight();$(`#opts [data-ne="${k}"]`).focus()};
    n.oninput=()=>{ok.disabled=!n.value.trim()};ok.onclick=done;n.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();done()}if(e.key==='Escape'){e.stopPropagation();noteOff(k)}};$('#n-x').onclick=()=>noteOff(k)}
  $('#o-qty').onchange=e=>{o.qty=Math.floor(+e.target.value)||0;const q=price(),h=$('#o-qh');$('#tot .tl2').innerHTML=totText(q,o);$('#o-co').disabled=!q.ok;e.target.classList.toggle('bad',!q.ok);h.className='small '+(q.ok?'mut':'errtxt');h.textContent=qtyHint(q);anSchedule()};
  $('#o-chart').onclick=()=>modal(`<h2>Price chart · ${p.name}</h2><table class="tier"><thead><tr><th>Quantity</th><th>Price each</th></tr></thead><tbody><tr><td>1 (sample)</td><td>$30.00</td></tr>${p.tiers.map(t=>`<tr><td>${t[0].toLocaleString('en-US')}+</td><td>${money(t[1])}</td></tr>`).join('')}</tbody></table><p class="mut small" style="margin-top:10px">Base prices before material, finish and add-ons.</p><div class="acts"><button type="button" class="btn pri" data-close>Done</button></div>`);
}

/* ---------- checkout ---------- */
/* as on the live designer: a pouch with no zipper, tear notch or hang hole gets one question before checkout */
function startCheckout(){needLogin('checkout',askAddons)}
function askAddons(){
  const a=S.opts.addons;
  if(S.product!=='pouch'||a.zip||a.pzip||a.notch||a.ehole||a.rhole||S.opts.notes.add)return openCo();
  modal(`<h2>Need any add-ons?</h2><p>No zipper, tear notch or hang hole yet. These options can make your pouch easier to reseal, open or display in stores.</p><p>Find them under Add-ons in Options on the right, or continue as is.</p><div class="acts"><button type="button" class="btn" id="co-rev">Review add-ons</button><button type="button" class="btn pri" id="co-go">Continue to checkout</button></div>`,m=>{
    $('#co-go',m).onclick=()=>{closeModal();openCo()};
    $('#co-rev',m).onclick=()=>{closeModal();S.optsOpen=true;applyShell();drawRight();const t=$('#opts [data-oa]');if(t){const b=t.closest('.opt');b.scrollIntoView({block:'center'});b.classList.add('flash')}}});
}
const CHECKS=['Checking artwork against the dieline','Checking image resolution (300 DPI)','Preparing your proof'];
let coT;
function openCo(){S.sel=[];drawStage();S.co={step:'prep',n:0,ship:'Standard',order:'DY-'+(10482+Math.floor(Math.random()*400))};drawCo();tick()}
function tick(){clearTimeout(coT);coT=setTimeout(()=>{if(!S.co||S.co.step!=='prep')return;S.co.n++;if(S.co.n>=CHECKS.length){S.co.step='review'}drawCo();if(S.co.step==='prep')tick()},1300)}
/* price, then the days within which 60% and 95% of orders arrive */
const SHIP={Express:[58,5,7],Standard:[32,9,12],Economy:[18,20,26]};
/* with Notes the order is sent without paying: Review, then Confirmation, as Flow A is drawn */
function drawCo(){
  const c=S.co,el=$('#co');if(!c){el.hidden=true;return}el.hidden=false;
  const p=prod(),o=S.opts,pr=price(),nt=hasNotes(),steps=nt?['Review','Confirmation']:['Review','Shipping','Payment'],idx={prep:0,review:0,ship:1,pay:2,wait:2,done:3,sent:1}[c.step],ship=SHIP[c.ship];
  const specs=`<dl class="kv"><dt>Packaging</dt><dd>${p.name}</dd><dt>Size</dt><dd>${sizeLabel(p,o)}</dd><dt>Material</dt><dd>${o.notes.mat?'To be confirmed':p.material[o.material]+(o.hb?' · High barrier':'')}</dd><dt>${p.lamLabel}</dt><dd>${o.notes.lam?'To be confirmed':p.lam[o.lam]}</dd>${p.addons.length?`<dt>Add-ons</dt><dd>${addonNames().join(', ')||'None'}</dd>`:''}${(p.extra||[]).map(x=>`<dt>${x[1]}</dt><dd>${x[2][o.extra[x[0]]]}</dd>`).join('')}<dt>Quantity</dt><dd>${pr.sample?'1 (sample)':o.qty.toLocaleString('en-US')+' units'}</dd><dt>${nt?'Estimate · final price to be confirmed':'Subtotal'}</dt><dd><b>${nt?range(pr.total):money(pr.total)}</b></dd></dl>`;
  const wrote=nt?`<div id="co-notes"><h3 class="coh">Your notes</h3><dl class="kv nts">${noteList().map(x=>`<dt>${x[0]}</dt><dd>${esc(x[1])}</dd>`).join('')}</dl></div>`:'';
  let R='';
  if(c.step==='prep')R=`<h2>Preparing your proof</h2><p class="mut">This takes about 60 seconds. You can keep this page open.</p>${CHECKS.map((t,i)=>`<div class="chk ${i<c.n?'ok':i===c.n?'run':''}"><span class="st">${i<c.n?I('check',14):''}</span><span>${t}</span></div>`).join('')}`;
  else if(c.step==='review'){const low=D.objs.filter(x=>x.type==='image'&&!x.hidden&&dpiOf(x)<300).length;R=`<h2>Review your order</h2><h3 class="coh">Validation${low?'':`<span class="pass">${I('check',14)} Pass</span>`}</h3>
    <div class="chk ok"><span class="st">${I('check',14)}</span><span><b>Dieline registration</b><br><span class="small mut">Artwork is aligned to the dieline.</span></span></div>
    <div class="chk ${low?'warn':'ok'}"><span class="st">${I(low?'triangle-alert':'check',14)}</span><span><b>Image resolution</b><br><span class="small${low?'':' mut'}">${low?`${low} ${low===1?'image is':'images are'} below 300 DPI and may print blurry. Go back to replace or shrink ${low===1?'it':'them'}, or continue as is.`:'All placed images meet the 300 DPI minimum.'}</span></span></div>
    <h3 class="coh">Product details</h3>${specs}${wrote}<div class="row" style="justify-content:space-between;margin-top:16px"><button class="btn" id="co-back">Back to design</button><button class="btn pri" id="co-next">${nt?'Submit order':'Continue to shipping'}</button></div>${nt?'<p class="small mut" style="text-align:right;margin:8px 0 0">You won’t be charged yet.</p>':''}`}
  else if(c.step==='ship')R=`<h2>Shipping</h2><p class="mut">Delivery estimates show when 60% and 95% of orders arrive.</p>${Object.entries(SHIP).map(([k,v])=>`<label class="ship${c.ship===k?' on':''}"><span class="top"><span><input type="radio" name="ship" value="${k}"${c.ship===k?' checked':''} style="accent-color:var(--ink)"> ${k}</span><span>${money(v[0])}</span></span><span class="small mut">60% within ${v[1]} days · 95% within ${v[2]} days${pr.sample?'':' · '+money(v[0]/o.qty)+' per unit'}</span></label>`).join('')}<div class="row" style="justify-content:space-between;margin-top:16px"><button class="btn" id="co-prev">Back</button><button class="btn pri" id="co-next">Continue to payment</button></div>`;
  else if(c.step==='pay')R=`<h2>Payment</h2><dl class="kv"><dt>Subtotal</dt><dd>${money(pr.total)}</dd><dt>${c.ship} shipping</dt><dd>${money(ship[0])}</dd><dt><b>Total</b></dt><dd><b>${money(pr.total+ship[0])}</b></dd></dl><p class="mut small" style="margin-top:12px">Payment opens in a new tab on Shopify. Keep this page open.</p><div class="row" style="justify-content:space-between;margin-top:16px"><button class="btn" id="co-prev">Back</button><button class="btn pri" id="co-next">Pay ${money(pr.total+ship[0])}</button></div>`;
  else if(c.step==='wait')R=`<h2>Waiting for payment</h2><div class="chk run"><span class="st"></span><span>Finish paying in the Shopify tab. This page updates when your payment goes through.</span></div><p class="mut small">Not finished? We keep this order for 1 week so you can pay later from My Orders.</p><div class="note small" style="margin-top:12px">Demo only: <button class="link" id="co-paid">mark as paid</button></div>`;
  else if(c.step==='sent')R=`<h2>Order created. We’re confirming your price.</h2><p>Our team is reviewing your notes. We’ll email your final price within 24 hours. You won’t be charged until you see it and pay.</p><p class="mut">Order <b>${c.order}</b> · Estimate ${range(pr.total)}</p><ol class="nxt"><li>We review your notes.</li><li>You get your final price by email.</li><li>Pay from My Orders to start production.</li></ol>${wrote}<button class="btn pri" id="co-back" style="margin-top:16px">Back to design</button>`;
  else R=`<h2>Order confirmed</h2><p><span class="pass">${I('check',14)} Paid</span></p><p>Order <b>${c.order}</b> is confirmed. We’ve emailed your receipt.</p><div style="margin:16px 0">${specs}</div><p class="mut small">${c.ship} shipping · 95% of orders arrive within ${ship[2]} days</p><button class="btn pri" id="co-back" style="margin-top:12px">Back to design</button>`;
  el.innerHTML=`<header><button class="ib" id="co-x" aria-label="Back to design">${I('arrow-left')}</button><b>Checkout</b><div class="steps" aria-label="Checkout steps">${steps.map((s,i)=>`${i?'<b></b>':''}<span class="${i<idx?'done':i===idx?'on':''}"><i>${i<idx?I('check',12):i+1}</i>${s}</span>`).join('')}</div><span style="width:36px"></span></header>
  <div id="cobody"><div class="cop"><h2>Your design</h2><div class="proof">${stageMini(S.side,.8)}</div></div><div class="cop">${R}</div></div>`;
  const close=()=>{clearTimeout(coT);S.co=null;drawCo()};
  $('#co-x').onclick=close;if($('#co-back'))$('#co-back').onclick=close;
  $$('input[name=ship]',el).forEach(r=>r.onchange=()=>{c.ship=r.value;drawCo()});
  if($('#co-next'))$('#co-next').onclick=()=>{c.step={review:nt?'sent':'ship',ship:'pay',pay:'wait'}[c.step];drawCo()};
  if($('#co-prev'))$('#co-prev').onclick=()=>{c.step={ship:'review',pay:'ship'}[c.step];drawCo()};
  if($('#co-paid'))$('#co-paid').onclick=()=>{c.step='done';drawCo()};
}

/* ---------- walkthrough notes ----------
   A layer above the design for walking someone through it. A feature that stays as it is live gets one sentence.
   The others have two lines: what the live designer does today, and what this round asks for. Nothing here is part of the product UI.
   "Live" facts come from the 12/17 live check, the 12/20 screenshots and the 12/19 code read. */
const ST={live:['保留','线上有，照旧'],chg:['改','线上有，位置或做法变了'],new:['新增','线上没有'],del:['删','线上有，这次不做'],p1:['P1','不跟 Flow B 一起上'],p2:['P2','不跟 Flow B 一起上'],p3:['P3','不跟 Flow B 一起上'],p4:['P4','不跟 Flow B 一起上'],tbd:['待定','级别没定']};
const LATER=['p1','p2','p3','p4','tbd'];
const AREAS={assets:'My Assets',text:'Text',graphics:'Graphics',background:'Background',labels:'Labels',product:'Product',layers:'Layers',shell:'整体布局和左栏',bars:'顶部和底部工具条',canvas:'画布和浮动工具条',right:'右侧：Total、3D、Options',checkout:'Checkout'};
const TABKEYS=['assets','text','graphics','background','labels','product','layers'];
const GROUPS={frame:['shell','bars','canvas'],order:['right','checkout']};
/* a place kept for a later tier: drawn only while the notes are on */
const RESV=(id,st,title,note)=>`<div class="resv ${st}" id="${id}" lang="zh-Hans"><span class="rt"><b lang="en">${title}</b><span class="ant ${st}">${ST[st][0]}</span></span><span>${note}</span></div>`;
/* area, status, title, what the live designer does, what this round asks for (for P1, P2 and undecided items: what comes later),
   anchor, tag position, tag shown. Live features are kept unless a note says otherwise. A line with nothing to say is left out. */
const N=(a,s,t,l,n,sel,pos,tag)=>({a,s,t,l,n,sel,pos,tag});
const NOTES=[
  N('text','chg','Text','Text 面板既加文字也改样式：Text content、Style、Align、Font family、Font size、Font weight、Color。','改：面板只管加文字，样式都挪到浮动工具条。','#panel .pht h2','r'),
  N('text','live','Add a text box','加一个文字框到画布上。','从面板最下面挪到最上面。','#x-add'),
  N('text','live','Upload a font、Manage fonts','上传和删除字体，访客上传要先登录。字体有 Inter、Montserrat、Poppins、Work Sans 等。','Manage fonts 点了去 My Assets › My Brand 的 Fonts。','#x-font'),
  N('text','p2','多段文字一起改样式','','多选文字时改共同的样式，不一样的值显示 Mixed。'),
  N('text','p3','艺术字','','现成的文字样式，挑一个放上去再改内容。标题有艺术样式，净含量、成分表也是其中几个。','#x-req',null,false),

  N('graphics','chg','Graphics','图标在 Elements，图库在 Image › Image library，是两个入口。','改：合成一个入口，两个 tab：Icons、Images。分类和筛选先和线上一样，P2 再重新分类。','#panel .pht h2','r'),
  N('graphics','chg','搜索','Elements 和 Image library 各有一个搜索框。Elements 的搜索只搜第三方图标库，站内的 3,397 个图标搜不到。','改：一个搜索框，图标和图片的结果一起显示，各有一段，See all 看全部。站内的图标也能搜到，排在第三方的前面。','#panel .search'),
  N('graphics','live','Recently used','最近用过的 4 个图标，View all 看全部，可以移除。没有时显示 No recent icons.','放在 Icons 最上面。','#g-rec span','r'),
  N('graphics','p2','图标重新分类','48 个分类按字母排，每个分类最多显示 48 个。站内 3,397 个图标里有 1,272 个，哪个分类都点不出来。','按用途收成 9 组，每组先露一行。See all 进去看全部，Load more 接着加载。','#g-colors + .gh span','r'),
  N('graphics','p2','All / Black / Color','Black 开关在黑色和彩色两套图标之间切换，只对分类有效。','换成三选一的筛选，搜索结果也能筛。','#g-colors .chip:last-child','r'),
  N('graphics','p2','图片重新分类','Image library 有 16 个主题，按产品类型分：Coffee、Supplements、Skincare、Candles 等。','按包装上画的东西分，6 组 28 个：水果、咖啡茶坚果、甜点、蔬菜香料、花草、动物。点封面直接出图。线上的返回箭头和 Load more 保留。','#g-themes span','r'),
  N('graphics','new','图片来源','没有写。','新增：顶部写明图片来自第三方图库，文案待定。'),
  N('graphics','p2','Illustrations / Photos','Vector、Illustration、Sticker、Design、Photo 五个。前四个搜的是同一个矢量图库，只多加一个搜索词，结果有重复。','只留 Illustrations、Photos，默认 Illustrations。','#g-kinds .chip:last-child','r'),
  N('graphics','p2','认证和环保标识','图标库里混着回收、认证类标识，插入时没有提示。','第一次放时提示 Check before using this mark。USDA Organic 这类政府标志有现成的；Kosher、Non-GMO Project 这些机构的标志，用户自己上传。','#panel .cell:has(.tag)'),
  N('graphics','p2','贴图元素库','','重新选提供哪些素材，现在的很多不能用：一张图里拼了很多个，或者带字。每个贴图是独立图层，可以自由组合。单独上线。'),
  N('graphics','p3','AI 生成','','找不到时，让 AI 画一个。'),

  N('assets','chg','My Assets','上传在 Image 入口里：上传区、Image library、Uploaded images 在同一个面板。','改：自己的东西单独一个入口，排在最上面，分三组：Uploaded in this project（这个项目里传的图）、My Brand（logo 和字体）、My Library（存下来的图和码）。图库去了 Graphics › Images。','#panel .pht h2','r'),
  N('assets','live','Upload files','点击或拖入，PNG、JPG、WebP、SVG，每张最多 10 MB，每批最多 10 张，重复的文件有提示。传完直接放进画布的当前面。访客每天最多传 10 张，超了提示登录。','传完同时列在 Uploaded in this project。','#u-file'),
  N('assets','chg','Finished artwork?','只有 Rollstock 订样品、已生成 Dieline 时，Image 面板里有 Upload my artwork。','改：所有品类都有这条提示，放在上传区下面，点 Upload dieline 去 Flow A 上传成品。能点 X 关掉，关掉以后不再出现。','#u-fa b','r'),
  N('assets','chg','Uploaded in this project','Image 面板有 Uploaded images，QR Code 和 Barcode 各有一个 Generated 列表。登录后都自动按账号存，每份设计里都列出来。','改：这个项目里传的图自动列在这里，可以再放一次，不用登录。存过的也留在这里，标记变成绿色打勾。生成的码列在 Labels 里。','#u-here-h span','r'),
  N('assets','new','存图和码','没有这一步，登录后传了、生成了就自动存。','新增：每个图和码左上角有收藏标记，存了别的项目也能用。图点了选 Save to My Library 或 Save as logo，码直接存进 My Library。访客点的时候先登录。','#u-here .sv','b'),
  N('assets','live','删除','传过的图、生成过的码都可以删除。','已经放到画布上的不受影响。','#u-here .rmx','b'),
  N('assets','chg','上传失败','格式不对、超过 10 MB 的文件直接跳过，提示 2.4 秒后消失。没传上去的图留本地副本，保存设计时自动重试。','改：弹一个 toast，写明是哪个文件、什么原因。自动重试不变。'),
  N('assets','new','My Brand','没有。','新增：放品牌固定要用的东西，每份设计都看得到，别的功能会直接读。Fonts 出现在文字工具条的 Font 里。Logo 先存着，模板上线后自动填进模板。','#u-brand-h > span','r'),
  N('assets','new','Logo','没有。','新增：用户放进来的才是 logo，系统不判断。两种放法：点 Add logo 上传，或者点图上的收藏标记选 Save as logo。可以放多个。','#u-addlogo'),
  N('assets','chg','Fonts','传过的字体只记在当前浏览器里，换一台电脑就没有。','改：按账号存，传了自动列在这里，不用标记。和 Text 里的 Manage fonts 是同一份清单。','#u-fonts-h span','r'),
  N('assets','chg','My Library','登录后传的图、生成的码都自动按账号存，分别列在 Image › Uploaded images 和 Assets 的 Generated 列表里。','改：只放手动存下来的图和码，每份设计都看得到，点了放进画布。系统按类型分成 Images、Codes，不用用户整理。移出 My Library 不影响已经放到画布上的。','#u-lib-h > span','r'),
  N('assets','chg','没登录时','存过的内容要登录才能看。','改：My Library 放一张提示卡片，写明登录后能看到什么：存过的图和码、填过的 Nutrition / Supplement Facts（P1）、模板（P2）。能点 X 关掉，关掉以后标题右边留 Log in to view。','#u-lib b','r'),
  N('assets','new','在 Account 里管理','没有。','新增：Account 里加一页，和存进账号的是同一份，能改名、能删。改了或删了，已经做好的设计不变。'),
  N('assets','p3','Brand colors','','品牌色放在 My Brand。跟 AI 一起考虑，不一定做。','#u-brandc',null,false),
  N('assets','p1','Saved label data','','填过的营养表存在 My Library，换包装不用重填。','#u-nfd',null,false),
  N('assets','p2','跟着 Templates 一起改','','自己存的模板也列在 My Library，换模板时自动带上 logo。','#u-tpl',null,false),

  N('background','chg','Background','入口叫 Color，排在 Image 和 Elements 中间。','改名 Background，排在 Graphics 后面，icon 用油漆桶。','#panel .pht h2','r'),
  N('background','chg','只改当前面','面板顶部是 Apply to：当前面名 / All layers（有的品类是 All outside / All inside）。选了 All layers 以后每次改色都改全部面，点了别的面才回到单面。','改：只改当前面。顶部写 Editing + 面名，点 Change 再去刀线图上选面。双面印刷时 Outside、Inside 各存各的。','#panel .facebar','tl'),
  N('background','new','没选面时','没选面也能改，改到默认的面或上一次选的面。','新增：多面的包装先显示 Select a face，不出现颜色控件。只有一个面的包装直接进。','#b-none'),
  N('background','live','Solid / Gradient / None','Solid、Gradient（Linear / Radial / Angular，角度，加减颜色，拖动排序）、无色。','Radial 不显示角度。','#panel .facebar + .seg'),
  N('background','live','色值和透明度','19 个 Presets。色值用 HEX、CMYK、RGB、HSL 输入，带透明度。','','#b-op'),
  N('background','live','Pattern','None + 11 种底纹，Pattern color 和透明度单独调，可以叠在渐变上。','','#panel .pat'),
  N('background','chg','Apply to other faces','All layers：对全部面一直生效。','改：点 Apply to other faces 用到其他面，默认选中全部面。只用这一次，之后再改还是只改当前面。','#b-apply'),
  N('background','chg','透明膜','膜类材质有透明开关，纸盒、展示盒、购物袋没有。','改：不另做开关，膜类材质选 None 就是透明。'),

  N('labels','chg','Labels','入口叫 Assets，首屏两张卡片：QR Code、Barcode。','改名 Labels。首屏还是卡片，每张点进去是一整页：营养表也要放在这里，表单很长，不做成小 tab。','#panel[data-sub=""] .pht h2','r'),
  N('labels','live','QR Code','Content、Foreground、Background（CMYK + 透明度）、Transparent background、Generate。','','#panel [data-lt="qr"],#panel[data-sub="qr"] .pht h2'),
  N('labels','live','Barcode','Content（自动补校验位）、Barcode format（UPC / EAN）、Human readable text、Foreground、Background、Transparent background、Generate。','','#panel [data-lt="barcode"],#panel[data-sub="barcode"] .pht h2'),
  N('labels','p1','Nutrition Facts、Supplement Facts','','营养表。卡片的位置留着。','#l-nf',null,false),
  N('labels','chg','Generate','访客点 Generate 先弹登录，标题是 Login required to save design。登录后要再点一次 Generate 才生成。','改：登录后接着生成，弹窗里写明为什么要登录。','#l-gen'),
  N('labels','chg','生成过的码','QR Code 和 Barcode 各有一个 Generated 列表：缩略图、内容、更新日期，可以再放一次，可以删除。按账号列，别的设计里生成的也在。','改：两个列表合成一个，叫 Generated in this project，放在 Labels 首屏的卡片下面。只列这个项目里生成的，可以再放一次，可以删除。点收藏标记存进 My Library，才会显示在 My Assets。','#l-made-h span','r'),
  N('labels','live','改已经生成的码','选中画布上的码，回到它的编辑页改，改完原地更新。','从浮动工具条的 Edit 进编辑页，改完点 Update。'),

  N('product','chg','Product','换包装在顶栏左上角的包装名称下拉里。','改：放进左栏，排在主组最后一个。Size、Material 这些在右侧 Options。','#panel .pht h2','r'),
  N('product','chg','品类','能选 8 种：Stand Up Pouch、Flat Bottom Pouch、Flat Pouch、Stick Pack、Rollstock、Mailer Box、Folding Carton、Retail Shopping Bag。','加 test 环境上的新品。Tissue Paper 跟 Flow B 一起上，要另外做满版设计。Retail Display Box、Poly Mailer 是 P1，哪种上线了就加哪种。','#panel .pcur'),
  N('product','live','Switch product?','选另一种包装时弹 Switch product? 确认，确认后清空设计。','','#panel [data-prod]'),

  N('layers','chg','Layers','在右栏中间，3D 预览的下面。','改：挪到左栏，单独放在最下面。','#panel .pht h2','r'),
  N('layers','live','Group / Ungroup','标题旁边有 Group、Ungroup。','','#ly-g','tl'),
  N('layers','live','排序','每行有拖动把手和上下箭头，两种排法都能用。','','#ly-up','t'),
  N('layers','live','隐藏、锁定','每行有眼睛和锁。','','#panel .ly'),
  N('layers','new','重命名','不能改名。','新增：双击名字改名。','#panel .ly .nm','t'),
  N('layers','live','Finish 标记','加了工艺的图层有标记。',''),
  N('layers','live','没有图层时','显示 Add artwork to view available layers.','','#ly-none'),

  N('shell','chg','左栏 7 个入口','6 个入口：Setup、Text、Image、Color、Elements、Assets。换包装在顶栏，Layers 在右栏。','改成 My Assets → Text → Graphics → Background → Labels → Product，Layers 单独在最下面。Templates 是 P2，AI 是 P3，都不出现，位置留在 My Assets 和 Text 之间。','#rail','in'),
  N('shell','chg','浮动卡片布局','左栏、面板、顶栏、右栏都贴边固定。','改：左栏和面板、上下工具条、右侧三张卡片都浮在画布上。'),
  N('shell','live','收起面板','面板可以收起，点左栏的入口再展开。','收起按钮在面板右上角。'),

  N('bars','chg','inch / mm','在 Setup 的 Size 里切单位。','改：放到画布顶部工具条，标尺、尺寸标注、W / H 一起换。','#top .seg','b'),
  N('bars','chg','Save','手动 Save，旁边显示 Not saved yet 或 Last saved at 14:18。访客点 Save 先弹登录。登录后每 3 分钟自动存一次。','改：按钮自己显示状态。有改动没存是 Save 加一个点，然后是 Saving…、Saved。没存上时变成 Try again，同时写明原因。上次保存的时间放进 tooltip，鼠标移上去就显示。登录和自动保存不变。','#t-save','tl'),
  N('bars','live','Dieline','8 种包装的顶栏都有 Download dieline，选 AI 或 PDF，要先登录。','按钮上只写 Dieline。','#t-dl','b'),
  N('bars','del','返回产品页','顶栏最左边有返回箭头 ←。','删：不放返回产品页的入口。⋯ 里 P0 没有内容，等 P1、P2 的功能上线再出现。','#t-more','tl'),
  N('bars','p2','Rename、Duplicate','没有。','给整份设计改名、复制一份，放在 ⋯ 里。跟多 SKU、购物车一起上线。','#t-more','b'),
  N('bars','p1','First-time tutorial','没有。','第一次打开时分几步介绍左栏、画布、右侧和 Checkout。能跳过，在 ⋯ 里能重新打开。'),
  N('bars','p4','分享链接','','用链接把设计分享给别人看。'),
  N('bars','chg','Undo / Redo','在顶栏中间。','改：挪到画布底部工具条。','#t-undo','t'),
  N('bars','chg','缩放、抓手','顶栏中间：缩小、百分比、放大、适应窗口、抓手，各一个按钮。','改：挪到底部工具条，只留百分比和抓手两个按钮。百分比点开是菜单：Zoom in、Zoom out、Fit to screen、固定比例。','#z-menu','t'),
  N('bars','new','尺寸、标尺、自动对齐的开关','尺寸标注和自动对齐一直开着，没有开关。没有标尺。','新增：三个都能开关。标尺是新的，单位跟着 inch / mm。','#z-rul','t'),

  N('canvas','chg','面名标签和选面','点刀线图上的面可以选中，3D 转过去，高亮约 2 秒后消失。pouch 的面上有浅灰色 FRONT、BACK、GUSSET 字样，盒子没有。','改：每个品类的每个面都有面名标签，选中的面一直高亮。选面时 3D 照旧转过去。','#stage .fname.on','r'),
  N('canvas','live','尺寸标注','刀线图上标着宽、高、底的尺寸和封边宽度，跟着 inch / mm 换。','','#stage .dimln.v','tl'),
  N('canvas','chg','刀线图例','画布右下角：Trim line、Seal boundary（盒子和购物袋是 Crease line，Rollstock 多一个 Eye mark）、Guide lines do not print.','改：说明改成 These lines won’t be printed.，其他不变。','#lgd','tl'),
  N('canvas','live','Outside / Inside','双面印刷的盒子在画布右上角切 Outside / Inside，切换后清空选中。','','#cvx .seg','b'),
  N('canvas','live','在画布上拖 Add-ons','拉链、Valve 可以在画布上拖，和别的重叠时弹回并报错。','','#stage [data-zip],#stage [data-valve]','tl'),
  N('canvas','live','移动、缩放、旋转、框选','拖动，拖角缩放，拖蓝色手柄旋转。框选或 ⌘A 选中几个，几个共用一个框，拖角一起缩放。',''),
  N('canvas','chg','自动对齐','拖动时对齐到当前面的边和中线，有虚线，还写着离面的顶边多远。缩放对齐到面的边，旋转到 90° 的倍数时停住。','改：还能对齐旁边的对象和封边线。按住 ⌘ / Ctrl 拖就不对齐。'),
  N('canvas','new','Position','没有。','新增：一下放到面的正中或者贴边，也能输入准确的位置和大小。','#ftb [data-a="pos"]','t'),
  N('canvas','new','前后顺序','只能去 Layers 里排。','新增：在浮动工具条里也能改。','#ftb [data-a="order"]','b'),
  N('canvas','new','Shift 点选、方向键','都没有。','新增：按住 Shift 一个一个加选。方向键挪一步，加 Shift 挪十步。'),
  N('canvas','chg','浮动工具条','选中后的工具条固定在画布底部中间（Flip、Crop、Duplicate、Delete），W / H 在画布左上角，文字样式在左栏 Text 面板。','改：工具条跟着选中的对象走，文字、图片、图形、码各有一套。','#ftb','lo'),
  N('canvas','chg','文字样式','在 Text 面板里：Text content、Aa 大写、I、U、对齐、Font family、Font size、Font weight、Color（CMYK + 透明度）。没有单独的 B，粗细用 Font weight 选。','改：都挪到浮动工具条。字体列表里，每个字体名用它自己的字体显示。改字用双击，在画布上直接改。','#ftb [data-a="font"]','t'),
  N('canvas','live','Crop、Remove White','选中图片后有 Crop（Rectangle / Freeform，能还原）和 Remove White。','放进浮动工具条。','#ftb [data-a="crop"]','t'),
  N('canvas','live','Flip','文字、图片、图标都能左右翻转。','','#ftb [data-a="fh"]','b'),
  N('canvas','tbd','QR Code、Barcode 的 Flip','码也能左右翻转。','要不要去掉。翻过来数字是反的，也可能扫不出来。'),
  N('canvas','chg','W / H','图片和图标在画布左上角输入 W / H，有比例锁。','改：放进 Position，每种对象都有。'),
  N('canvas','live','低分辨率提醒','图片不到 300 DPI 时显示 Low image resolution，写着最大能放多大。','放进浮动工具条。','#ftb [data-a="lowres"]','t'),
  N('canvas','live','Remove Background','选中图片后有 Remove Background，要先登录。去完开一个窗口修边：Restore、Erase、Brush size、Undo、Redo、Reset、Hold to compare，再点 Apply。图库的图也能用。','放进浮动工具条。线上 12/17 实测时报错，上线前要修好。','#ftb [data-a="rmbg"]','t'),
  N('canvas','new','高清化','图片太糊时只有提醒，没有解决办法。','新增：一键变清晰，先登录，不满意可以 Undo。已经够清晰的图不能点，省得浪费次数。','#ftb [data-a="hd"]','t'),
  N('canvas','chg','AI 次数限制','Remove Background 每个账号每天 5 次，按钮上写着用了几次。用完只说到上限了，没说什么时候能再用。处理失败的不算。','改：Remove Background 和高清化各算各的，按钮上写还剩几次。用完提示要等一段时间才能再用。处理失败的都不算。高清化每天几次待定。','#ftb [data-a="rmbg"] .ct','t'),
  N('canvas','chg','码可能扫不出来时','只在导出的 Dieline PDF 里检查条码，宽不到 30 mm 或高不到 12 mm 才写出来。','改：在画布上就提醒，太小、码和背景颜色太接近都算。最小多大待定。','#ftb [data-a="small"]','t'),
  N('canvas','live','图标改色','Elements 里的图标插入后都能改 Icon color 和透明度，还有 W / H 加比例锁、Flip。彩色图标选了颜色，整个图标变成这一个颜色。Image library 的图是 JPG，不能改色。','放进浮动工具条。','#ftb [data-a="color"]:first-child','t'),
  N('canvas','chg','颜色面板','文字和图标的颜色：一个色块，点了打开浏览器自己的选色窗口。旁边选 CMYK、HEX、RGB、HSL 输入，默认 CMYK，带透明度。','改：文字、图标、底色、底纹和码都用同一个颜色面板。新增：列出这份设计里已经用过的颜色；从画布上取色；写明换算成 CMYK 是多少；颜色太亮、印出来会偏暗时提醒。','#ftb [data-a="color"]:not(:first-child)','t'),
  N('canvas','tbd','Pantone 色号','没有。','输入色号，按这个色印，不加价。显示色号对应的颜色要不要付费、数码印刷的袋子印出来怎么样，还要确认。'),
  N('canvas','chg','Finish','右栏最下面的 Finishing effects：选中图层后加 Spot UV、Hot foil 等，每个品类能选的不一样。','改：挪到浮动工具条，直接写 Finish，不只放 icon。能选的工艺和线上一样按品类变，加了的对象在 Layers 里有标记。','#ftb [data-a="fin"]','t'),
  N('canvas','live','Opacity、Duplicate、Delete','Duplicate、Delete 在底部工具条，透明度在面板里。','放在浮动工具条最右边。','#ftb [data-a="del"]','t'),
  N('canvas','chg','选中几个对象','旁边有 Group / Ungroup，可以一起挪、缩放、复制、删除。','改：工具条写着选中几个，加上互相对齐和等距。其他保留。','#ftb .cnt','t'),

  N('right','chg','Total + Checkout','单价、Total、Checkout 在顶栏最右边。访客点 Checkout 先弹登录。','改：做成右上角的一张卡片，放 Total、单价和 Checkout。先登录保留。','#tot','tl'),
  N('right','chg','3D 预览','右栏最上面。pouch 有 Empty / Filled / Opened，可以拖着转，右上角开全屏。','删：Empty。留 Filled 和 Opened。拖着转、开全屏不变。','#pv3','tl'),
  N('right','chg','Flat proof','盒子用 Flat ↔ Folded 滑杆看展开和折起。','改：Flat proof 看平面稿，所有品类都有，盒子的滑杆并进这里。','#pv-flat','t'),
  N('right','chg','Options','Size、Quantity、Material、Lamination、Add-ons 等都在左栏第一个入口 Setup 里。','改：挪到右侧 Options，一直看得到，» 可以收起。每个品类的参数和线上一样。','#opts .oh','tl'),
  N('right','live','Size','Standard size / Custom size。预设尺寸带用途名，比如 3" x 4" · Spices。','','#opts [data-sm="Standard"]','tl'),
  N('right','live','改尺寸以后','画布上的内容都留着。超出 Trim line 的，在 Review 里列出来。',''),
  N('right','live','Material、High barrier、Lamination','Material：Classic / Recyclable / Compostable。High barrier 只有 Classic 能开。Lamination：Matte / Gloss / Soft touch。','High barrier 从开关改成 chip。','#o-hb','tl'),
  N('right','chg','Add-ons','复选框列表：Standard zipper、Powder-proof zipper、Tear notch、Valve、Euro hang hole、Round hang hole。hang hole 可以选 Small / Standard / Large。','改成 chip。两种 zipper 只能选一个，两种 hang hole 只能选一个，选了 hang hole 再选大小。','#opts [data-oa]','tl'),
  N('right','new','Other：材料、覆膜','只能选列出来的。','新增：最后一个是 Other，用户自己写要什么。写完能改、能删。','#opts [data-nk="mat"]','tl'),
  N('right','new','Something else','没有。选不到的没地方写，比如 Flat Bottom Pouch 的 tin tie、盒子的内衬、购物袋提手的颜色和款式。','新增：Add-ons 最后加 Something else，用户自己写。Rollstock、盒子、购物袋没有 Add-ons，放在选项最后。','#o-more','r'),
  N('right','new','写了 Notes 以后的价格','','新增：Total 变成 Estimate，是一个范围。24 小时内确认最终价格。','#tot .rng','r'),
  N('right','live','Seal width、Bottom','Seal width：Narrow / Standard / Wide。Bottom：Doyen / K-Seal / Plow bottom。','','#opts [data-ox]','tl'),
  N('right','live','每种包装自己的选项','Flat Bottom Pouch 选印几面，Stick Pack 选封口方向，Rollstock 选 Format、Eye mark 和包装机要求，Folding Carton 选 Box style 和 Thickness，Retail Shopping Bag 选纸的颜色。',''),
  N('right','live','Quantity','填 1 是订样品，其他至少 100。填 5 会报错，Checkout 变灰。View price chart 看阶梯价。','','#opts label[for="o-qty"]','r'),
  N('right','p3','选项配图','','Material、Lamination、Add-ons 的选项加图片和说明。'),

  N('checkout','live','Need any add-ons?','pouch 没选 zipper、tear notch、hang hole 时，点 Checkout 先弹这个提示：Review add-ons 回去加，Continue to checkout 继续。','提示里说的位置改成右侧 Options 的 Add-ons。','#co-go','t'),
  N('checkout','live','装液体、深色掉色的提醒','Stick Packs 会问是否装液体，装的话封边从 8 mm 改成 10 mm。大面积深色印在 Recyclable 纸上时，提醒可能掉色，可以换成 Classic。',''),
  N('checkout','live','没解决的问题要确认','图片不到 300 DPI、内容超出刀线时，勾选确认才能继续。',''),
  N('checkout','chg','Review','Review my design 是一整页：约 60 秒 Preparing proof。左边 Product details，中间稿子（可以缩放），右边 Validation（Dieline registration、Image resolution 300 DPI）。','改：等待时右边按步骤打勾，显示进度。检查项、Product details、稿子都保留。','#cobody .cop:nth-child(2) h2'),
  N('checkout','chg','Review → Shipping → Payment','Review 之后弹 Design confirmed：锁价，选 Express / Standard / Economy（每档有运费、每件运费、60% 和 95% 订单的到货时间），再去付款。','改：合成一页三步，顶部是步骤条。付款在新标签页开 Shopify，原页面等待，付完变成订单确认。','#co .steps','b'),
  N('checkout','new','有 Notes 的订单','没有。','新增：和 Flow A 一样。Review 列出用户写的，价格是估算，点 Submit order 先提交，不付钱。确认最终价格以后再付。','#co-notes h3','r')
];
const AN={on:true,list:false,view:'tab',filter:'',side:'right',hover:null,pin:null,key:''};
/* an unchanged feature is one sentence. It gets a second line only when something about it is different */
const noteBody=n=>`${n.l?(n.s==='live'?`<p>和线上功能一致：${n.l}</p>`:`<p><span class="k">线上</span>${n.l}</p>`):''}${n.n?`<p><span class="k">${LATER.includes(n.s)?ST[n.s][0]:'这次'}</span>${n.n}</p>`:''}`;
const noteHead=n=>`<div class="anh"><span class="ant ${n.s}">${ST[n.s][0]}</span><b>${n.t}</b></div>`;
let anRaf=0;
function anSchedule(){if(!anRaf)anRaf=requestAnimationFrame(()=>{anRaf=0;anLayout()})}
/* false when the point is scrolled or clipped out of view by any ancestor */
function anInView(el,x,y){for(let p=el.parentElement;p&&p!==document.documentElement;p=p.parentElement){const cs=getComputedStyle(p);if(cs.overflowX!=='visible'||cs.overflowY!=='visible'){const q=p.getBoundingClientRect();if(x<q.left-2||x>q.right+2||y<q.top-2||y>q.bottom+2)return false}}return x>=0&&y>=0&&x<=innerWidth&&y<=innerHeight}
/* the element a note points at, in the topmost open layer; null when it isn't on screen */
function anTarget(n){
  if(!n.sel||(TABKEYS.includes(n.a)&&(S.tab!==n.a||!S.panelOpen)))return null;
  const layer=!$('#modal').hidden?$('#modal'):S.co?$('#co'):$('#app'),el=layer.querySelector(n.sel);
  if(!el)return null;const r=el.getBoundingClientRect();if(!r.width&&!r.height)return null;return{el,r};
}
function anLayout(){
  const box=$('#anno'),hl=$('#anhl');document.body.classList.toggle('an-on',AN.on);
  box.hidden=!AN.on;
  /* a tag never sits on top of an open popover or the floating toolbar, unless it belongs to it */
  const tops=[popEl,$('#ftb')].filter(e=>e&&!e.hidden).map(e=>({e,r:e.getBoundingClientRect()})),covered=(el,x,y)=>tops.some(o=>!o.e.contains(el)&&x>o.r.left-12&&x<o.r.right+12&&y>o.r.top-9&&y<o.r.bottom+9);
  const dr=AN.list?$('#notes').getBoundingClientRect():null,hot=AN.hover!=null?AN.hover:AN.pin;let hotR=null;
  NOTES.forEach((n,i)=>{
    const t=AN.on||i===hot?anTarget(n):null;
    if(i===hot&&t&&anInView(t.el,t.r.left+Math.min(t.r.width/2,20),t.r.top+Math.min(t.r.height/2,12)))hotR=t.r;
    if(!n.el)return;
    if(!t||!AN.on){n.el.style.visibility='hidden';return}
    const r=t.r,w=n.el.offsetWidth,fb=n.pos!=='lo'&&t.el.closest('#ftb'),fr=fb&&fb.offsetHeight>60?fb.getBoundingClientRect():null,p=t.el.tagName==='H2'?'r':fr?(r.top+r.height/2<fr.top+fr.height/2?'t':'b'):n.pos||'tr';
    let x,y,ax,ay;
    if(p==='lo'){x=r.left-w+6;y=r.top-9;ax=r.left+2;ay=r.top+2}
    else if(p==='tl'){x=r.left-8;y=r.top-9;ax=r.left+2;ay=r.top+2}
    else if(p==='r'){x=r.right+6;y=r.top+(r.height-18)/2;ax=r.right-2;ay=r.top+r.height/2}
    else if(p==='t'){x=r.left+(r.width-w)/2;y=r.top-16;ax=r.left+r.width/2;ay=r.top+2}
    else if(p==='b'){x=r.left+(r.width-w)/2;y=r.bottom-2;ax=r.left+r.width/2;ay=r.bottom-2}
    else if(p==='in'){x=r.right-w-6;y=r.top+6;ax=r.right-6;ay=r.top+8}
    else{x=r.right-w+8;y=r.top-9;ax=r.right-2;ay=r.top+2}
    const cx=x+w/2,cy=y+9;
    if(!anInView(t.el,ax,ay)||covered(t.el,cx,cy)||(dr&&cx>dr.left&&cx<dr.right&&cy>dr.top&&cy<dr.bottom)){n.el.style.visibility='hidden';return}
    n.el.style.left=clamp(x,4,innerWidth-w-4)+'px';n.el.style.top=clamp(y,4,innerHeight-22)+'px';n.el.style.visibility='visible';n.el.classList.toggle('hot',i===hot);
  });
  if(hotR){hl.hidden=false;hl.style.left=hotR.left-4+'px';hl.style.top=hotR.top-4+'px';hl.style.width=hotR.width+8+'px';hl.style.height=hotR.height+8+'px'}else hl.hidden=true;
}
function anTip(n,r){
  const t=$('#antip');t.innerHTML=`${noteHead(n)}${noteBody(n)}`;t.hidden=false;
  const w=t.offsetWidth,h=t.offsetHeight,below=r.bottom+8;
  t.style.left=clamp(r.left,8,innerWidth-w-8)+'px';t.style.top=(below+h<=innerHeight-8?below:Math.max(8,r.top-h-8))+'px';
}
function drawWt(){
  const on=$('#wt-on'),ls=$('#wt-list');on.setAttribute('aria-pressed',AN.on);on.textContent=AN.on?'标注：开':'标注：关';ls.setAttribute('aria-expanded',AN.list);ls.textContent=`${AREAS[S.tab]} 的 ${NOTES.filter(n=>n.a===S.tab).length} 条说明`;
}
function anAreas(){return AN.view==='tab'?[S.tab]:AN.view==='all'?Object.keys(AREAS):GROUPS[AN.view]}
function drawNotes(force){
  const el=$('#notes');el.hidden=!AN.list;if(!AN.list){AN.key='';return}
  const key=[AN.view,AN.filter,S.tab,AN.side,AN.pin].join('|');if(key===AN.key&&!force)return;AN.key=key;
  const areas=anAreas(),inA=NOTES.map((n,i)=>({n,i})).filter(x=>areas.includes(x.n.a)),items=inA.filter(x=>!AN.filter||x.n.s===AN.filter);
  const old=$('.anb',el),sc=old?old.scrollTop:0;
  el.className=AN.side==='left'?'left':'';
  el.innerHTML=`<header><h2>功能标注</h2><button type="button" class="ib" id="an-side" aria-label="把清单换到另一边" title="换到另一边">${I('arrow-left-right',18)}</button><button type="button" class="ib" id="an-x" aria-label="关闭清单" title="关闭">${F('close')}</button></header>
  <div class="anv" role="group" aria-label="看哪一部分">${[['tab',AREAS[S.tab]],['frame','画布和工具条'],['order','右侧和 Checkout'],['all','全部']].map(v=>`<button type="button" class="${AN.view===v[0]?'on':''}" data-v="${v[0]}" aria-pressed="${AN.view===v[0]}">${v[1]}</button>`).join('')}</div>
  <div class="anf" role="group" aria-label="按状态筛选"><button type="button" class="${AN.filter?'':'on'}" data-f="" aria-pressed="${!AN.filter}">全部 ${inA.length}</button>${Object.keys(ST).filter(k=>AN.filter===k||inA.some(x=>x.n.s===k)).map(k=>`<button type="button" class="${AN.filter===k?'on':''}" data-f="${k}" aria-pressed="${AN.filter===k}" title="${ST[k][1]}"><span class="ant ${k}">${ST[k][0]}</span>${inA.filter(x=>x.n.s===k).length}</button>`).join('')}</div>
  <div class="anb">${areas.map(a=>{const its=items.filter(x=>x.n.a===a);return its.length?`<h3>${AREAS[a]}</h3>${its.map(x=>`<article class="ani${AN.pin===x.i?' hot':''}" data-n="${x.i}" tabindex="0">${noteHead(x.n)}${noteBody(x.n)}</article>`).join('')}`:''}).join('')||'<p class="none">这里没有这一类。</p>'}</div>
  <footer>线上的功能默认保留。线上的情况来自 12/17 实测、12/20 截图和 12/19 代码。</footer>`;
  $('.anb',el).scrollTop=sc;
  $('#an-x').onclick=()=>{AN.list=false;AN.pin=null;drawNotes();drawWt();anSchedule()};
  $('#an-side').onclick=()=>{AN.side=AN.side==='left'?'right':'left';drawNotes();anSchedule()};
  $$('[data-v]',el).forEach(b=>b.onclick=()=>{AN.view=b.dataset.v;AN.pin=null;drawNotes();anSchedule()});
  $$('[data-f]',el).forEach(b=>b.onclick=()=>{AN.filter=b.dataset.f;drawNotes()});
  $$('.ani',el).forEach(a=>{const i=+a.dataset.n,n=NOTES[i];
    a.onmouseenter=()=>{AN.hover=i;anSchedule()};a.onmouseleave=()=>{AN.hover=null;anSchedule()};
    const go=()=>{AN.pin=AN.pin===i?null:i;if(TABKEYS.includes(n.a)&&(S.tab!==n.a||!S.panelOpen)){S.tab=n.a;S.panelOpen=true;drawRail();drawPanel();reflow()}drawNotes();anSchedule()};
    a.onclick=go;a.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}});
}
function anOpenAt(i){
  const n=NOTES[i];AN.list=true;AN.filter='';AN.view=TABKEYS.includes(n.a)?'tab':GROUPS.frame.includes(n.a)?'frame':'order';AN.pin=i;
  drawNotes(true);drawWt();const it=$(`#notes .ani[data-n="${i}"]`);if(it)it.scrollIntoView({block:'center'});anSchedule();
}
function anInit(){
  const box=$('#anno');
  NOTES.forEach((n,i)=>{if(!n.sel||n.tag===false)return;const b=document.createElement('button');b.type='button';b.className='ant tg '+n.s;b.textContent=ST[n.s][0];b.dataset.n=i;b.setAttribute('aria-label',ST[n.s][0]+'：'+n.t);b.style.visibility='hidden';box.appendChild(b);n.el=b});
  const tipOn=e=>{const b=e.target.closest('.tg');if(b)anTip(NOTES[+b.dataset.n],b.getBoundingClientRect())},tipOff=()=>{$('#antip').hidden=true};
  box.addEventListener('mouseover',tipOn);box.addEventListener('mouseout',tipOff);box.addEventListener('focusin',tipOn);box.addEventListener('focusout',tipOff);
  box.addEventListener('click',e=>{const b=e.target.closest('.tg');if(b){tipOff();anOpenAt(+b.dataset.n)}});
  $('#wt-on').onclick=()=>{AN.on=!AN.on;tipOff();drawWt();anLayout()};
  $('#wt-list').onclick=()=>{AN.list=!AN.list;if(!AN.list)AN.pin=null;drawNotes(true);drawWt();anSchedule()};
  const mo=new MutationObserver(anSchedule);['#app','#modal','#co'].forEach(s=>mo.observe($(s),{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','class','style']}));
  addEventListener('scroll',anSchedule,true);addEventListener('resize',anSchedule);
  drawWt();anLayout();
}

/* ---------- boot ---------- */
function drawAll(){applyShell();drawTop();drawRail();drawPanel();drawStage();drawRight()}
function seed(){
  const mk=o=>Object.assign({id:uid(),side:'Outside',rot:0,op:1,color:'#1C1C1C'},o);
  Object.assign(bgOf('Front','Outside'),{color:'#F3EDE2'});Object.assign(bgOf('Back','Outside'),{color:'#F3EDE2'});Object.assign(bgOf('Gusset','Outside'),{color:'#195C21'});
  D.objs=[
    mk({type:'icon',lock:true,name:'Coffee',icon:'coffee',face:'Front',x:93,y:92,w:64,h:64,color:'#195C21'}),
    mk({type:'text',name:'MORNING ROAST',text:'MORNING ROAST',face:'Front',x:10,y:174,w:230,h:0,font:'Josefin Sans',size:24,weight:700,align:'center',color:'#195C21'}),
    mk({type:'text',name:'Whole bean coffee',text:'Whole bean coffee · 12 oz',face:'Front',x:25,y:218,w:200,h:0,font:'Inter',size:14,weight:400,align:'center'}),
    mk({type:'text',name:'Our story',text:'Roasted in small batches in Portland, Oregon.',face:'Back',x:35,y:120,w:180,h:0,font:'Raleway',size:16,weight:400,align:'center'})
  ];
  /* three uploads, the photo too small to print sharp: My Assets shows its list from the start, and a picture that needs Enhance is
     one click away. Nothing is saved yet.
     Logging in brings what the account already holds (see logIn) */
  S.uploads=[{id:uid(),name:'morning-roast-logo.svg',saved:false,src:sampleLogo(),nw:1200,nh:1200},{id:uid(),name:'coffee-illustration.svg',saved:false,src:imgSvg('Coffee beans','Illustrations',1),nw:1200,nh:1200},{id:uid(),name:'beans-closeup.jpg',saved:false,src:imgSvg('Coffee beans','Photos',2),nw:480,nh:480}];
}
function fit(){applyShell();if(S.auto===false)return;const sc=$('#scroll'),p=prod(),cs=getComputedStyle(sc),px=parseFloat(cs.paddingLeft)+parseFloat(cs.paddingRight),py=parseFloat(cs.paddingTop)+parseFloat(cs.paddingBottom);S.zoom=clamp(Math.floor(Math.min((sc.clientWidth-px-16)/p.stage[0],(sc.clientHeight-py-16)/p.stage[1])*20)/20,.5,1.5)}
seed();fit();drawAll();anInit();
addEventListener('resize',()=>{fit();drawStage()});
$('#scroll').addEventListener('scroll',()=>{drawFtb();drawRulers()});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{drawStage()});
