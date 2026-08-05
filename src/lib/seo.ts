/**
 * Fonte única da identidade do site para SEO.
 *
 * Ao migrar para domínio próprio, troque SITE_URL aqui. Os dois arquivos
 * estáticos abaixo repetem o domínio e precisam ser atualizados junto:
 *   - public/robots.txt   (linha Sitemap:)
 *   - public/sitemap.xml  (cada <loc>)
 */
export const SITE_URL = 'https://dobra-saa-s.vercel.app';
export const SITE_NAME = 'Dobra';
export const SITE_LOCALE = 'pt_BR';

const DEFAULT_TITLE = 'Calculadora de Dobras Cutâneas e % de Gordura | Dobra';
const DEFAULT_DESCRIPTION =
  'Calcule o percentual de gordura corporal por dobras cutâneas com os protocolos Jackson/Pollock 3 e 7 dobras e Durnin/Womersley. Grátis e sem cadastro.';

interface SeoOptions {
  title?: string;
  description?: string;
  path?: string;
  noindex?: boolean;
}

interface MetaTag {
  title?: string;
  name?: string;
  property?: string;
  content?: string;
}

interface LinkTag {
  rel: string;
  href: string;
}

export function seo({
  title = DEFAULT_TITLE,
  description = DEFAULT_DESCRIPTION,
  path = '/',
  noindex = false,
}: SeoOptions = {}): { meta: MetaTag[]; links: LinkTag[] } {
  const url = canonicalUrl(path);

  const meta: MetaTag[] = [
    { title },
    { name: 'description', content: description },
    {
      name: 'robots',
      content: noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large',
    },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: SITE_NAME },
    { property: 'og:locale', content: SITE_LOCALE },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:url', content: url },
    { name: 'twitter:card', content: 'summary' },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
  ];

  // Página fora do índice não precisa de canonical — o sinal seria contraditório.
  const links: LinkTag[] = noindex ? [] : [{ rel: 'canonical', href: url }];

  return { meta, links };
}

export function canonicalUrl(path: string): string {
  return path === '/' ? SITE_URL : `${SITE_URL}${path}`;
}
