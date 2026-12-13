import { z } from "zod";

const requiredText = z.string().trim().min(1);
const optionalText = z.string().trim().optional();
const email = z.string().trim().email();
const newPassword = z.string().min(6);

export const registerSchema = z.object({
  name: requiredText,
  surname: optionalText,
  birthDate: optionalText,
  email,
  password: newPassword,
  address: optionalText,
});

export const loginSchema = z.object({
  email: requiredText,
  password: z.string().min(1),
});

export const googleSchema = z.object({
  accessToken: z.string().min(1),
});

export const profileSchema = z.object({
  name: requiredText,
  surname: optionalText,
  birthDate: optionalText,
  email,
  address: optionalText,
});

export const passwordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword,
});

export const notificationsSchema = z.object({
  notifyOrders: z.boolean(),
  notifyFundraisers: z.boolean(),
});

export const bookSchema = z.object({
  title: requiredText,
  author: requiredText,
  genre: z.string().min(1),
  fundraiser: z.string().min(1),
  price: z.coerce.number().int().min(1),
  plot: z.string().optional(),
});

export const orderSchema = z.object({
  bookId: z.coerce.number().int().positive(),
});

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const booksQuerySchema = z.object({
  userId: z.coerce.number().int().positive().optional(),
});
