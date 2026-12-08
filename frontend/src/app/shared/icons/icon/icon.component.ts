import { Component, Input, OnChanges, SimpleChanges, HostBinding } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { BARBER_ICONS } from '../icons';

@Component({
  selector: 'app-icon',
  standalone: true,
  template: `<span class="icon" [innerHTML]="safeSvg"></span>`,
  styles: [`
    :host { display:inline-flex; align-items:center; justify-content:center; }
  `]
})
export class IconComponent implements OnChanges {
  @Input() name = '';
  @Input() size = '18px';

  @HostBinding('style.--icon-size') hostIconSize = this.size;

  safeSvg: SafeHtml = '';

  constructor(private sanitizer: DomSanitizer) {}

  ngOnChanges(changes: SimpleChanges) {
    this.hostIconSize = this.size;

    const raw = BARBER_ICONS[this.name];
    if (!raw) {
      const fallback = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="8"/></svg>`;
      this.safeSvg = this.sanitizer.bypassSecurityTrustHtml(fallback);
      return;
    }

    this.safeSvg = this.sanitizer.bypassSecurityTrustHtml(raw);
  }
}