import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().nonempty("Email is required").email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z.object({
  first_name: z.string().nonempty("First name is required"),
  last_name: z.string().nonempty("Last name is required"),
  company_name: z.string().nonempty("Company name is required"),
  password: z.string().nonempty("Password is required").min(6, "Password must be at least 6 characters"),
  email: z.string().nonempty("Email address is required").email("Invalid email address"),
  role: z.string().min(1, "Role is required"),
  phone_number: z
    .string()
    .nonempty("Phone number is required")
    .min(10, "Phone number must be at least 10 digits")
    .max(15, "Phone number must be at most 15 digits")
});

export const loginWithPhoneSchema = z.object({
  phone_number: z
    .string()
    .nonempty("Phone number is required")
    .min(10, "Phone number must be at least 10 digits")
    .max(15, "Phone number must be at most 15 digits")
});

export const verifyOtp = z.object({
  otp: z.string().max(6, "OTP must be exact 6 digits").min(6, "OTP must be exact 6 digits"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().nonempty("Email is required").email("Invalid email address"),
});

type UserLoginWithPhoneCredentials = z.infer<typeof loginWithPhoneSchema>;
type UserLoginCredentials = z.infer<typeof loginSchema>;
type UserRegisterCredentials = z.infer<typeof registerSchema>;
type VerifyOtp = z.infer<typeof verifyOtp>;

export type {
  UserLoginCredentials,
  UserRegisterCredentials,
  UserLoginWithPhoneCredentials,
  VerifyOtp,
};
