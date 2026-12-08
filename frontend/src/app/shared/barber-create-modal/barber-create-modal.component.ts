import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnDestroy, Output, SimpleChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { StaffInput, StaffReturnDTO, StaffUpdateDTO } from '../../interfaces/staff/staff.models';
import { ButtonComponent } from '../button/button.component';
import { IconComponent } from '../icons/icon/icon.component';
import { InputComponent } from '../input/input.component';

export interface BarberCreateRequest {
  staff: StaffInput | StaffUpdateDTO;
  photo: File | null;
}

@Component({
  selector: 'app-barber-create-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonComponent, InputComponent, IconComponent],
  templateUrl: './barber-create-modal.component.html',
  styleUrl: './barber-create-modal.component.scss'
})
export class BarberCreateModalComponent implements OnDestroy {
  @Input() mode: 'create' | 'edit' = 'create';
  @Input() barberToEdit: StaffReturnDTO | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() barberCreated = new EventEmitter<BarberCreateRequest>();
  @Output() barberUpdated = new EventEmitter<BarberCreateRequest>();

  @Input() isSaving = false;
  @Input() saveErrorMessage = '';
  validationErrorMessage = '';
  selectedPhoto: File | null = null;
  previewUrl: string | null = null;
  currentPhotoUrl: string | null = null;

  form: StaffInput = {
    name: '',
    phone: ''
  };

  active = true;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['barberToEdit'] && this.barberToEdit) {
      this.form = {
        name: this.barberToEdit.name,
        phone: this.barberToEdit.phone
      };
      this.currentPhotoUrl = this.barberToEdit.staffPhotoUrl || null;
      this.active = this.barberToEdit.active;
      this.validationErrorMessage = '';
      return;
    }

    if (this.mode === 'create' || !this.barberToEdit) {
      this.resetForm();
    }
  }

  onCancel(): void {
    this.resetForm();
    this.close.emit();
  }

  onSave(): void {
    if (this.isSaving || !this.validateForm()) {
      return;
    }

    this.saveErrorMessage = '';

    if (this.mode === 'edit' && this.barberToEdit) {
      this.barberUpdated.emit({
        staff: {
          name: this.form.name.trim(),
          phone: this.form.phone,
          active: this.active
        },
        photo: this.selectedPhoto
      });
      return;
    }

    this.barberCreated.emit({
      staff: {
        name: this.form.name.trim(),
        phone: this.form.phone,
        active: this.active
      },
      photo: this.selectedPhoto
    });
  }

  onPhoneChange(phone: string): void {
    this.form.phone = phone.replace(/\D/g, '').slice(0, 11);
  }

  onPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;

    if (!file) {
      return;
    }

    this.revokePreviewUrl();
    this.selectedPhoto = file;
    this.previewUrl = URL.createObjectURL(file);
    input.value = '';
  }

  clearPhoto(): void {
    this.selectedPhoto = null;
    this.revokePreviewUrl();
  }

  private validateForm(): boolean {
    if (!this.form.name.trim()) {
      this.validationErrorMessage = 'Nome do barbeiro é obrigatório.';
      return false;
    }

    if (this.form.name.trim().length > 100) {
      this.validationErrorMessage = 'O nome deve possuir no máximo 100 caracteres.';
      return false;
    }

    if (!this.form.phone) {
      this.validationErrorMessage = 'O telefone é obrigatório.';
      return false;
    }

    if (!/^\d{10,11}$/.test(this.form.phone)) {
      this.validationErrorMessage = 'Telefone inválido.';
      return false;
    }

    this.validationErrorMessage = '';
    return true;
  }

  private resetForm(): void {
    this.form = { name: '', phone: '' };
    this.selectedPhoto = null;
    this.currentPhotoUrl = null;
    this.active = true;
    this.validationErrorMessage = '';
    this.saveErrorMessage = '';
    this.revokePreviewUrl();
  }

  private revokePreviewUrl(): void {
    if (this.previewUrl) {
      URL.revokeObjectURL(this.previewUrl);
      this.previewUrl = null;
    }
  }

  ngOnDestroy(): void {
    this.revokePreviewUrl();
  }
}
