import fs from 'node:fs';
import path from 'node:path';
import {slugify,secureUrl,loadGames,providerOf} from '../src/lib/games.mjs';
const [title,...urls]=process.argv.slice(2);
if(!title||title==='--help'||!urls.length){console.log('Uso: npm run add-game -- "Nombre del juego" "https://www.mediafire.com/..." ["https://mega.nz/..."]');process.exit(title==='--help'?0:1);}
let file;
try{
  const slug=slugify(title);if(!slug)throw Error('Nombre inválido.');
  const downloads=urls.map(url=>({url:secureUrl(url)}));
  const root=path.resolve('src/content/games'),dest=path.join(root,slug+'.json');
  fs.mkdirSync(root,{recursive:true});
  if(fs.existsSync(dest))throw Error('La ficha ya existe: '+dest+' (no se sobrescribió).');
  const data={title,description:'',category:'Otros',platform:'Por consultar',license:'Sin especificar',date:new Date().toISOString().slice(0,10),downloads};
  fs.writeFileSync(dest,JSON.stringify(data,null,2)+'\n',{flag:'wx'});file=dest;
  loadGames();
  console.log('Ficha creada: '+dest+'\nServidores: '+downloads.map(d=>providerOf(d.url)).join(', ')+'\nAñade opcionalmente public/images/games/'+slug+'/cover.webp. Reinicia dev o vuelve a compilar.');
}catch(error){if(file)fs.rmSync(file,{force:true});console.error(error.message);process.exitCode=1;}
