import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

function listarArchivosEn(dirBase: string, relBase = ''): string[] {
  if (!fs.existsSync(dirBase)) return [];
  const salida: string[] = [];
  for (const entrada of fs.readdirSync(dirBase, {withFileTypes: true})) {
    const abs = path.join(dirBase, entrada.name);
    const rel = relBase ? `${relBase}/${entrada.name}` : entrada.name;
    if (entrada.isDirectory()) {
      salida.push(...listarArchivosEn(abs, rel));
    } else if (entrada.isFile()) {
      salida.push(rel);
    }
  }
  return salida;
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'no-exit-assets-and-manifests',
        configureServer(server) {
          server.middlewares.use((req, res, next) => {
            const url = (req.url || '').split('?')[0];
            if (url === '/assets/audio/manifest.json') {
              const dir = path.resolve(__dirname, 'assets/audio');
              const files = listarArchivosEn(dir).filter((f) => /\.(mp3|wav|ogg)$/i.test(f));
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.end(JSON.stringify({archivos: files.map((f) => `./assets/audio/${f}`)}));
              return;
            }
            if (url === '/assets/sprites/manifest.json') {
              const dir = path.resolve(__dirname, 'assets/sprites');
              const files = listarArchivosEn(dir).filter((f) => /\.(png|jpg|jpeg|webp|gif)$/i.test(f));
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.end(JSON.stringify({archivos: files.map((f) => `./assets/sprites/${f}`)}));
              return;
            }
            next();
          });
        },
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
          const rootAssets = path.resolve(__dirname, 'assets');
          const distRootAssets = path.resolve(distDir, 'assets');
          if (fs.existsSync(distDir) && fs.existsSync(rootAssets)) {
            fs.cpSync(rootAssets, distRootAssets, {recursive: true, force: true});
            const audioDir = path.join(distRootAssets, 'audio');
            if (fs.existsSync(audioDir)) {
              const files = listarArchivosEn(audioDir).filter((f) => /\.(mp3|wav|ogg)$/i.test(f));
              fs.writeFileSync(
                path.join(audioDir, 'manifest.json'),
                JSON.stringify({archivos: files.map((f) => `./assets/audio/${f}`)}, null, 2),
              );
            }
            const spritesDir = path.join(distRootAssets, 'sprites');
            if (fs.existsSync(spritesDir)) {
              const files = listarArchivosEn(spritesDir).filter((f) => /\.(png|jpg|jpeg|webp|gif)$/i.test(f));
              fs.writeFileSync(
                path.join(spritesDir, 'manifest.json'),
                JSON.stringify({archivos: files.map((f) => `./assets/sprites/${f}`)}, null, 2),
              );
            }
          }
          const rootJs = path.resolve(__dirname, 'js');
          const distJs = path.resolve(distDir, 'js');
          if (fs.existsSync(distDir) && fs.existsSync(rootJs)) {
            fs.cpSync(rootJs, distJs, {recursive: true, force: true});
          }
          for (const extraFile of ['FECHA_LANZAMIENTO.txt', 'STEAM_LINK.txt', 'CREATOR_CONFIG.json']) {
            const srcFile = path.resolve(__dirname, extraFile);
            const destFile = path.resolve(distDir, extraFile);
            if (fs.existsSync(distDir) && fs.existsSync(srcFile)) {
              fs.copyFileSync(srcFile, destFile);
            }
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
