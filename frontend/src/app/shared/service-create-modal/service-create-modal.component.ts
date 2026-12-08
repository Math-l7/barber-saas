import { Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ButtonComponent } from '../button/button.component';
import { InputComponent } from '../input/input.component';
import { IconComponent } from '../icons/icon/icon.component';

import { ServiceInput, ServiceReturnDTO, ServiceUpdateDTO } from '../../interfaces/service/service.models';

@Component({
  selector: 'app-service-create-modal',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ButtonComponent,
    InputComponent,
    IconComponent
  ],
  templateUrl: './service-create-modal.component.html',
  styleUrl: './service-create-modal.component.scss'
})
export class ServiceCreateModalComponent {
  @Input() mode: 'create' | 'edit' = 'create';
  @Input() serviceToEdit: ServiceReturnDTO | null = null;

  @Output() close = new EventEmitter<void>();
  @Output() serviceCreated = new EventEmitter<ServiceInput>();
  @Output() serviceUpdated = new EventEmitter<ServiceUpdateDTO>();

  errorMessage = '';

  form: ServiceInput = {
    name: '',
    price: 0,
    durationMinutes: 0
  };

  active = true;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['serviceToEdit'] && this.serviceToEdit) {
      this.form = {
        name: this.serviceToEdit.name,
        price: this.serviceToEdit.price,
        durationMinutes: this.serviceToEdit.durationMinutes
      };
      this.active = this.serviceToEdit.active;
      this.errorMessage = '';
      return;
    }

    if (this.mode === 'create' || !this.serviceToEdit) {
      this.resetForm();
    }
  }

  onCancel(): void {
    this.resetForm();
    this.close.emit();
  }

  onSave(): void {
    if (!this.validateForm()) {
      return;
    }

    if (this.mode === 'edit' && this.serviceToEdit) {
      this.serviceUpdated.emit({
        name: this.form.name.trim(),
        price: this.form.price,
        durationMinutes: this.form.durationMinutes,
        active: this.active
      });
    } else {
      this.serviceCreated.emit(this.form);
    }

  }

  private validateForm(): boolean {
    if (!this.form.name.trim()) {
      this.errorMessage = 'Nome do serviço é obrigatório.';
      return false;
    }

    if (this.form.price <= 0) {
      this.errorMessage = 'Preço deve ser maior que zero.';
      return false;
    }

    if (this.form.durationMinutes <= 0) {
      this.errorMessage = 'Duração deve ser maior que zero.';
      return false;
    }

    this.errorMessage = '';
    return true;
  }

  private resetForm(): void {
    this.form = {
      name: '',
      price: 0,
      durationMinutes: 0
    };
    this.active = true;
    this.errorMessage = '';
  }
}
