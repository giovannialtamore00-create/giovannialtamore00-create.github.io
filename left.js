const fs=require('fs');const {select}=require('./tok.js');const s=fs.readFileSync('plat-en.html','utf8');const a=s.indexOf('<script>')+8,b=s.lastIndexOf('</script>');
const js=s.slice(a,b);const e0=js.indexOf('const EN={'),e1=js.indexOf('function T(s)');
const r=select(js).filter(t=>!(t.s>e0&&t.s<e1)&&js.slice(t.s-2,t.s)!=='T(');console.log(r.map(t=>t.v).join('\n'));
