import fs from 'node:fs';
import path from 'node:path';

export const slugify = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const str=(v,fallback='')=>typeof v==='string'&&v.trim()?v.trim():fallback;
const list=v=>Array.isArray(v)?v.filter(x=>typeof x==='string'&&x.trim()).map(x=>x.trim()):[];
export function secureUrl(value){
  if(typeof value!=='string')throw Error('El enlace debe ser una URL HTTPS.');
  let u;try{u=new URL(value);}catch{throw Error('URL inválida: '+value);}
  if(u.protocol!=='https:'||u.username||u.password)throw Error('Solo se permiten enlaces HTTPS sin credenciales.');
  return u.href;
}
export function providerOf(url){
  const host=new URL(url).hostname.toLowerCase();
  const matches=d=>host===d||host.endsWith('.'+d);
  if(matches('mediafire.com'))return 'MediaFire';
  if(matches('mega.nz')||matches('mega.io'))return 'MEGA';
  if(matches('drive.google.com'))return 'Google Drive';
  if(matches('dropbox.com')||matches('dropboxusercontent.com'))return 'Dropbox';
  if(matches('itch.io'))return 'itch.io';
  if(matches('github.com'))return 'GitHub';
  return host;
}
const isFile=(dir,name)=>{
  if(typeof name!=='string'||name!==path.basename(name)||name.startsWith('.')||!/\.(webp|png|jpe?g|avif|gif)$/i.test(name))return false;
  try{return fs.lstatSync(path.join(dir,name)).isFile();}catch{return false;}
};
export function loadGames(root=path.resolve('src/content/games'),assetsRoot=path.resolve('public/images/games')){
  if(!fs.existsSync(root))return [];
  const games=[],slugs=new Set();
  for(const entry of fs.readdirSync(root,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){
    if(!entry.isFile()||entry.name.startsWith('.')||!entry.name.endsWith('.json'))continue;
    try{
      const data=JSON.parse(fs.readFileSync(path.join(root,entry.name),'utf8'));
      if(!data||typeof data!=='object'||Array.isArray(data))throw Error('Se esperaba un objeto JSON.');
      const name=entry.name.slice(0,-5),slug=slugify(str(data.slug,name));
      if(!slug||slugs.has(slug))throw Error('Identificador vacío o duplicado: '+slug);
      const title=str(data.title,name.replace(/[-_]+/g,' '));
      const raw=[];
      if(data.downloadUrl!==undefined)raw.push({url:data.downloadUrl});
      if(data.downloads!==undefined){if(!Array.isArray(data.downloads))throw Error('downloads debe ser una lista.');raw.push(...data.downloads);}
      if(!raw.length)throw Error('Añade downloadUrl o downloads.');
      const seen=new Set(),downloads=[];
      for(const value of raw){
        const item=typeof value==='string'?{url:value}:value;
        if(!item||typeof item!=='object'||Array.isArray(item))throw Error('Opción de descarga inválida.');
        const url=secureUrl(item.url);if(seen.has(url))continue;seen.add(url);
        downloads.push({url,provider:providerOf(url),host:new URL(url).hostname,label:str(item.label)});
      }
      const dir=path.join(assetsRoot,slug);
      const image=value=>{
        if(typeof value!=='string')throw Error('Imagen inválida.');
        if(/^https:\/\//i.test(value))return secureUrl(value);
        if(!isFile(dir,value))throw Error('Imagen inexistente o no admitida: '+value);
        return 'images/games/'+encodeURIComponent(slug)+'/'+encodeURIComponent(value);
      };
      const auto=['cover.webp','cover.png','cover.jpg','cover.jpeg','cover.avif'].find(x=>isFile(dir,x));
      const cover=data.cover?image(data.cover):auto?image(auto):'';
      const sizeLabel=str(data.size);
      const sizeBytes=typeof data.sizeBytes==='number'&&Number.isFinite(data.sizeBytes)&&data.sizeBytes>0?data.sizeBytes:null;
      const date=str(data.date);
      if(date&&(!/^\d{4}-\d{2}-\d{2}$/.test(date)||Number.isNaN(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date))throw Error('Fecha inválida; usa AAAA-MM-DD.');
      const providers=[...new Set(downloads.map(d=>d.provider))];
      games.push({slug,title,description:str(data.description,'Información de este juego próximamente.'),category:str(data.category,'Otros'),platform:str(data.platform,'Por consultar'),tags:list(data.tags),featured:data.featured===true,cover,screenshots:list(data.screenshots).map(image),downloads,providers,sizeLabel:sizeLabel||(sizeBytes?prettySize(sizeBytes):''),size:sizeBytes,developer:str(data.developer,'Sin especificar'),license:str(data.license,'Sin especificar'),source:data.source?secureUrl(data.source):'',version:str(data.version),requirements:list(data.requirements),installation:list(data.installation),date});
      slugs.add(slug);
    }catch(error){throw Error(entry.name+': '+error.message);}
  }
  return games.sort((a,b)=>Number(b.featured)-Number(a.featured)||a.title.localeCompare(b.title,'es'));
}
export function prettySize(bytes){return bytes<1024?bytes+' B':bytes<1048576?(bytes/1024).toFixed(1)+' KB':bytes<1073741824?(bytes/1048576).toFixed(1)+' MB':(bytes/1073741824).toFixed(2)+' GB';}
export const imageUrl=(base,value)=>value.startsWith('https://')?value:base+value;
