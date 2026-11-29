export const REGEX = {
  NAME: /^[a-zA-Z\s.'-]{2,60}$/,
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  PHONE: /^(\+?\d{1,3}[\s-]?)?\d{10,13}$/,
  COUPON: /^[A-Z0-9_-]{3,20}$/,
  SLUG: /^[A-Z0-9]+(?:-[A-Z0-9]+)*$/,
  HEX_COLOR: /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/,
  SKU: /^[A-Z0-9_-]{2,32}$/i,
  URL: /^(https?:\/\/[^\s]+|\/[^\s]*)$/i,
  PORT: /^\d{2,5}$/,
};

export function validateField(value, pattern, message) {
  const str = String(value ?? "").trim();
  if (!pattern.test(str)) return message;
  return "";
}
