'use strict';
// npm run realm-art [-- Greenspell ...] converts preserved plates to compact
// production images. Atomic replacement avoids half-written art on interruption.
const fs = require('fs'), path = require('path'), {execFileSync} = require('child_process');
const root = path.resolve(__dirname,'..');
for (const {id,file,wide} of require('../js/realms')) {
  if (process.argv.length>2 && !process.argv.slice(2).includes(id)) continue;
  for (const landscape of [false,true]) {
    const target = path.join(root,landscape ? wide : file);
    fs.mkdirSync(path.dirname(target),{recursive:true});
    execFileSync(process.env.CWEBP || 'cwebp', ['-quiet','-q','88','-m','6','-resize',landscape?'1536':'768','0',path.join(root,'art/mockups/cinematic',id+(landscape?'-wide.png':'-sky.png')),'-o',target+'.tmp']);
    fs.renameSync(target+'.tmp',target);
    console.log(path.basename(target), fs.statSync(target).size);
  }
}
