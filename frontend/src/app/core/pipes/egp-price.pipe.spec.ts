import { EgpPricePipe } from './egp-price.pipe';

describe('EgpPricePipe', () => {
  const pipe = new EgpPricePipe();

  it('shows a dash for a missing price', () => {
    expect(pipe.transform(null)).toBe('—');
    expect(pipe.transform(undefined)).toBe('—');
  });

  it('formats English prices with the EGP code and two decimals', () => {
    const text = pipe.transform(1200, 'en');
    expect(text).toContain('EGP');
    expect(text).toContain('1,200.00');
  });

  it('formats Arabic prices with Arabic digits', () => {
    expect(pipe.transform(1200)).toMatch(/[٠-٩]/);
  });
});
