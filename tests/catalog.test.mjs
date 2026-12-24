import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {loadGames,slugify,prettySize} from '../src/lib/games.mjs';
function fixture(t){const dir=fs.mkdtempSync(path.join(os.tmpdir(),'red-arcade-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));return dir;}
test('detecta archivos directos y carpetas web',t=>{const dir=fixture(t);fs.writeFileSync(path.join(dir,'Mi juego.zip'),'a');fs.mkdirSync(path.join(dir,'neon'));fs.writeFileSync(path.join(dir,'neon','index.html'),'<html></html>');fs.writeFileSync(path.join(dir,'neon','game.json'),JSON.stringify({title:'Neon',featured:true,category:'Arcade'}));const games=loadGames(dir);assert.equal(games.length,2);assert.equal(games[0].type,'browser');assert.equal(games[1].file,'games/Mi%20juego.zip');assert.equal(games[1].type,'download');});
test('rechaza rutas fuera de la carpeta',t=>{const dir=fixture(t);fs.mkdirSync(path.join(dir,'bad'));fs.writeFileSync(path.join(dir,'bad','game.json'),JSON.stringify({file:'../secret.html'}));assert.throws(()=>loadGames(dir),/no válido/);});
test('rechaza identificadores duplicados',t=>{const dir=fixture(t);fs.writeFileSync(path.join(dir,'a.zip'),'x');fs.writeFileSync(path.join(dir,'a.html'),'x');assert.throws(()=>loadGames(dir),/duplicado/);});
test('requiere seleccionar el archivo principal si hay varios',t=>{const dir=fixture(t);fs.mkdirSync(path.join(dir,'game'));fs.writeFileSync(path.join(dir,'game','a.zip'),'x');fs.writeFileSync(path.join(dir,'game','b.zip'),'x');assert.throws(()=>loadGames(dir),/indica/);});
test('normaliza y formatea',()=>{assert.equal(slugify('¡Árcade 2!'),'arcade-2');assert.equal(prettySize(1024),'1.0 KB');});
