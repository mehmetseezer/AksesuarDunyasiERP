import { z } from 'zod';

/**
 * Türkiye telefon numarası formatı için Zod şeması
 */
export const phoneSchema = z.string()
  .transform(val => val.replace(/\D/g, ''))
  .refine(val => /^(05|5)([0-9]{9})$/.test(val), {
    message: "Geçersiz telefon numarası formatı (Örn: 05xx xxx xx xx)",
  });

/**
 * Manuel kontrol için yardımcı fonksiyon (Zod kullanarak)
 */
export function validatePhone(phone: string): boolean {
  return phoneSchema.safeParse(phone).success;
}

/**
 * Telefon numarasını formatlar: 0 (5xx) xxx xx xx
 */
export function formatPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  
  if (digits.length === 10) {
    return `0 (${digits.slice(0, 3)}) ${digits.slice(3, 6)} ${digits.slice(6, 8)} ${digits.slice(8, 10)}`;
  } else if (digits.length === 11) {
    return `${digits.slice(0, 1)} (${digits.slice(1, 4)}) ${digits.slice(4, 7)} ${digits.slice(7, 9)} ${digits.slice(9, 11)}`;
  }
  
  return phone;
}
