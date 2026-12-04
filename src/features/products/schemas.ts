import { z } from "zod";

export const productPublishSchema = z.object({
  title: z
    .string()
    .min(3, "Title must be at least 3 characters")
    .max(120, "Title must be at most 120 characters"),
  description: z
    .string()
    .min(10, "Description must be at least 10 characters")
    .max(2000, "Description must be at most 2000 characters"),
  category: z.string().min(1, "Category is required"),
  brand: z.string().optional(),
  price: z.string().refine((val) => {
    const cleaned = val.replace(/[^0-9]/g, "");
    const num = parseInt(cleaned, 10);
    return !isNaN(num) && num > 0 && Number.isInteger(num);
  }, "Price must be a valid whole number greater than 0"),
  quantity: z.string().refine((val) => {
    const num = parseInt(val, 10);
    return !isNaN(num) && num >= 0 && Number.isInteger(num);
  }, "Stock quantity must be 0 or a positive whole number"),
});

export const productDraftSchema = z.object({
  title: z
    .string()
    .min(3, "Title must be at least 3 characters")
    .max(120, "Title must be at most 120 characters"),
  description: z.string().max(2000, "Description must be at most 2000 characters").optional(),
  category: z.string().optional(),
  brand: z.string().optional(),
  price: z
    .string()
    .optional()
    .refine((val) => {
      if (!val || val.trim() === "") return true;
      const cleaned = val.replace(/[^0-9]/g, "");
      const num = parseInt(cleaned, 10);
      return !isNaN(num) && num > 0 && Number.isInteger(num);
    }, "Price must be a valid whole number greater than 0"),
  quantity: z
    .string()
    .optional()
    .refine((val) => {
      if (!val || val.trim() === "") return true;
      const num = parseInt(val, 10);
      return !isNaN(num) && num >= 0 && Number.isInteger(num);
    }, "Stock quantity must be 0 or a positive whole number"),
});
