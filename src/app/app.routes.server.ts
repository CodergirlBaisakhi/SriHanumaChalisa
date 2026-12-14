import { RenderMode, ServerRoute } from '@angular/ssr';
import { DEFAULT_LANGUAGE_ID, LANGUAGES } from './data/languages';

// Every language gets its own static HTML page at build time, so search engines
// see the full chalisa text without running JavaScript.
export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  {
    path: ':lang',
    renderMode: RenderMode.Prerender,
    async getPrerenderParams() {
      return LANGUAGES.filter((language) => language.id !== DEFAULT_LANGUAGE_ID).map(
        (language) => ({ lang: language.id }),
      );
    },
  },
  { path: '**', renderMode: RenderMode.Client },
];
