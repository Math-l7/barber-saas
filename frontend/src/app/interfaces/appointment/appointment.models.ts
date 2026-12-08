export type AppointmentStatus = 'SCHEDULED' | 'CONCLUDED' | 'CANCELLED' | 'PENDING';

/** Resposta do AppointmentController. As datas usam o formato ISO de data e hora local. */
export interface AppointmentReturnDTO {
  id: string;
  businessId: string;
  customerId: string;
  customerName: string;
  customerCellphone: string;
  staffId: string;
  staffName: string;
  services: string[];
  startAt: string;
  endAt: string;
  totalPrice: number;
  status: AppointmentStatus;
}

export interface AppointmentInputDTO {
  name: string;
  cellphone: string;
  staffId: string;
  services: string[];
  date: string;
}

export interface AppointmentFilterDTO {
  startTime: string;
  endTime: string;
}

export interface AppointmentAvailableSlotsInputDTO {
  staffId: string;
  date: string;
  serviceIds: string[];
}

export interface AvailableTimeDTO {
  startTime: string;
  endTime: string;
}