import fs from 'node:fs';
import path from 'node:path';

export const downloadable = new Set(['.zip','.7z','.rar','.exe','.msi','.apk','.dmg','.appimage','.tar','.gz','.iso','.deb']);
const playable = new Set(['.html','.htm']);
const supported = name => downloadable.has(path.extname(name).toLowerCase()) || playable.has(path.extname(name).toLowerCase());
export const slugify = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const titleOf = name => name.replace(/\.[^.]+$/,'').replace(/[-_]+/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
const filesAt = dir => fs.readdirSync(dir,{withFileTypes:true}).filter(x=>x.isFile() && !x.name.startsWith('.')).sort((a,b)=>a.name.localeCompare(b.name));
const readMeta = file => {
  if (!fs.existsSync(file)) return {};
  const data = JSON.parse(fs.readFileSync(file,'utf8'));
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw Error('Se esperaba un objeto JSON: '+file);
  return data;
};
const string = (v, fallback='') => typeof v==='string' && v.trim() ? v.trim() : fallback;
const list = v => Array.isArray(v) ? v.filter(x=>typeof x==='string' && x.trim()).map(x=>x.trim()) : [];
const asset = (...parts) => 'games/'+parts.map(encodeURIComponent).join('/');
const localFile = (dir,name) => {
  if(typeof name!=='string' || name!==path.basename(name) || name.startsWith('.') || !name) return false;
  try {return fs.lstatSync(path.join(dir,name)).isFile();} catch {return false;}
};
const external = v => {try {const u=new URL(v); return ['https:','http:'].includes(u.protocol)?u.href:'';}catch{return '';}};
function createGame(root, folder, primary, meta, name) {
  const dir=folder?path.join(root,folder):root;
  const slug=slugify(string(meta.slug,folder||name.replace(/\.[^.]+$/,'')));
  if(!slug) throw Error('Nombre inválido: '+name);
  if (!localFile(dir,primary)) throw Error('Archivo principal no válido: '+primary);
  const ext=path.extname(primary).toLowerCase();
  if(!supported(primary)) throw Error('Formato no admitido: '+primary);
  const url = file => folder?asset(folder,file):asset(file);
  const coverNames=folder?['cover.webp','cover.png','cover.jpg','cover.jpeg','cover.avif']:[''+name.replace(/\.[^.]+$/,'')+'.webp',''+name.replace(/\.[^.]+$/,'')+'.png',''+name.replace(/\.[^.]+$/,'')+'.jpg'];
  const cover=string(meta.cover)||coverNames.find(x=>localFile(dir,x));
  if(cover && !localFile(dir,cover)) throw Error('Portada inexistente: '+cover);
  const screenshots=list(meta.screenshots);
  for(const s of screenshots) if(!localFile(dir,s)) throw Error('Captura inexistente: '+s);
  const size=fs.statSync(path.join(dir,primary)).size;
  const type=playable.has(ext)?'browser':'download';
  const platform=string(meta.platform,type==='browser'?'Navegador':ext==='.apk'?'Android':ext==='.dmg'?'macOS':ext==='.exe'||ext==='.msi'?'Windows':ext==='.deb'||ext==='.appimage'?'Linux':'Por consultar');
  return {slug,title:string(meta.title,titleOf(folder||name)),description:string(meta.description,'Información de este juego próximamente.'),category:string(meta.category,'Otros'),tags:list(meta.tags),platform,type,featured:meta.featured===true,cover:cover?url(cover):'',screenshots:screenshots.map(url),file:url(primary),filename:primary,size,developer:string(meta.developer,'Sin especificar'),license:string(meta.license,'Sin especificar'),source:external(meta.source),version:string(meta.version),requirements:list(meta.requirements),controls:list(meta.controls),date:string(meta.date),demo:meta.demo===true};
}
export function loadGames(root=path.resolve('public/games')) {
  const games=[]; if(!fs.existsSync(root)) return games;
  const entries=fs.readdirSync(root,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name));
  for (const entry of entries) {
    if(entry.name.startsWith('.')) continue;
    if(entry.isDirectory()) {
      const dir=path.join(root,entry.name);
      const meta=readMeta(path.join(dir,'game.json'));
      const candidates=filesAt(dir).map(x=>x.name).filter(supported);
      const primary=meta.file || candidates.find(x=>x.toLowerCase()==='index.html') || (candidates.length===1?candidates[0]:null);
      if(!primary){if(candidates.length>1) throw Error(entry.name+': indica "file" en game.json para elegir el archivo principal.');continue;}
      games.push(createGame(root,entry.name,primary,meta,entry.name));
    } else if(entry.isFile() && supported(entry.name)) {
      const meta=readMeta(path.join(root,entry.name+'.json'));
      games.push(createGame(root,'',entry.name,meta,entry.name));
    }
  }
  const slugs=new Set();
  for(const g of games){if(slugs.has(g.slug)) throw Error('Identificador duplicado: '+g.slug+'. Cambia el nombre o define slug en game.json.');slugs.add(g.slug);}
  return games.sort((a,b)=>Number(b.featured)-Number(a.featured)||a.title.localeCompare(b.title,'es'));
}
export function prettySize(bytes){return bytes<1024?bytes+' B':bytes<1048576?(bytes/1024).toFixed(1)+' KB':bytes<1073741824?(bytes/1048576).toFixed(1)+' MB':(bytes/1073741824).toFixed(2)+' GB';}
