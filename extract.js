const fs=require('fs');const src=fs.readFileSync(process.argv[2],'utf8');
const start=src.indexOf('<script>');const js=src.slice(start);
const re=/'((?:[^'\\n]|\.)*)'/g;let m;const seen=new Map();
while((m=re.exec(js))){const s=m[1];
 // strip html tags to test text
 const t=s.replace(/<[^>]*>/g,' ').replace(/data-[a-z]+="[^"]*"/g,'');
 if(!/[A-Za-zàèéìòù]{2,}/.test(t))continue;
 if(/^[a-z0-9_\-]+$/i.test(s))continue; // ids/keys
 if(!/[ àèéìòù]/.test(t.trim())&&t.trim().length<4)continue;
 if(!seen.has(s))seen.set(s,0);seen.set(s,seen.get(s)+1);}
let out=[...seen.keys()].filter(s=>{const t=s.replace(/<[^>]*>/g,'').trim();return /[a-zàèéìòù]{2,}/i.test(t)&&/\s|[àèéìòù]/.test(t)});
console.log(out.length);fs.writeFileSync('strings.txt',out.join('\n'));
