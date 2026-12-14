import { Injectable, computed, signal } from '@angular/core';
import { DEFAULT_LANGUAGE_ID, LANGUAGES } from '../data/languages';
import { ODIA_LINES } from '../data/odia-verses';
import { transliterate } from '../data/transliterate';
import { VERSES } from '../data/verses';
import { DisplayVerse, Language } from '../models/chalisa.model';

const STORAGE_KEY = 'hanuman-chalisa-language';

@Injectable({ providedIn: 'root' })
export class ChalisaService {
  readonly languages = LANGUAGES;
  // Start from fixed defaults so the prerendered HTML matches the first client render.
  // Stored preferences are applied in the browser after the page loads.
  readonly selectedId = signal(DEFAULT_LANGUAGE_ID);
  readonly showMeaning = signal(false);
  readonly searchQuery = signal('');
  readonly searchMessage = signal('');

  readonly selectedLanguage = computed(
    () => this.languages.find((language) => language.id === this.selectedId()) ?? this.languages[0],
  );

  readonly verses = computed<DisplayVerse[]>(() => {
    const language = this.selectedLanguage();
    return VERSES.map((verse) => ({
      id: verse.id,
      type: verse.type,
      number: verse.number,
      meaningEn: verse.meaningEn,
      lines: this.linesFor(language, verse),
    }));
  });

  private linesFor(language: Language, verse: (typeof VERSES)[number]): string[] {
    if (language.script === 'roman') {
      return verse.roman;
    }
    if (language.id === 'odia') {
      return ODIA_LINES[verse.id] ?? verse.hindi.map((line) => transliterate(line, 'odia'));
    }
    return verse.hindi.map((line) => transliterate(line, language.script));
  }

  selectLanguage(id: string): boolean {
    const language = this.languages.find((item) => item.id === id);
    if (!language) {
      return false;
    }
    this.selectedId.set(id);
    this.store(STORAGE_KEY, id);
    this.searchMessage.set(`Showing Sri Hanuman Chalisa in ${language.name}.`);
    return true;
  }

  matchLanguage(rawQuery: string): Language | null {
    const query = rawQuery.trim().toLowerCase();
    if (!query) {
      return null;
    }

    const exact = this.languages.find(
      (language) =>
        language.id === query ||
        language.name.toLowerCase() === query ||
        language.nativeName.toLowerCase() === query ||
        language.aliases.some((alias) => alias.toLowerCase() === query),
    );
    if (exact) {
      return exact;
    }

    const contained = this.languages.find((language) =>
      language.aliases.some((alias) => query.includes(alias.toLowerCase())),
    );
    if (contained) {
      return contained;
    }

    return this.languages.find(
      (language) =>
        language.name.toLowerCase().includes(query) ||
        language.nativeName.toLowerCase().includes(query) ||
        language.aliases.some((alias) => alias.toLowerCase().includes(query)),
    ) ?? null;
  }

  search(rawQuery: string): void {
    this.searchQuery.set(rawQuery);
    const match = this.matchLanguage(rawQuery);
    if (match) {
      this.selectLanguage(match.id);
      return;
    }
    if (rawQuery.trim()) {
      this.searchMessage.set('No matching language. Try Odia, Hindi, Tamil, Bengali, and more.');
    } else {
      this.searchMessage.set('');
    }
  }

  toggleMeaning(): void {
    const next = !this.showMeaning();
    this.showMeaning.set(next);
    this.store(`${STORAGE_KEY}-meaning`, String(next));
  }

  /** Language id saved from an earlier visit, if any. Browser only. */
  storedLanguage(): string | null {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored && this.languages.some((language) => language.id === stored) ? stored : null;
    } catch {
      return null;
    }
  }

  /** Apply the saved "show meaning" preference. Browser only. */
  restoreMeaning(): void {
    this.showMeaning.set(this.readStoredMeaning());
  }

  /** Set the language shown for a page URL without saving it as a preference. */
  showLanguage(id: string): void {
    if (this.languages.some((language) => language.id === id)) {
      this.selectedId.set(id);
    }
  }

  private store(key: string, value: string): void {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Storage unavailable (private mode or server render); preferences just won't persist.
    }
  }

  private readStoredMeaning(): boolean {
    try {
      return localStorage.getItem(`${STORAGE_KEY}-meaning`) === 'true';
    } catch {
      return false;
    }
  }
}
