import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {loadGames,providerOf,secureUrl,slugify} from '../src/lib/games.mjs';
function fixture(t){const dir=fs.mkdtempSync(path.join(os.tmpdir(),'red-arcade-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));return dir;}
function write(dir,name,meta){fs.writeFileSync(path.join(dir,name+'.json'),JSON.stringify(meta));}
test('una ficha externa sin archivos de juego',t=>{const dir=fixture(t);write(dir,'mi-juego',{title:'Mi juego',downloadUrl:'https://www.mediafire.com/file/example',size:'2 GB'});const [g]=loadGames(dir,dir);assert.equal(g.slug,'mi-juego');assert.deepEqual(g.providers,['MediaFire']);assert.equal(g.sizeLabel,'2 GB');});
test('varios espejos, deduplicación y detección real del dominio',t=>{const dir=fixture(t);write(dir,'juego',{downloads:['https://mega.nz/file/example','https://mega.nz/file/example',{url:'https://mediafire.com.evil.example/file',label:'Alternativa'}]});const [g]=loadGames(dir,dir);assert.equal(g.downloads.length,2);assert.deepEqual(g.providers,['MEGA','mediafire.com.evil.example']);});
test('rechaza protocolos inseguros y credenciales',()=>{for(const u of ['javascript:alert(1)','http://example.com','https://user:pass@example.com','mal'])assert.throws(()=>secureUrl(u));assert.equal(providerOf('https://drive.google.com/file/d/example'),'Google Drive');});
test('rechaza fichas sin enlaces y slugs duplicados',t=>{const dir=fixture(t);write(dir,'a',{});assert.throws(()=>loadGames(dir,dir),/Añade/);write(dir,'a',{downloadUrl:'https://example.com/a'});write(dir,'b',{slug:'a',downloadUrl:'https://example.com/b'});assert.throws(()=>loadGames(dir,dir),/duplicado/);});
test('portada automática y rechazo de traversal',t=>{const dir=fixture(t);fs.mkdirSync(path.join(dir,'juego'));fs.writeFileSync(path.join(dir,'juego','cover.webp'),'x');write(dir,'juego',{downloadUrl:'https://example.com/a'});assert.equal(loadGames(dir,dir)[0].cover,'images/games/juego/cover.webp');write(dir,'juego',{downloadUrl:'https://example.com/a',cover:'../cover.webp'});assert.throws(()=>loadGames(dir,dir),/Imagen inexistente/);});
test('normaliza nombres',()=>assert.equal(slugify('¡Árcade 2!'),'arcade-2'));
