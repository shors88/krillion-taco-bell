import {mkdir,copyFile} from 'node:fs/promises';
await mkdir('dist',{recursive:true});
for(const file of ['index.html','style.css','app.js','engine.js','data.js','favicon.svg']) await copyFile(file,`dist/${file}`);
