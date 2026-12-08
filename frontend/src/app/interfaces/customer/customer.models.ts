export interface CustomerInput {
  cellphone: string;
  name: string;
}

export interface CustomerReturnDTO {
  id: string;
  cellphone: string;
  name: string;
  lastVisit: string | null;
}

export interface CustomerUpdateDTO {
  cellphone?: string;
  name?: string;
}