import { Component, Input } from '@angular/core';

type CardVariant = 'elevated' | 'outlined' | 'flat';
type CardPadding = 'none' | 'sm' | 'md' | 'lg';
type CardRadius = 'md' | 'lg';

@Component({
  selector: 'app-card',
  standalone: true,
  imports: [],
  templateUrl: './card.component.html',
  styleUrl: './card.component.scss',
})
export class CardComponent {
  @Input() variant: CardVariant = 'elevated';
  @Input() padding: CardPadding = 'md';
  @Input() radius: CardRadius = 'lg';
  @Input() fullWidth = false;
}
