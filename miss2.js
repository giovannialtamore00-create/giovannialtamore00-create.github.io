const fs=require('fs');const {tokens,select}=require('./tok.js');const src=fs.readFileSync(process.argv[2],'utf8');const a=src.indexOf('<script>')+8,b=src.lastIndexOf('</script>');
const js=src.slice(a,b);const sel=new Set(select(js).map(x=>x.v));
const t=tokens(js).filter(x=>!sel.has(x.v)&&/[a-z]{2,} [a-z]/i.test(x.v.replace(/<[^>]*>/g,'')));
console.log([...new Set(t.map(x=>x.v))].filter(s=>!/^[A-Z][a-z]+ [A-Z]/.test(s)).join('\n'));
