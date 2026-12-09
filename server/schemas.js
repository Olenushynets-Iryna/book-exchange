import { z } from "zod";

export const bookSchema = z.object({
  title: z.string().trim().min(1),
  author: z.string().trim().min(1),
  genre: z.string().min(1),
  fundraiser: z.string().min(1),
  price: z.coerce.number().int().min(1),
  plot: z.string().optional(),
});
