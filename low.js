const fs=require('fs');const {tokens}=require('./tok.js');const src=fs.readFileSync(process.argv[2],'utf8');const a=src.indexOf('<script>')+8,b=src.lastIndexOf('</script>');
console.log([...new Set(tokens(src.slice(a,b)).filter(x=>/^[a-z]{2,}$/.test(x.v)).map(x=>x.v))].join(' '));
