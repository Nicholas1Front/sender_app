const ACCESS_TOKEN_KEY = "sender_access_token";

export const getAccessToken = (): string | null => {
  if (typeof window === "undefined") return null;

  return window.localStorage.getItem(ACCESS_TOKEN_KEY);
};

export const saveAccessToken = (token: string): void => {
  window.localStorage.setItem(ACCESS_TOKEN_KEY, token);
};

export const clearAccessToken = (): void => {
  window.localStorage.removeItem(ACCESS_TOKEN_KEY);
};
