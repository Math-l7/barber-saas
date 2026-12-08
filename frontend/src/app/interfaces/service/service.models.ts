export interface ServiceInput{
    name: string;
    price: number;
    durationMinutes: number;
}

export interface ServiceReturnDTO{
    id: string;
    name: string;
    price: number;
    durationMinutes: number;
    active: boolean;
}

export interface ServiceUpdateDTO{
    name: string;
    price: number;
    durationMinutes: number;
    active: boolean
}