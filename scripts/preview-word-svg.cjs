/* Visual QA sheet of every word that has a 3D SVG (assets/image/SVG/words/preview-words.png).
   Usage: node scripts/preview-word-svg.cjs <folder containing node_modules/sharp> */
const fs=require('node:fs'),path=require('node:path');
const sharp=require(require.resolve('sharp',{paths:[process.argv[2]]}));
const root=path.resolve(__dirname,'..'),svgRoot=path.join(root,'assets/image/SVG');
const manifest=JSON.parse(fs.readFileSync(path.join(svgRoot,'words/manifest.json'),'utf8'));
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
(async()=>{
 const entries=Object.entries(manifest.words),cols=10,w=150,h=170,tiles=[];
 for(const [i,[word,item]] of entries.entries()){
  const x=(i%cols)*w,y=Math.floor(i/cols)*h;
  tiles.push({input:await sharp(path.join(svgRoot,item.file)).resize(130,130,{fit:'contain',background:{r:0,g:0,b:0,alpha:0}}).png().toBuffer(),left:x+10,top:y+5});
  const color=item.match==='exato'?'#1d6b34':'#9a5b00';
  tiles.push({input:await sharp(Buffer.from(`<svg width="${w}" height="30"><text x="${w/2}" y="20" text-anchor="middle" font-family="Arial" font-weight="bold" font-size="13" fill="${color}">${esc(word)}</text></svg>`)).png().toBuffer(),left:x,top:y+138});
 }
 // Studio thumbnails (Preview.png) for the original Hello Yotta models, from their reviewed SVG.
 const hy=path.join(root,'tools/3DSVG/Repository/HelloYotta/palavras');let thumbs=0;
 for(const slug of fs.existsSync(hy)?fs.readdirSync(hy):[]){
  const svg=path.join(svgRoot,'words',slug+'.svg');
  if(!fs.existsSync(svg)||!fs.existsSync(path.join(hy,slug,'model.json')))continue;
  await sharp(svg,{density:150}).resize(512,512,{fit:'contain',background:{r:0,g:0,b:0,alpha:0}}).png().toFile(path.join(hy,slug,'Preview.png'));thumbs++;
 }
 console.log('THUMBNAILS',thumbs);
 const file=path.join(svgRoot,'words/preview-words.png');
 await sharp({create:{width:cols*w,height:Math.ceil(entries.length/cols)*h,channels:4,background:'#f4f7fb'}}).composite(tiles).png().toFile(file);
 console.log('PREVIEW',entries.length,'palavras (verde = exato, laranja = aproximado). Somente para revisão.');
})();
