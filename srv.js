const http=require('http'),fs=require('fs');
http.createServer((q,r)=>{r.setHeader('Content-Type','text/html; charset=utf-8');r.end(fs.readFileSync(__dirname+'/serve/index.html'));}).listen(8731);
