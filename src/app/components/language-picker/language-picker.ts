import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Language } from '../../models/chalisa.model';
import { languageRoute } from '../../seo';

@Component({
  selector: 'app-language-picker',
  imports: [RouterLink],
  templateUrl: './language-picker.html',
  styleUrl: './language-picker.css',
})
export class LanguagePicker {
  readonly languages = input.required<Language[]>();
  readonly selectedId = input.required<string>();
  readonly languageChange = output<string>();

  protected link(id: string): string {
    return languageRoute(id);
  }
}
