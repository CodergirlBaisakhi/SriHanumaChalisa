import { Component, PLATFORM_ID, afterNextRender, effect, inject, input } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { LanguagePicker } from './components/language-picker/language-picker';
import { SearchBar } from './components/search-bar/search-bar';
import { VerseList } from './components/verse-list/verse-list';
import { DEFAULT_LANGUAGE_ID } from './data/languages';
import { ChalisaService } from './services/chalisa.service';
import { Seo, languageRoute } from './seo';

/** One page per language: "/" is Hindi, "/odia/", "/tamil/" ... are the others. */
@Component({
  selector: 'app-chalisa-page',
  imports: [SearchBar, LanguagePicker, VerseList],
  templateUrl: './chalisa-page.html',
  styleUrl: './chalisa-page.css',
})
export class ChalisaPage {
  /** Route parameter (bound by the router). Empty on the home page. */
  readonly lang = input<string>('');

  protected readonly chalisa = inject(ChalisaService);
  private readonly seo = inject(Seo);
  private readonly router = inject(Router);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  constructor() {
    effect(() => {
      const id = this.lang() || DEFAULT_LANGUAGE_ID;
      this.chalisa.showLanguage(id);
      this.seo.apply(this.chalisa.selectedLanguage());
    });

    afterNextRender(() => {
      this.chalisa.restoreMeaning();
      // A returning visitor who opens the home page goes to the language they chose last time.
      const stored = this.chalisa.storedLanguage();
      if (!this.lang() && stored && stored !== DEFAULT_LANGUAGE_ID) {
        this.go(stored, true);
      }
    });
  }

  /** Chips are links (so search engines can follow them); this just remembers the choice. */
  protected choose(id: string): void {
    this.chalisa.selectLanguage(id);
  }

  protected search(query: string): void {
    this.chalisa.search(query);
    const id = this.chalisa.selectedId();
    if (id !== (this.lang() || DEFAULT_LANGUAGE_ID)) {
      this.go(id, true);
    }
  }

  protected scriptClass(): string {
    return `script-${this.chalisa.selectedLanguage().script}`;
  }

  private go(id: string, replaceUrl: boolean): void {
    if (!this.isBrowser) {
      return;
    }
    void this.router.navigateByUrl(languageRoute(id), { replaceUrl });
  }
}
