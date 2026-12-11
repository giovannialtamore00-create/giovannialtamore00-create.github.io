const fs=require('fs');const {tokens,select}=require('./tok.js');const src=fs.readFileSync(process.argv[2],'utf8');const a=src.indexOf('<script>')+8,b=src.lastIndexOf('</script>');
const js=src.slice(a,b);const sel=new Set(select(js).map(x=>x.v));
const t=tokens(js).filter(x=>!sel.has(x.v)&&/[A-Za-z]{2}/.test(x.v.replace(/<[^>]*>/g,''))&&!/^[a-z0-9_\-.:#%() ,]+$/.test(x.v));
console.log([...new Set(t.map(x=>x.v))].join('\n'));
