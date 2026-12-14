import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { DEFAULT_LANGUAGE_ID, LANGUAGES } from './data/languages';
import { Language } from './models/chalisa.model';

/** Public address of the site. Change this if you move to a custom domain. */
export const SITE_URL = 'https://codergirlbaisakhi.github.io/SriHanumaChalisa/';

const SITE_NAME = 'Sri Hanuman Chalisa';

/** HTML language codes used for each language page (hreflang / <html lang>). */
const LANG_CODES: Record<string, string> = {
  hindi: 'hi',
  odia: 'or',
  english: 'en',
  bengali: 'bn',
  tamil: 'ta',
  telugu: 'te',
  kannada: 'kn',
  malayalam: 'ml',
  gujarati: 'gu',
  marathi: 'mr',
  punjabi: 'pa',
  assamese: 'as',
};

/** URL path (relative to the site root) for a language page. Hindi is the home page. */
export function languagePath(id: string): string {
  return id === DEFAULT_LANGUAGE_ID ? '' : `${id}/`;
}

/** In-app router link for a language page. */
export function languageRoute(id: string): string {
  return id === DEFAULT_LANGUAGE_ID ? '/' : `/${id}`;
}

export function languageUrl(id: string): string {
  return SITE_URL + languagePath(id);
}

@Injectable({ providedIn: 'root' })
export class Seo {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);

  apply(language: Language): void {
    const isHome = language.id === DEFAULT_LANGUAGE_ID;
    const url = languageUrl(language.id);
    const otherCount = LANGUAGES.length - 1;

    const pageTitle = isHome
      ? 'Hanuman Chalisa Lyrics in Hindi (हनुमान चालीसा) with Meaning | Sri Hanuman Chalisa'
      : language.id === 'english'
        ? 'Hanuman Chalisa Lyrics in English with Meaning | Sri Hanuman Chalisa'
        : `Hanuman Chalisa in ${language.name} (${language.nativeName}) – Full Lyrics | Sri Hanuman Chalisa`;

    const description =
      `Read the complete Sri Hanuman Chalisa by Goswami Tulsidas in ${language.name}` +
      (language.id === 'english' ? '' : ` (${language.nativeName})`) +
      ` – all 40 chaupais with the opening and closing dohas, and optional English meaning. ` +
      `Also available in ${otherCount} other Indian languages.`;

    this.title.setTitle(pageTitle);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ name: 'robots', content: 'index, follow' });
    this.meta.updateTag({ property: 'og:type', content: 'website' });
    this.meta.updateTag({ property: 'og:site_name', content: SITE_NAME });
    this.meta.updateTag({ property: 'og:title', content: pageTitle });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary' });
    this.meta.updateTag({ name: 'twitter:title', content: pageTitle });
    this.meta.updateTag({ name: 'twitter:description', content: description });

    const code = LANG_CODES[language.id] ?? 'en';
    this.document.documentElement.setAttribute('lang', code);

    this.setLink('canonical', url);
    this.setAlternates();
    this.setJsonLd(language, url, description, code);
  }

  private setLink(rel: string, href: string): void {
    let link = this.document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', rel);
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', href);
  }

  /** Tell Google that each language page is a translation of the others. */
  private setAlternates(): void {
    this.document.head
      .querySelectorAll('link[rel="alternate"][hreflang]')
      .forEach((node) => node.remove());
    const entries: [string, string][] = LANGUAGES.map((language) => [
      LANG_CODES[language.id] ?? 'en',
      languageUrl(language.id),
    ]);
    entries.push(['x-default', SITE_URL]);
    for (const [hreflang, href] of entries) {
      const link = this.document.createElement('link');
      link.setAttribute('rel', 'alternate');
      link.setAttribute('hreflang', hreflang);
      link.setAttribute('href', href);
      this.document.head.appendChild(link);
    }
  }

  private setJsonLd(language: Language, url: string, description: string, code: string): void {
    const id = 'chalisa-jsonld';
    this.document.getElementById(id)?.remove();
    const data = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          '@id': `${SITE_URL}#website`,
          name: SITE_NAME,
          url: SITE_URL,
        },
        {
          '@type': 'WebPage',
          '@id': `${url}#page`,
          url,
          name: `Hanuman Chalisa in ${language.name}`,
          description,
          inLanguage: code,
          isPartOf: { '@id': `${SITE_URL}#website` },
          mainEntity: {
            '@type': 'CreativeWork',
            name: 'Hanuman Chalisa',
            alternateName: ['Sri Hanuman Chalisa', 'Shri Hanuman Chalisa', 'हनुमान चालीसा'],
            author: { '@type': 'Person', name: 'Goswami Tulsidas' },
            inLanguage: code,
            genre: 'Devotional hymn',
            about: { '@type': 'Thing', name: 'Hanuman' },
          },
        },
      ],
    };
    const script = this.document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(data);
    this.document.head.appendChild(script);
  }
}
