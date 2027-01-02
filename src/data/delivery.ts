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

export const deliveryCharge = (items: { product: Product; quantity: number }[]) =>
  items.length
    ? Math.ceil((items.reduce((g, i) => g + productWeight(i.product) * i.quantity, 0) + PACKING_G) / 1000) * RATE_PER_KG
    : 0;
