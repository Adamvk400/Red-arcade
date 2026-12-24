import fs from 'node:fs';
import path from 'node:path';
import {slugify,loadGames,downloadable} from '../src/lib/games.mjs';
const args=process.argv.slice(2);
if(!args.length||args.includes('--help')){console.log('Uso: npm run add-game -- "ruta/al/juego" ["Título"]\nAdmite archivos HTML, ZIP, EXE, etc. y carpetas con index.html.\nSolo distribuye juegos para los que tengas autorización.');process.exit(0);}
let created;
try{
  const input=path.resolve(args[0]),stat=fs.lstatSync(input);
  if(!stat.isDirectory()&&!stat.isFile())throw Error('Selecciona un archivo o carpeta normal.');
  const raw=path.basename(input),ext=path.extname(raw).toLowerCase();
  if(stat.isFile()&&!downloadable.has(ext)&&!['.html','.htm'].includes(ext))throw Error('Formato no admitido.');
  const title=args[1]||raw.replace(/\.[^.]+$/,'').replace(/[-_]+/g,' ');
  const slug=slugify(title);if(!slug)throw Error('Elige un título válido.');
  const root=path.resolve('public/games'),dest=path.join(root,slug);
  if(input===root||dest===input||dest.startsWith(input+path.sep))throw Error('No copies una carpeta sobre sí misma.');
  fs.mkdirSync(root,{recursive:true});
  if(fs.existsSync(dest))throw Error('Ya existe '+slug+'. No se sobrescribió nada.');
  fs.mkdirSync(dest);created=dest;
  const copy=(from,to)=>{for(const item of fs.readdirSync(from,{withFileTypes:true})){if(item.name.startsWith('.')||item.name==='node_modules')continue;const a=path.join(from,item.name),b=path.join(to,item.name);if(item.isDirectory()){fs.mkdirSync(b);copy(a,b);}else if(item.isFile())fs.copyFileSync(a,b);else throw Error('No se admiten enlaces simbólicos ni archivos especiales.');}};
  if(stat.isDirectory()) copy(input,dest);else fs.copyFileSync(input,path.join(dest,raw));
  const metaPath=path.join(dest,'game.json');
  if(!fs.existsSync(metaPath))fs.writeFileSync(metaPath,JSON.stringify({title,category:'Otros',description:'',license:'Sin especificar',...(stat.isFile()?{file:raw}:{})},null,2)+'\n');
  const games=loadGames(root);
  if(!games.some(g=>g.slug===slug||g.file.startsWith('games/'+encodeURIComponent(slug)+'/')))throw Error('La carpeta no contiene un archivo principal admitido.');
  console.log('Importado en '+dest+'\nEdita game.json si quieres personalizar la ficha; añade cover.webp para la portada.\nEjecuta npm run dev o npm run build.');
}catch(e){if(created)fs.rmSync(created,{recursive:true,force:true});console.error(e.message);process.exitCode=1;}
