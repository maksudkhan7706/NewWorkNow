import {Role} from './app';

export type UserState = {
  token: string;
  userDetails: {
    access_token: string;
    first_name: string;
    last_name: string;
    email: string;
    role: Role;
    phone_number: string;
  } | null;
};
