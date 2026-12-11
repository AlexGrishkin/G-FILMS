import type { AuthUser, LoginPayload, RegisterPayload } from '~/types/auth';
import { fetchClient } from '~/composables/useFetchClient';

export function useAuth() {
  const user = useState<AuthUser | null>('auth-user', () => null);
  const ready = useState('auth-ready', () => false);

  const fetchMe = async () => {
    try {
      user.value = await fetchClient<AuthUser>('/auth/me');
    } catch {
      user.value = null;
    } finally {
      ready.value = true;
    }
    return user.value;
  };

  const login = async (payload: LoginPayload) => {
    user.value = await fetchClient<AuthUser>('/auth/login', {
      method: 'POST',
      body: payload,
    });
    ready.value = true;
    return user.value;
  };

  const register = async (payload: RegisterPayload) => {
    await fetchClient('/auth/register', {
      method: 'POST',
      body: payload,
    });
    // после регистрации сессии ещё нет — сразу логиним
    return login({ login: payload.email, password: payload.password });
  };

  const logout = async () => {
    try {
      await fetchClient('/auth/logout', { method: 'POST' });
    } finally {
      user.value = null;
    }
  };

  return {
    user,
    ready,
    fetchMe,
    login,
    register,
    logout,
  };
}
