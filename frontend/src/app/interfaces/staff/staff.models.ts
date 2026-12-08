export interface StaffInput {
	name: string;
	phone: string;
	active?: boolean;
}

export interface StaffReturnDTO {
	id: string;
	name: string;
	phone: string;
	active: boolean;
	businessId: string;
	staffPhotoUrl: string | null;
}

export interface StaffUpdateDTO {
	name?: string;
	phone?: string;
	active?: boolean;
}
