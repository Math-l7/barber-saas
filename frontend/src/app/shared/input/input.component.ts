import { Component, Input, Optional, Self, Type, forwardRef } from '@angular/core';
import { NgComponentOutlet } from '@angular/common';
import { ControlValueAccessor, NgControl, NG_VALUE_ACCESSOR } from '@angular/forms';
import { LucideEye, LucideEyeOff, LucideLock, LucideMail, LucidePhone, LucideSearch, LucideUserRound } from '@lucide/angular';

@Component({
  selector: 'app-input',
  standalone: true,
  imports: [NgComponentOutlet],
  templateUrl: './input.component.html',
  styleUrl: './input.component.scss',
})
export class InputComponent implements ControlValueAccessor {
  @Input() label = '';
  @Input() type: 'text' | 'email' | 'password' | 'tel' | 'number' = 'text';
  @Input() placeholder = '';
  @Input() icon = '';
  @Input() disabled = false;
  @Input() errorMessage = '';
  @Input() hint = '';
  @Input() fullWidth = true;

  value = '';
  isDisabled = false;
  showPassword = false;

  private onChange: (value: string | number) => void = () => {};
  private onTouched: () => void = () => {};

  readonly Eye = LucideEye;
  readonly EyeOff = LucideEyeOff;

  private readonly iconMap: Record<string, Type<unknown>> = {
    mail: LucideMail,
    lock: LucideLock,
    phone: LucidePhone,
    user: LucideUserRound,
    search: LucideSearch,
  };

  constructor(@Optional() @Self() public ngControl: NgControl | null) {
    if (this.ngControl) {
      this.ngControl.valueAccessor = this;
    }
  }

  get control() {
    return this.ngControl?.control ?? null;
  }

  get resolvedIconComponent(): Type<unknown> | null {
    return this.icon ? this.iconMap[this.icon.toLowerCase()] ?? null : null;
  }

  get showError(): boolean {
    return !!this.control?.invalid && !!this.control?.touched;
  }

  get inputType(): 'text' | 'email' | 'password' | 'tel' | 'number' {
    if (this.type === 'password') {
      return this.showPassword ? 'text' : 'password';
    }

    return this.type;
  }

  writeValue(value: unknown): void {
    this.value = value === null || value === undefined ? '' : String(value);
  }

  registerOnChange(fn: (value: string | number) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.isDisabled = isDisabled;
  }

  handleInput(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    const nextValue = target?.value ?? '';
    const parsedValue = this.type === 'number' && nextValue !== '' ? Number(nextValue) : nextValue;

    this.value = nextValue;
    this.onChange(parsedValue);
  }

  onBlur(): void {
    this.onTouched();
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }
}
