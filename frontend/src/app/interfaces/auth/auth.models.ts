export interface LoginRequest {
  email: string;
  password: string;
}

export interface UserReturn {
  id: string;
  email: string;
  role: 'ADMIN' | 'USER';
  status: 'ACTIVATED' | 'DISABLED';
}