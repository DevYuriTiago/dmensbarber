import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

// Endereços limpos: /concept, /urban e /totem servem as páginas .html (no Netlify isso vem do netlify.toml)
const ROTAS: Record<string, string> = { '/concept': '/concept.html', '/urban': '/urban.html', '/totem': '/totem.html' };
const enderecosLimpos = (): Plugin => {
  const reescrever = (req: { url?: string }, _res: unknown, next: () => void) => {
    const [caminho, busca] = (req.url ?? '').split('?');
    const alvo = ROTAS[caminho.replace(/\/$/, '')] ?? (caminho.startsWith('/totem/') ? '/totem.html' : undefined);
    if (alvo) req.url = alvo + (busca ? `?${busca}` : '');
    next();
  };
  return {
    name: 'enderecos-limpos',
    configureServer: (s) => void s.middlewares.use(reescrever),
    configurePreviewServer: (s) => void s.middlewares.use(reescrever),
  };
};

// Concept e Urban: o primeiro quadro espera o script da página, para a passagem do hero achar a cadeira
const segurarPrimeiroQuadro = (): Plugin => ({
  name: 'segurar-primeiro-quadro',
  apply: 'build',
  transformIndexHtml: (html, ctx) =>
    /(concept|urban)\.html$/.test(ctx.filename) ? html.replace('<script type="module" crossorigin', '<script type="module" crossorigin blocking="render"') : html,
});

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), enderecosLimpos(), segurarPrimeiroQuadro()],
  // docs/ e ia/ guardam materiais e downloads em andamento; observar essas pastas derrubava o servidor
  server: { watch: { ignored: ['**/docs/**', '**/ia/**'] } },
  build: {
    rollupOptions: {
      input: {
        index: resolve(__dirname, 'index.html'),
        concept: resolve(__dirname, 'concept.html'),
        urban: resolve(__dirname, 'urban.html'),
        totem: resolve(__dirname, 'totem.html'),
      },
    },
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
