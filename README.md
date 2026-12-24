# RED ARCADE 2.1 — Biblioteca de descargas

Catálogo de videojuegos gratuitos con enlaces de descarga externos (MediaFire, MEGA, Google Drive, itch.io y otros servicios). No se alojan los archivos de los juegos en este repositorio. Sin backend ni base de datos.

## Ejecutar
Node.js 22 o superior.
```powershell
npm install
npm run dev
```
Abre http://localhost:4321/ manualmente. Para validar: `npm test` y `npm run build`.

## Añadir un juego con un comando
```powershell
npm run add-game -- "Nombre del juego" "https://www.mediafire.com/REEMPLAZAR"
```
Sustituye la URL por el enlace real de un juego cuya distribución esté autorizada. Puedes pasar enlaces adicionales separados por espacios (cada uno entre comillas). Se genera una ficha JSON en src/content/games/, sin descargar el juego ni sobrescribir una ficha existente.

## Añadir un juego con un solo archivo
Crea src/content/games/mi-juego.json:
```json
{
  "title": "Mi juego",
  "downloadUrl": "https://example.com/reemplazar-enlace"
}
```
Reemplaza la URL de ejemplo. Para múltiples servidores, utiliza:
```json
{
  "title": "Mi juego",
  "description": "Descripción breve",
  "category": "Aventura",
  "platform": "Windows",
  "size": "2 GB",
  "downloads": [
    {"url": "https://example.com/reemplazar-enlace-1", "label": "Versión principal"},
    {"url": "https://example.org/reemplazar-enlace-2", "label": "Alternativa"}
  ]
}
```
La web reconoce el proveedor por el dominio real. Los enlaces deben usar HTTPS. Solo se valida la estructura, no se comprueba que la URL funcione.

Otros campos opcionales: version, developer, license, source (URL oficial), date (AAAA-MM-DD), featured (true/false), tags (lista), requirements (lista), installation (lista), sizeBytes (número de bytes). Usa templates/game.example.json como plantilla; nunca se publica automáticamente.

## Portadas y capturas
Pon una portada en public/images/games/mi-juego/cover.webp (también png, jpg, jpeg o avif). Se detecta automáticamente. Puedes indicar "cover": "otra.png" y "screenshots": ["captura-1.jpg"] en la ficha. También puedes utilizar URLs HTTPS de imágenes que tengas permiso de mostrar; estas pueden comunicar la IP del visitante a su alojamiento.

## Actualización
Guarda las fichas, reinicia npm run dev si no se actualizan, y para publicar ejecuta npm run build y despliega dist/. El workflow de GitHub valida y compila, pero no publica por sí solo. Configura BASE_PATH=/Red-arcade/ si despliegas en GitHub Pages de proyecto.

No hay juegos de demostración ni enlaces inventados en el catálogo. Aparecerá vacío hasta que añadas fichas reales. Los favoritos se guardan en localStorage. No hay un panel administrativo remoto.

## Derechos y seguridad
Gratis no significa redistribuible. Enlaza únicamente descargas autorizadas y verifica su origen, licencia y contenido. No subas ejecutables al repositorio. No se hace análisis antivirus ni se garantiza la disponibilidad de los servidores. No se incluyen mecanismos para eludir licencias, pagos o protecciones.
