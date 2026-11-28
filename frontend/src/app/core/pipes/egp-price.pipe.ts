import { Pipe, PipeTransform } from '@angular/core';

/**
 * Formats a price in Egyptian pounds for the storefront.
 * Arabic (default): "١٬٢٠٠٫٠٠ ج.م.‏"; English: "EGP 1,200.00".
 */
@Pipe({ name: 'egpPrice', standalone: true })
export class EgpPricePipe implements PipeTransform {
  transform(value: number | null | undefined, locale: 'ar' | 'en' = 'ar'): string {
    if (value === null || value === undefined || Number.isNaN(value)) {
      return '—';
    }
    return new Intl.NumberFormat(locale === 'ar' ? 'ar-EG' : 'en-EG', {
      style: 'currency',
      currency: 'EGP',
      minimumFractionDigits: 2,
    }).format(value);
  }
}
