export type StaffWorkingDay =
	| 'MONDAY'
	| 'TUESDAY'
	| 'WEDNESDAY'
	| 'THURSDAY'
	| 'FRIDAY'
	| 'SATURDAY'
	| 'SUNDAY';

export interface StaffWorkingHour {
	dayOfWeek: StaffWorkingDay;
	active: boolean;
	startTime: string;
	endTime: string;
}

export interface StaffWorkingHoursReturnDTO extends StaffWorkingHour {
	staffId: string;
}

export type StaffWorkingHoursUpdateDTO = StaffWorkingHour;