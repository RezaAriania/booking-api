export interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  role: string;
}

export interface AuthRepository {
  findByEmail(email: string): Promise<User | null>;
  create(data: Omit<User, 'id' | 'role'>): Promise<User>;
}