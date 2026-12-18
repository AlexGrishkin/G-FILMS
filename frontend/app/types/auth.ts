export type AuthUser = {
  id: number;
  username: string;
  email: string;
  avatarUrl: string | null;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type RegisterPayload = {
  username: string;
  email: string;
  password: string;
};
