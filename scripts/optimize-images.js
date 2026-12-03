"use strict";
const fs=require("node:fs/promises");
const path=require("node:path");
const sharp=require("sharp");
const root=path.resolve(__dirname,"..");
const originals=path.join(root,"assets","originals");
const output=path.join(root,"public","images");
const publicOriginals=path.join(root,"public","assets","originals");
const sources=[
{id:"facade-01",file:"preview (1).webp"},
{id:"blue-room",file:"preview (2).webp"},
{id:"pink-blue-room",file:"preview (3).webp"},
{id:"silver-gold-table",file:"preview (4).webp"},
{id:"white-gold-room",file:"preview (5).webp"},
{id:"facade-02",file:"preview (6).webp"},
{id:"elim-logo",file:"preview (7).webp",kind:"logo"},
{id:"facade-03",file:"preview (8).webp"}
];
const widths=[480,800,1280,1920];
const enc=v=>encodeURIComponent(v);

async function dominantColor(buffer,mode){
 const {data,info}=await sharp(buffer).removeAlpha().raw().toBuffer({resolveWithObject:true});
 const counts=new Map();
 for(let i=0;i<data.length;i+=info.channels){
  const r=data[i],g=data[i+1],b=data[i+2];
  const match=mode==="red"?(r>110&&r>g*1.35&&r>b*1.25):(g>70&&g>r*1.25&&g>b*1.05);
  if(!match)continue;
  const key=[r,g,b].join(",");
  counts.set(key,(counts.get(key)||0)+1);
 }
 const best=[...counts.entries()].sort((a,b)=>b[1]-a[1])[0];
 if(!best)throw new Error("Logo palette extraction failed: "+mode);
 return "#"+best[0].split(",").map(x=>Number(x).toString(16).padStart(2,"0")).join("");
}
async function main(){
 await fs.mkdir(output,{recursive:true});
 await fs.mkdir(publicOriginals,{recursive:true});
 const manifest={};
 let logoPath,heroPath,logoMeta;
 for(const item of sources){
  const sourcePath=path.join(originals,item.file);
  const meta=await sharp(sourcePath).metadata();
  await fs.copyFile(sourcePath,path.join(publicOriginals,item.file));
  if(!meta.width||!meta.height)throw new Error("Invalid image: "+item.file);
  if(item.kind==="logo"){logoPath=sourcePath;logoMeta=meta;}
  if(item.id==="facade-02")heroPath=sourcePath;
  const avif=[],webp=[];
  for(const width of widths){
   if(width>meta.width)continue;
   const avifName=item.id+"-"+width+".avif",webpName=item.id+"-"+width+".webp";
   await sharp(sourcePath).rotate().resize({width,withoutEnlargement:true}).avif({quality:55,effort:4}).toFile(path.join(output,avifName));
   await sharp(sourcePath).rotate().resize({width,withoutEnlargement:true}).webp({quality:78,effort:4}).toFile(path.join(output,webpName));
   avif.push("/images/"+avifName+" "+width+"w");
   webp.push("/images/"+webpName+" "+width+"w");
  }
  manifest[item.id]={src:"/assets/originals/"+enc(item.file),width:meta.width,height:meta.height,srcsetAvif:avif.join(", "),srcsetWebp:webp.join(", "),sizes:item.id==="facade-02"?"(max-width: 760px) 100vw, 50vw":"(max-width: 760px) 100vw, 50vw"};
 }
 if(!logoPath||!heroPath)throw new Error("Logo or hero source missing");
 const logoBuffer=await sharp(logoPath).extract({left:0,top:0,width:logoMeta.width,height:Math.round(logoMeta.height*.66)}).png().toBuffer();
 await sharp(logoBuffer).resize(96,96,{fit:"contain",background:"#ffffff"}).png().toFile(path.join(output,"favicon-96.png"));
 const card=await sharp({create:{width:310,height:240,channels:4,background:{r:255,g:255,b:255,alpha:.96}}}).composite([{input:await sharp(logoBuffer).resize(280,210,{fit:"contain"}).png().toBuffer(),left:15,top:15}]).png().toBuffer();
 await sharp(heroPath).rotate().resize(1200,630,{fit:"cover"}).composite([{input:card,left:860,top:365}]).webp({quality:86}).toFile(path.join(output,"og-elim.webp"));
 const red=await dominantColor(logoPath,"red"),green=await dominantColor(logoPath,"green");
 await fs.writeFile(path.join(root,"public","brand-colors.css"),":root{--accent:"+red+";--accent-strong:"+green+";}\n");
 await fs.writeFile(path.join(root,"public","image-manifest.js"),"window.ELIM_IMAGES="+JSON.stringify(manifest)+";\n");
 console.log("Optimized "+sources.length+" original assets; logo colors "+red+" / "+green);
}
main().catch(error=>{console.error(error.message);process.exit(1);});
