import { Component, Input } from '@angular/core';

type SpinnerSize = 'xs' | 'sm' | 'md' | 'lg';
type SpinnerColor = 'primary' | 'on-primary' | 'current';
type SpinnerThickness = 'thin' | 'regular';

@Component({
  selector: 'app-spinner',
  standalone: true,
  imports: [],
  templateUrl: './spinner.component.html',
  styleUrl: './spinner.component.scss',
})
export class SpinnerComponent {
  @Input() size: SpinnerSize = 'md';
  @Input() color: SpinnerColor = 'primary';
  @Input() thickness: SpinnerThickness = 'regular';
  @Input() label = 'Carregando';
  @Input() centered = false;
}
