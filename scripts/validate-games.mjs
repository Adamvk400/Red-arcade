import {loadGames} from '../src/lib/games.mjs';
try {const games=loadGames();for(const g of games){console.log('OK '+g.slug+' ('+g.type+')');if(g.license==='Sin especificar') console.warn('AVISO: '+g.title+' no tiene licencia indicada. Confirma los derechos antes de publicar.');}console.log(games.length+' juegos válidos.');}catch(error){console.error(error.message);process.exitCode=1;}
