/* Contact sheets (+Z +X -Z -X) to pick each word mesh's real front before export.
   Usage: node scripts/review-word-svg-fronts.cjs <folder containing node_modules/sharp> */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const sharp=require(require.resolve('sharp',{paths:[process.argv[2]]}));
const root=path.resolve(__dirname,'..'),tool=path.join(root,'tools/3DSVG'),cache=path.join(tool,'.cache/word-svg');
const {make}=require(path.join(tool,'blockie-svg.js'));
const code=fs.readFileSync(path.join(root,'scripts/export-game-svg.cjs'),'utf8');
const options=vm.runInNewContext('('+code.slice(code.indexOf('function options('),code.indexOf('const xmlEscape'))+')');
const jobs=JSON.parse(fs.readFileSync(path.join(cache,'jobs.json'),'utf8'));
const out=path.join(cache,'front-review');fs.mkdirSync(out,{recursive:true});
const cameras=(process.argv[3]||'').split(';').filter(Boolean).map(s=>s.split(',').map(Number));
const views=cameras.length?cameras:[[0,2,8],[8,2,0],[0,2,-8],[-8,2,0]];
const only=process.argv[4]?new Set(process.argv[4].split(',')):null;
(async()=>{
 const entries=Object.entries(jobs).filter(([k])=>!only||only.has(k));
 for(let page=0;page<Math.ceil(entries.length/10);page++){
  const composites=[];let row=0;
  for(const [key] of entries.slice(page*10,(page+1)*10)){
   const model=JSON.parse(fs.readFileSync(path.join(cache,key+'.json'),'utf8'));
   const label=Buffer.from(`<svg width="180" height="140"><text x="4" y="65" font-family="Arial" font-size="14">${key}</text></svg>`);
   composites.push({input:await sharp(label).png().toBuffer(),left:0,top:row*145});
   for(const [i,camera] of views.entries()){
    let svg;try{svg=make(model,options(model,camera));}catch(e){svg='<svg xmlns="http://www.w3.org/2000/svg" width="180" height="140"><text x="10" y="70" font-size="12">sem faces</text></svg>';}
    composites.push({input:await sharp(Buffer.from(svg)).resize(180,140,{fit:'contain'}).png().toBuffer(),left:180+i*185,top:row*145});
   }row++;
  }
  const file=path.join(out,'page-'+page+'.png');
  await sharp({create:{width:180+views.length*185,height:row*145,channels:4,background:'#f0f3f7'}}).composite(composites).png().toFile(file);
  console.log('FRONT_REVIEW',file);
 }
})();
