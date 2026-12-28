/* eslint-disable @typescript-eslint/no-require-imports */
// node render.js in.svg out.png skala
const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();await Promise.all(process.argv.slice(2).map(async f=>{const s=fs.readFileSync(f+'.svg','utf8');const [,w,h]=s.match(/width="(\d+)" height="(\d+)"/);const p=await b.newPage({viewport:{width:+w,height:+h}});await p.setContent('<style>body{margin:0}svg{display:block}</style>'+s);await p.screenshot({path:f+'.png',omitBackground:true,timeout:60000})}));await b.close()})()
