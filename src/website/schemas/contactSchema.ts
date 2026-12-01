import { z } from "zod";

export const contactSchema = z.object({
  firstName: z.string().trim().min(1, "Please enter your first name."),
  lastName: z.string().trim().min(1, "Please enter your last name."),
  phone: z.string().trim().min(1, "Please enter your phone number."),
  email: z
    .string()
    .trim()
    .min(1, "Please enter your email address.")
    .email("Please enter a valid email address."),
  //   message: z.string().trim().min(1, "Please enter your message."),
  consent: z
    .boolean()
    .refine(
      (value) => value === true,
      "Please authorize communication consent to continue.",
    ),
});

export type ContactFormData = z.infer<typeof contactSchema>;
