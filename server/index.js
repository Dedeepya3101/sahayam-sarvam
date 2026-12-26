import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const shelters = JSON.parse(readFileSync(new URL('./shelters.json', import.meta.url), 'utf8'));

dotenv.config({ path: fileURLToPath(new URL('./.env', import.meta.url)) });
const app = express();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024 } });
app.use(cors());
app.use(express.json({ limit: '2mb' }));
const key = process.env.SARVAM_API_KEY?.trim();
const languages = { 'te-IN':'Telugu','hi-IN':'Hindi','ta-IN':'Tamil','kn-IN':'Kannada','ml-IN':'Malayalam','bn-IN':'Bengali','mr-IN':'Marathi','gu-IN':'Gujarati','pa-IN':'Punjabi','or-IN':'Odia' };
let reports = [
  { id:'demo-1', name:'Community volunteer', created_at:new Date(Date.now()-1000*60*18).toISOString(), location:{lat:16.5062,lng:80.6480,label:'Benz Circle, Vijayawada'}, analysis:{need_type:'Food',urgency:'high',people_count:12,landmark:'Benz Circle',summary:'12 people need a hot meal this evening near Benz Circle.',recommended_action:'Contact Akshaya Patra Community Kitchen for an urgent meal drop.'}, shelter:shelters[2], mock:true },
  { id:'demo-2', name:'', created_at:new Date(Date.now()-1000*60*51).toISOString(), location:{lat:16.5193,lng:80.6301,label:'Governorpet, Vijayawada'}, analysis:{need_type:'Shelter',urgency:'medium',people_count:2,landmark:'Governorpet',summary:'Two people need a safe place to stay tonight.',recommended_action:'Connect with Vijayawada Shelter for Hope.'}, shelter:shelters[0], mock:true }
];
const distance = (a,b) => { const R=6371, rad=n=>n*Math.PI/180, dLat=rad(b.lat-a.lat), dLng=rad(b.lng-a.lng); const h=Math.sin(dLat/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dLng/2)**2; return 2*R*Math.asin(Math.sqrt(h)); };
async function sarvam(path, options) {
  const response = await fetch(`https://api.sarvam.ai${path}`, { ...options, headers:{ 'api-subscription-key':key, ...(options.headers||{}) } });
  if (!response.ok) throw new Error(`Sarvam API returned ${response.status}: ${await response.text()}`);
  return response;
}
app.get('/api/health', (_req,res)=>res.json({status:'ok', sarvam_configured:!!key, mode:key?'live':'demo'}));
app.get('/api/shelters',(req,res)=>{
  const lat=Number(req.query.lat), lng=Number(req.query.lng);
  const sorted=shelters.map(s=>({...s,distance_km:Number.isFinite(lat)&&Number.isFinite(lng)?Number(distance({lat,lng},s).toFixed(1)):null})).sort((a,b)=>(a.distance_km??Infinity)-(b.distance_km??Infinity));
  res.json({shelters:sorted});
});
app.post('/api/stt',upload.single('audio'),async(req,res)=>{
  if(!req.file) return res.status(400).json({error:'Attach an audio file in the audio field.'});
  if(!key) return res.json({transcript:'A family of four needs a safe place to stay tonight near Benz Circle, Vijayawada.',language_code:'en-IN',mock:true});
  try { const form=new FormData(); form.append('file',new Blob([req.file.buffer],{type:req.file.mimetype}),req.file.originalname||'recording.webm'); form.append('model','saaras:v4'); form.append('mode','translate'); const r=await sarvam('/speech-to-text',{method:'POST',body:form}); const d=await r.json(); res.json({transcript:d.transcript||'',language_code:d.language_code||d.language_code_detected||'unknown',mock:false}); }
  catch(e){res.status(502).json({error:e.message});}
});
app.post('/api/analyze',async(req,res)=>{
  const {text='',location=null,name=''}=req.body||{}; if(!text.trim()) return res.status(400).json({error:'Please describe the need.'});
  if(!key){const lower=text.toLowerCase(); const food=/food|meal|hungry|eat|రొట్టె|ఆహారం/.test(lower); const urgent=/urgent|emergency|tonight|immediately|danger|exposed/.test(lower); const count=Number(text.match(/\b(\d+)\b/)?.[1]||1); const analysis={need_type:food?'Food':'Shelter',urgency:urgent?'high':count>5?'medium':'medium',people_count:count,landmark:location?.label||'Vijayawada',summary:`${count} ${count===1?'person':'people'} need ${food?'food support':'safe shelter'}${location?.label?` near ${location.label}`:' in Vijayawada'}.`,recommended_action:food?'Contact the nearest verified food rescue partner to arrange a meal drop.':'Connect with the nearest verified shelter and confirm an available bed.'}; return res.json({analysis,mock:true});}
  try { const r=await sarvam('/v2/chat/completions',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:'sarvam-105b',reasoning_effort:null,messages:[{role:'system',content:'Extract a citizen support request. Return only strict JSON with exactly these keys: need_type (Food, Shelter, Medical, Other), urgency (low, medium, high, critical), people_count (integer), landmark (string), summary (short string), recommended_action (short string). Do not invent a precise location.'},{role:'user',content:JSON.stringify({text,location,name})}]})}); const d=await r.json(); const content=d.choices?.[0]?.message?.content||''; const analysis=JSON.parse(content.replace(/^```(?:json)?\s*|\s*```$/g,'')); res.json({analysis,mock:false}); }
  catch(e){res.status(502).json({error:`Could not analyze request: ${e.message}`});}
});
app.post('/api/translate',async(req,res)=>{const{text='',target_language_code:lang}=req.body||{};if(!languages[lang])return res.status(400).json({error:'Unsupported target language.'});if(!key)return res.json({translated_text:`[${languages[lang]} demo] ${text}`,mock:true});try{const r=await sarvam('/translate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({input:text,source_language_code:'auto',target_language_code:lang,model:'sarvam-translate:v1'})});const d=await r.json();res.json({translated_text:d.translated_text||'',mock:false});}catch(e){res.status(502).json({error:e.message});}});
app.post('/api/tts',async(req,res)=>{const{text='',target_language_code:lang}=req.body||{};if(!languages[lang])return res.status(400).json({error:'Unsupported target language.'});if(!key)return res.json({audio_base64:'',mock:true,message:'Speech synthesis is unavailable in demo mode.'});try{const r=await sarvam('/text-to-speech',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({inputs:[text],target_language_code:lang,model:'bulbul:v4-flash'})});const d=await r.json();res.json({audio_base64:d.audios?.[0]||'',mock:false});}catch(e){res.status(502).json({error:e.message});}});
app.get('/api/reports',(_req,res)=>res.json({reports}));
app.post('/api/reports',(req,res)=>{const {name='',location=null,analysis,shelter=null,mock=!key}=req.body||{};if(!analysis?.summary)return res.status(400).json({error:'A completed analysis is required.'});const report={id:globalThis.crypto.randomUUID(),name,location,analysis,shelter,created_at:new Date().toISOString(),mock};reports=[report,...reports];res.status(201).json({report});});
const port=Number(process.env.PORT)||5000; app.listen(port,()=>console.log(`Sahayam API listening on http://localhost:${port} (${key?'Sarvam live':'demo mode'})`));
