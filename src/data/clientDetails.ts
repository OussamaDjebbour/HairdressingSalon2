import { isValidPhone } from './bookings';

/**
 * The client's name and phone rules, as plain functions: the booking form (client page) checks
 * them without zod, which stays in the admin's bundle (src/data/schemas.ts wraps these).
 * Each returns null when valid, else the i18n key of the message (fields render it through t()).
 */
export interface ClientDetails {
  clientName: string;
  clientPhone: string;
}

export function clientNameError(value: string): string | null {
  const v = value.trim();
  if (v === '') return 'form.error.nameRequired';
  if (v.length < 2 || v.length > 80) return 'form.error.nameLength';
  return null;
}

export function mobilePhoneError(value: string): string | null {
  if (value.trim() === '') return 'form.error.phoneRequired';
  if (!isValidPhone(value)) return 'form.error.phone';
  return null;
}

export const clientDetailErrors: { [K in keyof ClientDetails]: (v: string) => string | null } = {
  clientName: clientNameError,
  clientPhone: mobilePhoneError,
};
