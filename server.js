"use strict";
const express=require("express");
const helmet=require("helmet");
const compression=require("compression");
const path=require("path");
const app=express();
const port=process.env.PORT||10000;
app.disable("x-powered-by");
app.set("trust proxy",1);
app.use(helmet({
 contentSecurityPolicy:{directives:{
  defaultSrc:["'self'"],baseUri:["'self'"],fontSrc:["'self'"],imgSrc:["'self'","data:"],
  scriptSrc:["'self'"],styleSrc:["'self'"],connectSrc:["'self'"],formAction:["'self'","https://wa.me"],
  frameAncestors:["'none'"],objectSrc:["'none'"],upgradeInsecureRequests:[]
 }},
 crossOriginEmbedderPolicy:false,
 strictTransportSecurity:{maxAge:31536000,includeSubDomains:true,preload:true},
 referrerPolicy:{policy:"strict-origin-when-cross-origin"}
}));
app.use((req,res,next)=>{res.setHeader("Permissions-Policy","camera=(), microphone=(), geolocation=()");next();});
app.use(compression());
app.use(express.static(path.join(__dirname,"public"),{maxAge:"1h",etag:true}));
const routeSlugs={
 fr:["","lieu","evenements","decorations","galerie","reservation","contact","mentions-legales","confidentialite"],
 en:["","venue","events","decorations","gallery","reservation","contact","legal-notice","privacy"],
 de:["","ort","veranstaltungen","dekorationen","galerie","anfrage","kontakt","impressum","datenschutz"],
 es:["","espacio","eventos","decoraciones","galeria","reserva","contacto","aviso-legal","privacidad"]
};
app.get("*",(req,res)=>{
 const parts=req.path.split("/").filter(Boolean);
 if(!parts.length)return res.redirect(302,"/fr/");
 const lang=parts[0],slug=parts[1]||"";
 if(!routeSlugs[lang]||parts.length>2||!routeSlugs[lang].includes(slug))return res.status(404).sendFile(path.join(__dirname,"public","index.html"));
 return res.sendFile(path.join(__dirname,"public","index.html"));
});
app.listen(port,"0.0.0.0",()=>console.log("ELIM static WhatsApp website listening on port "+port));
