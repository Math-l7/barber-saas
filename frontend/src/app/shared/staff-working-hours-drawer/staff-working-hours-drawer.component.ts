import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { StaffWorkingHour } from '../../interfaces/staff/staff-working-hours.models';
import { StaffReturnDTO } from '../../interfaces/staff/staff.models';
import { ButtonComponent } from '../button/button.component';
import { IconComponent } from '../icons/icon/icon.component';

@Component({
	selector: 'app-staff-working-hours-drawer',
	standalone: true,
	imports: [CommonModule, FormsModule, ButtonComponent, IconComponent],
	templateUrl: './staff-working-hours-drawer.component.html',
	styleUrls: ['./staff-working-hours-drawer.component.scss']
})
export class StaffWorkingHoursDrawerComponent implements OnChanges {
	@Input() barber: StaffReturnDTO | null = null;
	@Input() workingHours: StaffWorkingHour[] = [];
	@Input() isLoading = false;
	@Input() isSaving = false;
	@Input() errorMessage = '';
	@Output() close = new EventEmitter<void>();
	@Output() save = new EventEmitter<StaffWorkingHour[]>();

	readonly days: Array<{ key: StaffWorkingHour['dayOfWeek']; label: string }> = [
		{ key: 'MONDAY', label: 'Segunda-feira' },
		{ key: 'TUESDAY', label: 'Terça-feira' },
		{ key: 'WEDNESDAY', label: 'Quarta-feira' },
		{ key: 'THURSDAY', label: 'Quinta-feira' },
		{ key: 'FRIDAY', label: 'Sexta-feira' },
		{ key: 'SATURDAY', label: 'Sábado' },
		{ key: 'SUNDAY', label: 'Domingo' }
	];

	localWorkingHours: StaffWorkingHour[] = [];
	validationErrorMessage = '';

	ngOnChanges(changes: SimpleChanges): void {
		if (changes['workingHours'] || changes['barber']) {
			this.localWorkingHours = this.days.map(({ key }) => {
				const configuredDay = this.workingHours.find((hour) => hour.dayOfWeek === key);
				return {
					dayOfWeek: key,
					active: configuredDay?.active ?? false,
					startTime: configuredDay?.startTime ?? '',
					endTime: configuredDay?.endTime ?? ''
				};
			});
			this.validationErrorMessage = '';
		}
	}

	getInitials(name: string): string {
		return name
			.split(' ')
			.map((part) => part[0])
			.slice(0, 2)
			.join('');
	}

	getHour(day: StaffWorkingHour['dayOfWeek']): StaffWorkingHour {
		return this.localWorkingHours.find((hour) => hour.dayOfWeek === day)!;
	}

	replicateDay(day: StaffWorkingHour): void {
		this.localWorkingHours = this.localWorkingHours.map((hour) => ({
			...hour,
			active: day.active,
			startTime: day.startTime,
			endTime: day.endTime
		}));
	}

	onCancel(): void {
		this.close.emit();
	}

	onSave(): void {
		if (this.isLoading || this.isSaving) {
			return;
		}

		this.validationErrorMessage = this.validateHours();
		if (this.validationErrorMessage) {
			return;
		}

		this.save.emit(this.localWorkingHours.map((hour) => ({ ...hour })));
	}

	onOverlayClick(event: MouseEvent): void {
		if (event.target === event.currentTarget) {
			this.onCancel();
		}
	}

	private validateHours(): string {
		const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

		for (const hour of this.localWorkingHours) {
			if (!hour.active) {
				continue;
			}

			if (!timePattern.test(hour.startTime) || !timePattern.test(hour.endTime)) {
				return 'Informe horários válidos no formato HH:MM.';
			}

			if (hour.startTime >= hour.endTime) {
				const dayLabel = this.days.find((day) => day.key === hour.dayOfWeek)?.label;
				return `O horário de início deve ser anterior ao fim em ${dayLabel}.`;
			}
		}

		return '';
	}
}