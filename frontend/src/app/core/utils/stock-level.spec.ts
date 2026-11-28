import { stockLevel, stockLevelLabel } from './stock-level';

describe('stockLevel', () => {
  it('reads zero, negative and missing stock as out', () => {
    expect(stockLevel(0)).toBe('out');
    expect(stockLevel(-2)).toBe('out');
    expect(stockLevel(undefined)).toBe('out');
  });

  it('reads stock at or under the threshold as low', () => {
    expect(stockLevel(5)).toBe('low');
    expect(stockLevel(3, 2)).toBe('ok');
  });

  it('labels each level in Arabic', () => {
    expect(stockLevelLabel('low')).toBe('مخزون منخفض');
  });
});
