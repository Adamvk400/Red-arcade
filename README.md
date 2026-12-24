# RED ARCADE 2.0

Portal estático de juegos gratuitos construido con Astro. Catálogo autogenerado, búsqueda, filtros, favoritos locales, fichas individuales y reproductor HTML aislado. No necesita base de datos ni backend.

## Inicio rápido

Instala Node.js 22 o superior y ejecuta:

```powershell
npm install
npm run dev
```

Para compilar: `npm run build`. Para probar el resultado: `npm run preview`. Para ejecutar las pruebas: `npm test`.

## Añadir un juego: método más fácil

Copia un archivo a `public/games/`, por ejemplo `public/games/mi-juego.zip` o `public/games/mi-juego.html`. El catálogo lo detectará al reiniciar el servidor de desarrollo o compilar de nuevo. No edites HTML, JavaScript ni un listado manual. El título se deriva del nombre del archivo. ZIP, 7z, RAR, EXE, MSI, APK, DMG, AppImage, TAR, GZ, ISO y DEB son descargas, no juegos ejecutados por el navegador.

Para importar desde cualquier carpeta en Windows:

```powershell
npm run add-game -- "C:\Users\adamf\Downloads\Juego.zip" "Mi juego"
```

El comando copia el archivo a una carpeta propia y genera una ficha editable; no borra el archivo original ni sobrescribe juegos. También admite carpetas de juegos HTML.

## Ficha profesional (opcional)

```text
public/games/mi-juego/
  index.html       # para web, o juego.zip para descargar
  game.json
  cover.webp
  captura-1.jpg
  assets/          # todos los recursos del juego web
```

Ejemplo de game.json:

```json
{
  "title": "Mi juego",
  "description": "Descripción breve y precisa",
  "category": "Arcade",
  "platform": "Navegador",
  "file": "index.html",
  "cover": "cover.webp",
  "screenshots": ["captura-1.jpg"],
  "tags": ["2D", "Aventura"],
  "developer": "Autor real",
  "license": "Licencia o autorización de redistribución",
  "source": "https://example.com",
  "version": "1.0",
  "date": "2026-12-25",
  "featured": true,
  "controls": ["Flechas para moverte"],
  "requirements": ["Indicar requisitos reales"]
}
```

Todos los campos son opcionales; si indicas una portada o captura, el archivo debe existir. Si una carpeta contiene varios archivos candidatos, indica `file`. Para archivos directos puedes crear un JSON con el nombre completo más .json (por ejemplo `mi-juego.zip.json`). Las portadas directas se detectan como `mi-juego.webp`, `mi-juego.png` o `mi-juego.jpg`. No uses dos títulos con el mismo identificador; puedes configurar `slug` de forma explícita.

La demo Neon Runner es un ejemplo original y se puede eliminar borrando su carpeta.

## Publicación

Ejecuta `npm test` y `npm run build`; publica la carpeta dist en tu hosting estático. Para GitHub Pages de proyecto, configura BASE_PATH=/Red-arcade/ y SITE_URL=https://Adamvk400.github.io antes del build y utiliza un flujo de publicación de Pages (no publiques el código fuente como si fuera dist). El flujo incluido valida y genera un artefacto dist; no activa un despliegue público por sí solo. Añadir archivos a GitHub requiere reconstruir y volver a publicar el sitio. No hay un panel de subida remoto ni autenticación.

Los archivos de más de 100 MiB no se pueden añadir directamente mediante Git ordinario en GitHub. Utiliza hosting de descargas adecuado para archivos grandes y amplía el catálogo si necesitas enlaces externos; no subas ejecutables de origen dudoso.

## Seguridad y licencias

Gratuito no implica permiso de redistribución. Publica únicamente juegos propios, de dominio público, con licencia que permita redistribuirlos o autorización expresa. Comprueba los archivos y atribuye a sus autores. Los metadatos de licencia faltantes generan un aviso, no una aprobación legal.

Los juegos HTML se muestran dentro de iframe con sandbox que solo permite scripts. Algunos juegos necesitan almacenamiento, permisos o APIs incompatibles. No añadas juegos HTML no confiables al mismo origen: servir HTML activo como archivo público también permite acceso directo fuera del reproductor. Si alojas juegos de terceros, aísla los contenidos activos en un dominio separado sin credenciales ni datos sensibles. El sitio no realiza análisis antivirus.

## Estructura

- src/lib/games.mjs: detección y validación de juegos
- src/pages: portada, fichas, categorías, información y 404
- src/components: piezas reutilizables
- src/styles: sistema visual
- src/scripts/catalog.js: filtros y favoritos
- scripts/add-game.mjs: importador local
- tests: pruebas del catálogo

Nota de migración: el commit inicial contenía varios archivos vacíos y una referencia Git anidada llamada red-arcade-site sin archivos accesibles. Se conserva esa referencia; esta versión funciona desde la raíz y no depende de ella.
