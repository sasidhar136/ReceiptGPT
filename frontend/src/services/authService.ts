import { apiFetch } from './api';
import { User } from '../types/user';

/**
 * Service to manage authentication API requests.
 */
export async function fetchUserProfile(): Promise<User> {
  const data = await apiFetch('/auth/profile');
  return data.user;
}

export function loginMockUser(): void {
  localStorage.setItem('auth_token', 'demo-token');
}

export function logoutUser(): void {
  localStorage.removeItem('auth_token');
}
