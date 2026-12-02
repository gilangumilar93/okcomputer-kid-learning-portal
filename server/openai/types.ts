export type TokenResponse = {
  id_token: string;
  access_token?: string;
  token_type: string;
  expires_in: number;
  refresh_token?: string;
  scope?: string;
};

export type SessionPayload = {
  subject: string;
  clientId: string;
};
