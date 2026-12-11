const fs=require('fs');const {tokens}=require('./tok.js');
const [,,inF,outF]=process.argv;
let src=fs.readFileSync(inF,'utf8');
const dict=new Map();
for(const line of (fs.readFileSync('en.tsv','utf8')+'\n'+fs.readFileSync('en2.tsv','utf8')).split(/\r?\n/)){if(!line.includes('\t'))continue;const [k,v]=line.split('\t');if(dict.has(k))console.log('DUP',k);dict.set(k,v);}
const a=src.indexOf('<script>')+8,b=src.lastIndexOf('</script>');
let js=src.slice(a,b);
const toks=tokens(js);const used=new Map();
for(let i=toks.length-1;i>=0;i--){const t=toks[i];if(!dict.has(t.v))continue;used.set(t.v,(used.get(t.v)||0)+1);
 js=js.slice(0,t.s)+'T('+js.slice(t.s,t.e)+')'+js.slice(t.e);}
for(const k of dict.keys())if(!used.has(k))console.log('UNUSED:',JSON.stringify(k));
console.log('replaced',[...used.values()].reduce((x,y)=>x+y,0),'tokens,',used.size,'keys; " a " x',used.get(' a '));
// inject language system
const head="\n/* Lingua: 'it' (default) o 'en'. Scelta salvata in localStorage (lc_lang); cambiarla ricarica la pagina. */\n"+
"const LANG=(function(){try{return localStorage.getItem('lc_lang')==='en'?'en':'it';}catch(e){return 'it';}})();\n"+
"try{document.documentElement.lang=LANG;}catch(e){}\n"+
"const EN={\n"+[...dict].map(([k,v])=>" '"+k+"':'"+v+"'").join(',\n')+"\n};\n"+
"function T(s){return LANG==='en'&&Object.prototype.hasOwnProperty.call(EN,s)?EN[s]:s;}\n";
const us="'use strict';";const p=js.indexOf(us)+us.length;js=js.slice(0,p)+head+js.slice(p);
// language button in menu + handler
const dk="'<p class=\"dknote\">'";if(!js.includes(dk))throw 'no dknote';
js=js.replace(dk,"'<div class=\"row\" style=\"justify-content:center\"><button class=\"btn sm\" data-act=\"lang\">'+(LANG==='en'?'🌐 Italiano':'🌐 English')+'</button></div>'+"+dk);
const cm="   case 'menu':";if(!js.includes(cm))throw 'no case menu';
js=js.replace(cm,"   case 'lang':try{localStorage.setItem('lc_lang',LANG==='en'?'it':'en');}catch(e){}location.reload();break;\n"+cm);
const bn="function banner(t){",la="function logAdd(t,h){";if(!js.includes(bn)||!js.includes(la))throw 'no banner/logAdd';
js=js.replace(bn,bn+"if(LANG==='en')t=String(t).replace(/^You (\\w+?)s\\b/,'You $1');");
js=js.replace(la,la+"if(LANG==='en')t=String(t).replace(/^You: (\\w+?)s\\b/,'You: $1');");
src=src.slice(0,a)+js+src.slice(b);
fs.writeFileSync(outF,src);
