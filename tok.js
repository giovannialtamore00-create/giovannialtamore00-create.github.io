const fs=require('fs');
const BS=String.fromCharCode(92);
function tokens(js){const out=[];let i=0,n=js.length,last='';
 while(i<n){const c=js[i];
  if(c==='/'&&js[i+1]==='/'){while(i<n&&js[i]!=='\n')i++;continue;}
  if(c==='/'&&js[i+1]==='*'){i=js.indexOf('*/',i+2)+2;continue;}
  if(c==="'"||c==='"'){let j=i+1;while(js[j]!==c){if(js[j]===BS)j++;j++;}out.push({s:i,e:j+1,q:c,v:js.slice(i+1,j)});i=j+1;last='x';continue;}
  if(c==='`'){throw 'template at '+i;}
  if(c==='/'&&(/[(,=:\[!&|?{};+\-*%<>~^]$/.test(last)||last===''||last==='return')){let j=i+1,cls=false;while(true){if(js[j]===BS){j+=2;continue;}if(js[j]==='[')cls=true;else if(js[j]===']')cls=false;else if(js[j]==='/'&&!cls)break;j++;}i=j+1;while(/[a-z]/.test(js[i]))i++;last='x';continue;}
  if(/\s/.test(c)){i++;continue;}
  if(/[A-Za-z0-9_$]/.test(c)){let j=i;while(/[A-Za-z0-9_$.]/.test(js[j]))j++;last=js.slice(i,j);i=j;continue;}
  last=c;i++;}
 return out;}
const IT=/\b(il|la|le|lo|gli|una?|di|da|del|della|dal|non|per|con|che|tuo|tua|tue|tuoi|carta|carte|turno|campo|punti|scegli|partita|torna|mano|avversari[oa]|più|cimitero|nessun[oa]?|gioca|annulla|esci|vinto|perso|pareggio|codice|entra|indietro|regole|facile|difficile|attesa|mazzo|salva|rimuovi|chiudi|sì|bersaglio|posizione|trappola|congel\w*|pesca|scarta|rigioca|abbandona|ora|vince|vinci|hai|ha|sei|tocca|spazio|riga|colonna|esplode|ottiene|subisce|perde)\b|[àèéìòù]/i;
function select(js){return tokens(js).filter(x=>{const txt=x.v.replace(/<[^>]*>/g,' ');return IT.test(txt)&&!/^[a-z_]+$/.test(x.v)});}
module.exports={tokens,select};
if(require.main===module){const src=fs.readFileSync(process.argv[2],'utf8');const a=src.indexOf('<script>')+8,b=src.lastIndexOf('</script>');
 const sel=select(src.slice(a,b));const u=[...new Set(sel.map(x=>x.v))];
 fs.writeFileSync('strings.txt',u.join('\n'));
 console.log(sel.length,u.length);}
