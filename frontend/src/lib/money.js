const aud = new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD" });
export const formatCents = (cents) => aud.format(cents / 100); // -1234 -> "-$12.34"