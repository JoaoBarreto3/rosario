import { defineConfig } from 'vite';
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';

// Gera o sw.js com a lista de todos os arquivos do build,
// pra o app inteiro ficar guardado no aparelho já na primeira visita.
function serviceWorker() {
  return {
    name: 'service-worker',
    apply: 'build',
    generateBundle(_, bundle) {
      const arquivos = ['./', ...Object.keys(bundle), ...readdirSync('public')];
      const versao = createHash('sha1').update(arquivos.join()).digest('hex').slice(0, 8);
      const codigo = readFileSync('src/pwa/sw.js', 'utf-8')
        .replace('__VERSAO__', versao)
        .replace('__ARQUIVOS__', JSON.stringify(arquivos));
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: codigo });
    },
  };
}

export default defineConfig({
  base: './', // caminhos relativos: funciona em qualquer pasta/site (GitHub Pages etc.)
  build: { target: 'es2020', chunkSizeWarningLimit: 700 }, // three.js sozinho já tem ~550 KB (144 KB comprimido)
  plugins: [serviceWorker()],
});
