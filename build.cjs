// Optional single-file export. No npm packages required.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname,name),'utf8');
const html = read('index.html').replace(/<script src="([\w.-]+\.js)"><\/script>/g,
  (_, name) => '<script>\n'+read(name).replace(/<\/script/gi,'<\\/script')+'\n</script>');
const notices = read('LICENSE')+'\n\n'+read('THIRD_PARTY.md');
fs.writeFileSync(path.join(__dirname,'taihu.html'),html.replace('</head>',()=> '<!--\n'+notices.replace(/--/g,'—')+'\n-->\n</head>'));
console.log('taihu.html');
