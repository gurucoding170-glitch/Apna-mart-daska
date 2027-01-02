import type { Product } from './products';

export const RATE_PER_KG = 310; // PostEx: Karachi 1 kg Rs 305 tak
const PACKING_G = 100;

// Andaza (grams). Sheet ke weight_g column mein likha wazan is se pehle liya jata hai.
export function productWeight(p: Product): number {
  const sheet = Number((p as Product & { weight_g?: string }).weight_g);
  if (sheet > 0) return sheet;
  const n = p.name.toLowerCase();
  const size = n.match(/([\d.]+)\s*(ml|liter)/);
  if (size && /cola|sprite|7 up|pepsi|dew|sting|roar/.test(n)) {
    const ml = Number(size[1]) * (size[2] === 'liter' ? 1000 : 1);
    return Math.round((ml + 40) * 1.04) * (ml <= 500 ? 12 : 6); // drinks pack mein
  }
  if (/ginseng/.test(n)) return 6000;
  if (/booster/.test(n)) return 4000;
  if (/nescaf.*240/.test(n)) return 270;
  if (/sachet|toothbrush|scrub|scrubber|candy paste/.test(n)) return 100;
  if (/shampoo|dishwash liquid|paste tub/.test(n)) return 500;
  if (/detergent|washing powder/.test(n)) return 1000;
  if (/toothpaste|tooth paste|cream|soap|dishwash/.test(n) && !/biscuit/.test(n)) return 200;
  if (/lays .*12|noodles/.test(n)) return 500;
  if (/crisps|chips|kurkure|puffs/.test(n)) return 150;
  return 600; // biscuits, candies, chocolate ke box
}

export const CITY = 'Daska City';
export const OUTSIDE = 'Daska se bahar / village';
export const SAME_DAY_EXTRA = 200;

// Daska city: order ke hisaab se flat rate. Bahar: wazan ke hisaab se courier.
export function deliveryCharge(items: { product: Product; quantity: number }[], area: string, sameDay = false) {
  if (!items.length || !area) return 0;
  if (area === CITY) {
    const sub = items.reduce((t, i) => t + i.product.price * i.quantity, 0);
    return (sub >= 5000 ? 0 : sub >= 2000 ? 50 : 100) + (sameDay ? SAME_DAY_EXTRA : 0);
  }
  const grams = items.reduce((g, i) => g + productWeight(i.product) * i.quantity, 0) + PACKING_G;
  return Math.ceil(grams / 1000) * RATE_PER_KG;
}
