import { z } from "zod";

/** Схема форми (поле телефону — з маскою). */
export const formSchema = z.object({
  name: z.string().trim().min(2, "Вкажіть ім'я").max(60),
  phone: z.string().regex(/^\+380 \(\d{2}\) \d{3} \d{2} \d{2}$/, "Формат +380 (XX) XXX XX XX"),
  email: z.email("Невірний email"),
  comment: z.string().max(300, "До 300 символів"),
});
export type FormValues = z.infer<typeof formSchema>;

/** Серверна схема: телефон нормалізований, час — epoch ms. */
export const bookSchema = z.object({
  serviceIds: z.array(z.string()).min(1).max(8),
  masterId: z.string().min(1),
  start: z.number().int(),
  name: z.string().trim().min(2).max(60),
  phone: z.string().regex(/^\+380\d{9}$/),
  email: z.email(),
  comment: z.string().max(300).default(""),
  website: z.string().max(0).optional(), // honeypot
});

export function maskPhone(raw: string) {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("380")) d = d.slice(3); else if (d.startsWith("0")) d = d.slice(1);
  d = d.slice(0, 9);
  let o = "+380";
  if (d.length) o += " (" + d.slice(0, 2);
  if (d.length >= 2) o += ")";
  if (d.length > 2) o += " " + d.slice(2, 5);
  if (d.length > 5) o += " " + d.slice(5, 7);
  if (d.length > 7) o += " " + d.slice(7, 9);
  return o;
}
export const normalizePhone = (masked: string) => "+" + masked.replace(/\D/g, "");
