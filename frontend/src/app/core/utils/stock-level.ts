export type StockLevel = 'out' | 'low' | 'ok';

/** How a stock count reads on the admin dashboard. */
export function stockLevel(quantity: number | null | undefined, lowAt = 5): StockLevel {
  const qty = quantity ?? 0;
  if (qty <= 0) {
    return 'out';
  }
  return qty <= lowAt ? 'low' : 'ok';
}

/** Arabic label for a stock level, as shown in the RTL dashboard. */
export function stockLevelLabel(level: StockLevel): string {
  switch (level) {
    case 'out':
      return 'نفد من المخزون';
    case 'low':
      return 'مخزون منخفض';
    default:
      return 'متوفر';
  }
}

/** English label for a stock level. */
export function stockLabel(level: StockLevel): string {
  switch (level) {
    case 'out':
      return 'Out of stock';
    case 'low':
      return 'Low stock';
    default:
      return 'In stock';
  }
}
