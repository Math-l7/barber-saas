export interface BusinessReturnDTO {
  id: string;
  name: string;
  cnpj: string;
  phone: string;
  instagram?: string | null;
  address: string;
  active: boolean;
}

export interface BusinessUpdateInputDTO {
  name: string;
  phone: string;
  instagram: string;
  address: string;
}

export type BusinessWorkingDay =
  | 'MONDAY'
  | 'TUESDAY'
  | 'WEDNESDAY'
  | 'THURSDAY'
  | 'FRIDAY'
  | 'SATURDAY'
  | 'SUNDAY';

export interface BusinessWorkingHour {
  dayOfWeek: BusinessWorkingDay;
  active: boolean;
  startTime: string;
  endTime: string;
}

export interface BusinessWorkingHoursReturnDTO extends BusinessWorkingHour {
  businessId: string;
}

export type BusinessWorkingHoursUpdateDTO = BusinessWorkingHour;

