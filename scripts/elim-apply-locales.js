#!/usr/bin/env node
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const ROOT=path.resolve(__dirname,'..');
const expected={
 fr:{'nav.venue':'Catalogue','venue.title':'Catalogue des espaces','contact.phones.value1':'+229 01 92 08 65 48','contact.phones.value2':'+229 01 67 67 46 81'},
 en:{'nav.venue':'Catalogue','venue.title':'Venue catalogue','contact.phones.value1':'+229 01 92 08 65 48','contact.phones.value2':'+229 01 67 67 46 81'},
 de:{'nav.venue':'Katalog','venue.title':'Raumkatalog','contact.phones.value1':'+229 01 92 08 65 48','contact.phones.value2':'+229 01 67 67 46 81'},
 es:{'nav.venue':'Catálogo','venue.title':'Catálogo de espacios','contact.phones.value1':'+229 01 92 08 65 48','contact.phones.value2':'+229 01 67 67 46 81'}
};
function get(o,p){return p.split('.').reduce((v,k)=>v==null?undefined:v[/^\d+$/.test(k)?Number(k):k],o)}
let errors=0;
for(const [lang,keys] of Object.entries(expected)){
 const file=path.join(ROOT,'locales',lang+'.json');
 try{
  const data=JSON.parse(fs.readFileSync(file,'utf8'));
  for(const [key,value] of Object.entries(keys)){
   if(get(data,key)!==value){console.error(file+': valeur incorrecte pour '+key);errors++;}
  }
  console.log((errors?'CHECK':'OK')+' '+path.relative(ROOT,file)+' : JSON et libellés principaux vérifiés');
 }catch(e){console.error(file+': '+e.message);errors++;}
}
if(errors)process.exit(1);
console.log('Les traductions catalogue et les deux numéros de contact sont cohérents.');
