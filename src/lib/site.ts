/**
 * Fonte única da identidade do site.
 *
 * Ao migrar para domínio próprio, troque SITE_URL aqui. Os dois arquivos
 * estáticos abaixo repetem o domínio e precisam ser atualizados junto:
 *   - public/robots.txt   (linha Sitemap:)
 *   - public/sitemap.xml  (cada <loc>)
 */
export const SITE_URL = 'https://dobra-saa-s.vercel.app';
export const SITE_NAME = 'Dobra';
export const SITE_LOCALE = 'pt_BR';

/**
 * Base das URLs que o app entrega para fora do navegador, como o link do
 * e-mail de recuperação de senha.
 *
 * Em produção é sempre SITE_URL, nunca uma env var: `VITE_*` é resolvida em
 * build time, então ler VITE_APP_URL aqui deixaria o bundle publicado refém do
 * `.env` da máquina que rodou o build — um `vercel deploy --prebuilt` local
 * publicaria a porta de desenvolvimento como destino do reset de senha.
 */
export const APP_URL = import.meta.env.PROD
  ? SITE_URL
  : (import.meta.env.VITE_APP_URL ?? 'http://localhost:3000');
