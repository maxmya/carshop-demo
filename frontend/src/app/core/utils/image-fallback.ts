export class ImageHelper {
  // Beautiful zero-latency dark-themed vector SVGs tailored for auto parts and engine oils

  static readonly PART_OIL = `data:image/svg+xml;utf8,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" width="600" height="400">
      <defs>
        <linearGradient id="bg_oil" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0b1118" />
          <stop offset="100%" stop-color="#161f2c" />
        </linearGradient>
        <linearGradient id="oilGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#fbbf24" />
          <stop offset="100%" stop-color="#d97706" />
        </linearGradient>
      </defs>
      <rect width="600" height="400" fill="url(#bg_oil)" />
      <ellipse cx="300" cy="340" rx="180" ry="25" fill="#000000" opacity="0.6" />
      <!-- Bottle Body -->
      <path d="M 230 160 L 370 160 L 390 320 C 390 335, 375 345, 355 345 L 245 345 C 225 345, 210 335, 210 320 Z" fill="#1e293b" stroke="#334155" stroke-width="4" />
      <!-- Bottle Handle -->
      <path d="M 230 180 C 190 200, 190 270, 230 290" fill="none" stroke="#334155" stroke-width="12" stroke-linecap="round" />
      <!-- Cap -->
      <rect x="280" y="115" width="40" height="45" rx="6" fill="url(#oilGold)" />
      <!-- Level Indicator -->
      <line x1="375" y1="180" x2="375" y2="310" stroke="#f59e0b" stroke-width="4" stroke-linecap="round" />
      <!-- Label -->
      <rect x="235" y="200" width="130" height="110" rx="8" fill="#0f172a" stroke="url(#oilGold)" stroke-width="2" />
      <text x="300" y="245" fill="#f59e0b" font-family="'Cairo', sans-serif" font-size="22" font-weight="900" text-anchor="middle">SYNTHETIC</text>
      <text x="300" y="280" fill="#ffffff" font-family="'Cairo', sans-serif" font-size="28" font-weight="900" text-anchor="middle">OIL</text>
      <!-- Egyptian Shop Badge -->
      <rect x="30" y="30" width="160" height="32" rx="16" fill="rgba(245,158,11,0.15)" stroke="#f59e0b" stroke-width="1" />
      <text x="110" y="52" fill="#f59e0b" font-family="'Cairo', sans-serif" font-size="14" font-weight="700" text-anchor="middle">زيوت محركات أصلية</text>
    </svg>
  `)}`;

  static readonly PART_BRAKES = `data:image/svg+xml;utf8,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" width="600" height="400">
      <defs>
        <linearGradient id="bg_brake" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0b1118" />
          <stop offset="100%" stop-color="#1b2432" />
        </linearGradient>
        <linearGradient id="caliperRed" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#ef4444" />
          <stop offset="100%" stop-color="#b91c1c" />
        </linearGradient>
      </defs>
      <rect width="600" height="400" fill="url(#bg_brake)" />
      <!-- Rotor Disc -->
      <circle cx="300" cy="210" r="130" fill="#334155" stroke="#64748b" stroke-width="6" />
      <circle cx="300" cy="210" r="105" fill="#1e293b" stroke="#475569" stroke-width="3" stroke-dasharray="8 6" />
      <circle cx="300" cy="210" r="45" fill="#0f172a" stroke="#64748b" stroke-width="4" />
      <!-- Lug Holes -->
      <circle cx="280" cy="190" r="8" fill="#475569" />
      <circle cx="320" cy="190" r="8" fill="#475569" />
      <circle cx="330" cy="225" r="8" fill="#475569" />
      <circle cx="300" cy="245" r="8" fill="#475569" />
      <circle cx="270" cy="225" r="8" fill="#475569" />
      <!-- Caliper -->
      <path d="M 200 130 C 230 90, 370 90, 400 130 L 380 180 C 350 150, 250 150, 220 180 Z" fill="url(#caliperRed)" stroke="#7f1d1d" stroke-width="3" />
      <rect x="30" y="30" width="160" height="32" rx="16" fill="rgba(239,68,68,0.15)" stroke="#ef4444" stroke-width="1" />
      <text x="110" y="52" fill="#ef4444" font-family="'Cairo', sans-serif" font-size="14" font-weight="700" text-anchor="middle">منظومة الفرامل</text>
    </svg>
  `)}`;

  static readonly PART_FILTER = `data:image/svg+xml;utf8,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" width="600" height="400">
      <defs>
        <linearGradient id="bg_flt" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0b1118" />
          <stop offset="100%" stop-color="#16202c" />
        </linearGradient>
      </defs>
      <rect width="600" height="400" fill="url(#bg_flt)" />
      <!-- Oil Filter Canister -->
      <rect x="230" y="140" width="140" height="170" rx="20" fill="#0284c7" stroke="#38bdf8" stroke-width="4" />
      <!-- Grip flutes -->
      <line x1="250" y1="170" x2="250" y2="280" stroke="#0369a1" stroke-width="6" />
      <line x1="280" y1="170" x2="280" y2="280" stroke="#0369a1" stroke-width="6" />
      <line x1="310" y1="170" x2="310" y2="280" stroke="#0369a1" stroke-width="6" />
      <line x1="340" y1="170" x2="340" y2="280" stroke="#0369a1" stroke-width="6" />
      <!-- Top Thread Plate -->
      <ellipse cx="300" cy="140" rx="70" ry="20" fill="#0f172a" stroke="#38bdf8" stroke-width="4" />
      <circle cx="300" cy="140" r="22" fill="#38bdf8" />
      <rect x="30" y="30" width="160" height="32" rx="16" fill="rgba(56,189,248,0.15)" stroke="#38bdf8" stroke-width="1" />
      <text x="110" y="52" fill="#38bdf8" font-family="'Cairo', sans-serif" font-size="14" font-weight="700" text-anchor="middle">فلاتر أصلية</text>
    </svg>
  `)}`;

  static readonly PART_SUSPENSION = `data:image/svg+xml;utf8,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" width="600" height="400">
      <rect width="600" height="400" fill="#0b1118" />
      <!-- Shock Strut -->
      <rect x="290" y="80" width="20" height="240" fill="#94a3b8" />
      <!-- Coil Spring -->
      <path d="M 260 130 Q 340 145 260 160 Q 340 175 260 190 Q 340 205 260 220 Q 340 235 260 250 Q 340 265 260 280" fill="none" stroke="#f59e0b" stroke-width="14" stroke-linecap="round" />
      <!-- Bushing eyes -->
      <circle cx="300" cy="80" r="18" fill="#1e293b" stroke="#64748b" stroke-width="6" />
      <circle cx="300" cy="320" r="18" fill="#1e293b" stroke="#64748b" stroke-width="6" />
      <rect x="30" y="30" width="160" height="32" rx="16" fill="rgba(245,158,11,0.15)" stroke="#f59e0b" stroke-width="1" />
      <text x="110" y="52" fill="#f59e0b" font-family="'Cairo', sans-serif" font-size="14" font-weight="700" text-anchor="middle">مساعدين وعفشة</text>
    </svg>
  `)}`;

  static readonly PART_BATTERY = `data:image/svg+xml;utf8,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" width="600" height="400">
      <rect width="600" height="400" fill="#0b1118" />
      <!-- Battery Case -->
      <rect x="200" y="140" width="200" height="150" rx="12" fill="#1e293b" stroke="#334155" stroke-width="4" />
      <!-- Terminals -->
      <rect x="230" y="115" width="25" height="25" rx="4" fill="#ef4444" />
      <text x="242" y="133" fill="#ffffff" font-size="16" font-weight="900" text-anchor="middle">+</text>
      <rect x="345" y="115" width="25" height="25" rx="4" fill="#38bdf8" />
      <text x="357" y="133" fill="#ffffff" font-size="16" font-weight="900" text-anchor="middle">-</text>
      <!-- Front Badge -->
      <circle cx="300" cy="215" r="30" fill="#0f172a" stroke="#f59e0b" stroke-width="3" />
      <text x="300" y="222" fill="#f59e0b" font-size="20" font-weight="900" text-anchor="middle">12V</text>
      <rect x="30" y="30" width="160" height="32" rx="16" fill="rgba(245,158,11,0.15)" stroke="#f59e0b" stroke-width="1" />
      <text x="110" y="52" fill="#f59e0b" font-family="'Cairo', sans-serif" font-size="14" font-weight="700" text-anchor="middle">بطاريات وكهرباء</text>
    </svg>
  `)}`;

  static getFallbackImage(partNumberOrName?: string, categoryName?: string, isOil?: boolean): string {
    if (isOil) return this.PART_OIL;

    const key = (partNumberOrName || '').toUpperCase();
    const cat = (categoryName || '').toUpperCase();

    if (key.includes('OIL') || key.includes('MOTUL') || key.includes('MOBIL') || key.includes('SHELL') || key.includes('TOTAL') || key.includes('CASTROL') || key.includes('LIQUI')) {
      return this.PART_OIL;
    }
    if (key.includes('BRAKE') || key.includes('PAD') || key.includes('DISC') || key.includes('BREMBO') || key.includes('FERODO') || cat.includes('فرامل') || cat.includes('BRAKE')) {
      return this.PART_BRAKES;
    }
    if (key.includes('FILTER') || key.includes('FLT') || key.includes('MANN') || cat.includes('فلتر') || cat.includes('FILTER')) {
      return this.PART_FILTER;
    }
    if (key.includes('SHOCK') || key.includes('STRUT') || key.includes('SUSP') || key.includes('KYB') || cat.includes('مساعد') || cat.includes('عفشة')) {
      return this.PART_SUSPENSION;
    }
    if (key.includes('BATTERY') || key.includes('VAR') || key.includes('BOSCH') || key.includes('SPARK') || cat.includes('بطار') || cat.includes('كهرب')) {
      return this.PART_BATTERY;
    }

    if (cat.includes('زيوت') || cat.includes('شحوم')) return this.PART_OIL;
    if (cat.includes('فرامل')) return this.PART_BRAKES;
    if (cat.includes('فلاتر')) return this.PART_FILTER;

    return this.PART_OIL;
  }
}
