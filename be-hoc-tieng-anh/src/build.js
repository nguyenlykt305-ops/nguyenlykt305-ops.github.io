const fs=require('fs');
const rd=f=>fs.readFileSync(f,'utf8');
const pages=process.argv[2]==='pages';
let h=rd('shell.html');
h=h.replace('/*DATA*/',()=>rd('data.js')).replace('/*IPA*/',()=>rd('ipa.js')).replace('/*APP*/',()=>rd('app.js'));
if(pages){
  h=h.replace('<title>Bé học tiếng Anh</title>','<title>Bé học tiếng Anh</title>\n<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="apple-touch-icon.png">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="Bé học">');
  fs.writeFileSync('../index.html',h);
  console.log('built ../index.html',h.length);
} else { fs.writeFileSync('index.html',h); console.log('built',h.length,'bytes',h.split('\n').length,'lines'); }
