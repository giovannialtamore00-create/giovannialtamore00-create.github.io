const fs=require('fs');const f=process.argv[2];let s=fs.readFileSync(f,'utf8');
const a=s.indexOf('const EN={'),b=s.indexOf('\n};',a);
let n=0;
const body=s.slice(a,b).split('\n').map(l=>{const m=l.match(/^ '(.*)':'(.*)'(,?)$/);if(!m)return l;let [ ,k,v,c]=m;
 if(/ $/.test(k)&&!/ $/.test(v)){v+=' ';n++;}
 if(/^ /.test(k)&&!/^ /.test(v)){v=' '+v;n++;}
 return " '"+k+"':'"+v+"'"+c;}).join('\n');
s=s.slice(0,a)+body+s.slice(b);fs.writeFileSync(f,s);console.log('fixed',n);
