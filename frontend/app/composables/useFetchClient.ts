export async function fetchClient<T = unknown>(
  path: string,
  options: any = {},
) {
  const config = useRuntimeConfig();
  const { baseURL } = config.public;
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${baseURL}${normalizedPath}`;

  try {
    // useRequestFetch на SSR прокидывает Cookie с входящего запроса (иначе /auth/me «не видит» сессию).
    const requestFetch = useRequestFetch();
    return await requestFetch<T>(url, {
      ...options,
      credentials: 'include',
    });
  } catch (error: any) {
    const rawMessage =
      error?.data?.message ?? error?.message ?? 'Ошибка запроса';
    const message = Array.isArray(rawMessage)
      ? rawMessage.join(', ')
      : rawMessage;

    if (error?.data?.errorCode === 'UNAUTHORIZED') {
      const user = useState('auth-user', () => null);
      user.value = null;
      await navigateTo('/auth');
    }

    throw Object.assign(new Error(message), {
      statusCode: error?.statusCode ?? error?.status,
      data: error?.data,
    });
  }
}
