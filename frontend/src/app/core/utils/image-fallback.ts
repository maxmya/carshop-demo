export class ImageHelper {
  // Beautiful dark-themed vector SVG data URIs that render in 0ms without external dependencies
  static readonly VEHICLE_PORSCHE = `data:image/svg+xml;utf8,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0f172a" />
          <stop offset="50%" stop-color="#1e293b" />
          <stop offset="100%" stop-color="#020617" />
        </linearGradient>
        <linearGradient id="carPaint" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#2563eb" />
          <stop offset="50%" stop-color="#38bdf8" />
          <stop offset="100%" stop-color="#1d4ed8" />
        </linearGradient>
        <linearGradient id="glow" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.3" />
          <stop offset="100%" stop-color="#38bdf8" stop-opacity="0" />
        </linearGradient>
      </defs>
      <rect width="800" height="500" fill="url(#bg)" />
      <ellipse cx="400" cy="380" rx="350" ry="40" fill="url(#glow)" />
      <!-- Car silhouette -->
      <path d="M 120 340 C 130 310, 180 290, 240 280 C 310 240, 420 200, 560 210 C 640 215, 700 260, 740 310 C 750 330, 730 350, 700 350 L 140 350 C 125 350, 115 345, 120 340 Z" fill="url(#carPaint)" />
      <!-- Roof & Cabin -->
      <path d="M 300 270 C 360 215, 460 210, 560 215 C 530 250, 450 265, 300 270 Z" fill="#0b1329" />
      <!-- Spoiler -->
      <path d="M 110 280 L 190 275 L 180 260 L 100 265 Z" fill="#38bdf8" />
      <!-- Wheels -->
      <circle cx="230" cy="350" r="48" fill="#090d16" stroke="#475569" stroke-width="8" />
      <circle cx="230" cy="350" r="28" fill="#1e293b" stroke="#38bdf8" stroke-width="4" />
      <circle cx="630" cy="350" r="48" fill="#090d16" stroke="#475569" stroke-width="8" />
      <circle cx="630" cy="350" r="28" fill="#1e293b" stroke="#38bdf8" stroke-width="4" />
      <!-- Headlights -->
      <polygon points="710,310 745,315 725,325" fill="#38bdf8" />
      <!-- Badging text -->
      <text x="50" y="70" fill="#38bdf8" font-family="system-ui, sans-serif" font-size="20" font-weight="800" letter-spacing="4">APEX MOTORSPORT</text>
      <text x="50" y="110" fill="#ffffff" font-family="system-ui, sans-serif" font-size="34" font-weight="900">PORSCHE 911 GT3 RS</text>
      <text x="50" y="140" fill="#94a3b8" font-family="system-ui, sans-serif" font-size="14" font-weight="600" letter-spacing="2">4.0L FLAT-6 • 518 HP • TRACK WEISSACH SPEC</text>
    </svg>
  `)}`;

  static readonly VEHICLE_BMW = `data:image/svg+xml;utf8,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0f172a" />
          <stop offset="50%" stop-color="#1e1b4b" />
          <stop offset="100%" stop-color="#020617" />
        </linearGradient>
        <linearGradient id="bmwPaint" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#3b82f6" />
          <stop offset="50%" stop-color="#60a5fa" />
          <stop offset="100%" stop-color="#1d4ed8" />
        </linearGradient>
      </defs>
      <rect width="800" height="500" fill="url(#bg)" />
      <!-- Silhouette -->
      <path d="M 130 340 C 145 300, 200 280, 260 275 C 330 230, 450 205, 570 215 C 650 220, 710 265, 735 315 C 745 335, 725 350, 690 350 L 150 350 Z" fill="url(#bmwPaint)" />
      <!-- Cabin -->
      <path d="M 310 265 C 370 220, 480 215, 570 220 C 540 250, 460 260, 310 265 Z" fill="#090d16" />
      <!-- Wheels -->
      <circle cx="240" cy="350" r="48" fill="#090d16" stroke="#475569" stroke-width="8" />
      <circle cx="240" cy="350" r="28" fill="#1e293b" stroke="#60a5fa" stroke-width="4" />
      <circle cx="620" cy="350" r="48" fill="#090d16" stroke="#475569" stroke-width="8" />
      <circle cx="620" cy="350" r="28" fill="#1e293b" stroke="#60a5fa" stroke-width="4" />
      <text x="50" y="70" fill="#60a5fa" font-family="system-ui, sans-serif" font-size="20" font-weight="800" letter-spacing="4">BMW M PERFORMANCE</text>
      <text x="50" y="110" fill="#ffffff" font-family="system-ui, sans-serif" font-size="34" font-weight="900">BMW M4 COMPETITION</text>
      <text x="50" y="140" fill="#94a3b8" font-family="system-ui, sans-serif" font-size="14" font-weight="600" letter-spacing="2">3.0L TWIN-TURBO • 503 HP • M XDRIVE</text>
    </svg>
  `)}`;

  static readonly VEHICLE_MUSTANG = `data:image/svg+xml;utf8,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0f172a" />
          <stop offset="50%" stop-color="#31101e" />
          <stop offset="100%" stop-color="#020617" />
        </linearGradient>
        <linearGradient id="mustangPaint" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#e11d48" />
          <stop offset="50%" stop-color="#fb7185" />
          <stop offset="100%" stop-color="#be123c" />
        </linearGradient>
      </defs>
      <rect width="800" height="500" fill="url(#bg)" />
      <!-- Silhouette -->
      <path d="M 120 340 C 140 295, 200 280, 265 270 C 340 230, 460 210, 580 220 C 660 225, 715 270, 740 320 L 140 350 Z" fill="url(#mustangPaint)" />
      <path d="M 310 260 C 370 220, 480 215, 575 225 C 545 250, 460 255, 310 260 Z" fill="#090d16" />
      <circle cx="235" cy="350" r="48" fill="#090d16" stroke="#475569" stroke-width="8" />
      <circle cx="235" cy="350" r="28" fill="#1e293b" stroke="#f43f5e" stroke-width="4" />
      <circle cx="625" cy="350" r="48" fill="#090d16" stroke="#475569" stroke-width="8" />
      <circle cx="625" cy="350" r="28" fill="#1e293b" stroke="#f43f5e" stroke-width="4" />
      <text x="50" y="70" fill="#fb7185" font-family="system-ui, sans-serif" font-size="20" font-weight="800" letter-spacing="4">FORD PERFORMANCE</text>
      <text x="50" y="110" fill="#ffffff" font-family="system-ui, sans-serif" font-size="34" font-weight="900">MUSTANG DARK HORSE</text>
      <text x="50" y="140" fill="#94a3b8" font-family="system-ui, sans-serif" font-size="14" font-weight="600" letter-spacing="2">5.0L COYOTE V8 • 500 HP • TREMEC 6-SPEED</text>
    </svg>
  `)}`;

  static readonly PART_BRAKES = `data:image/svg+xml;utf8,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0f172a" />
          <stop offset="100%" stop-color="#020617" />
        </linearGradient>
      </defs>
      <rect width="800" height="500" fill="url(#bg)" />
      <!-- Brake Disc -->
      <circle cx="400" cy="280" r="140" fill="#1e293b" stroke="#475569" stroke-width="12" />
      <circle cx="400" cy="280" r="80" fill="#0f172a" stroke="#64748b" stroke-width="6" />
      <!-- Drilled slots -->
      <circle cx="340" cy="240" r="4" fill="#94a3b8" />
      <circle cx="370" cy="220" r="4" fill="#94a3b8" />
      <circle cx="410" cy="210" r="4" fill="#94a3b8" />
      <circle cx="450" cy="220" r="4" fill="#94a3b8" />
      <circle cx="480" cy="250" r="4" fill="#94a3b8" />
      <!-- Caliper -->
      <path d="M 280 200 C 310 160, 420 150, 490 180 L 470 230 C 420 200, 340 210, 300 240 Z" fill="#dc2626" stroke="#ef4444" stroke-width="4" />
      <text x="340" y="190" fill="#ffffff" font-family="system-ui, sans-serif" font-size="16" font-weight="900" letter-spacing="3">brembo</text>
      <text x="50" y="70" fill="#ef4444" font-family="system-ui, sans-serif" font-size="20" font-weight="800" letter-spacing="4">HIGH PERFORMANCE BRAKING</text>
      <text x="50" y="110" fill="#ffffff" font-family="system-ui, sans-serif" font-size="34" font-weight="900">BREMBO GT CARBON CERAMIC</text>
      <text x="50" y="140" fill="#94a3b8" font-family="system-ui, sans-serif" font-size="14" font-weight="600" letter-spacing="2">6-PISTON MONOBLOC • 400MM ROTOR</text>
    </svg>
  `)}`;

  static readonly PART_EXHAUST = `data:image/svg+xml;utf8,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0f172a" />
          <stop offset="100%" stop-color="#020617" />
        </linearGradient>
        <linearGradient id="titanium" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#6366f1" />
          <stop offset="50%" stop-color="#a855f7" />
          <stop offset="100%" stop-color="#38bdf8" />
        </linearGradient>
      </defs>
      <rect width="800" height="500" fill="url(#bg)" />
      <!-- Muffler & Pipes -->
      <rect x="250" y="240" width="300" height="110" rx="40" fill="#1e293b" stroke="#475569" stroke-width="6" />
      <path d="M 280 290 L 150 290 L 130 250" fill="none" stroke="#64748b" stroke-width="24" stroke-linecap="round" />
      <path d="M 520 290 L 650 290 L 680 260" fill="none" stroke="url(#titanium)" stroke-width="28" stroke-linecap="round" />
      <text x="50" y="70" fill="#a855f7" font-family="system-ui, sans-serif" font-size="20" font-weight="800" letter-spacing="4">RACE EXHAUST SYSTEMS</text>
      <text x="50" y="110" fill="#ffffff" font-family="system-ui, sans-serif" font-size="34" font-weight="900">AKRAPOVIČ TITANIUM EVOLUTION</text>
      <text x="50" y="140" fill="#94a3b8" font-family="system-ui, sans-serif" font-size="14" font-weight="600" letter-spacing="2">GRADE-5 TITANIUM • DUAL VALVES • +15.2 HP</text>
    </svg>
  `)}`;

  static readonly PART_WHEELS = `data:image/svg+xml;utf8,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0f172a" />
          <stop offset="100%" stop-color="#020617" />
        </linearGradient>
      </defs>
      <rect width="800" height="500" fill="url(#bg)" />
      <!-- Rim -->
      <circle cx="400" cy="270" r="140" fill="#0f172a" stroke="#06b6d4" stroke-width="12" />
      <circle cx="400" cy="270" r="120" fill="#1e293b" />
      <!-- Spokes -->
      <line x1="400" y1="150" x2="400" y2="390" stroke="#64748b" stroke-width="14" />
      <line x1="280" y1="270" x2="520" y2="270" stroke="#64748b" stroke-width="14" />
      <line x1="315" y1="185" x2="485" y2="355" stroke="#64748b" stroke-width="14" />
      <line x1="315" y1="355" x2="485" y2="185" stroke="#64748b" stroke-width="14" />
      <circle cx="400" cy="270" r="35" fill="#090d16" stroke="#06b6d4" stroke-width="4" />
      <text x="50" y="70" fill="#06b6d4" font-family="system-ui, sans-serif" font-size="20" font-weight="800" letter-spacing="4">LIGHTWEIGHT FORGED WHEELS</text>
      <text x="50" y="110" fill="#ffffff" font-family="system-ui, sans-serif" font-size="34" font-weight="900">BBS FI-R MONOBLOC</text>
      <text x="50" y="140" fill="#94a3b8" font-family="system-ui, sans-serif" font-size="14" font-weight="600" letter-spacing="2">AEROSPACE FORGED ALLOY • 7.9 KG • 20 INCH</text>
    </svg>
  `)}`;

  static readonly PART_TIRES = `data:image/svg+xml;utf8,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0f172a" />
          <stop offset="100%" stop-color="#020617" />
        </linearGradient>
      </defs>
      <rect width="800" height="500" fill="url(#bg)" />
      <!-- Tire Outer -->
      <circle cx="400" cy="270" r="145" fill="#0f172a" stroke="#1e293b" stroke-width="26" />
      <circle cx="400" cy="270" r="100" fill="#020617" stroke="#3b82f6" stroke-width="6" />
      <!-- Tread Patterns -->
      <path d="M 370 140 L 380 155 M 420 140 L 430 155 M 370 385 L 380 400" stroke="#475569" stroke-width="6" />
      <text x="50" y="70" fill="#3b82f6" font-family="system-ui, sans-serif" font-size="20" font-weight="800" letter-spacing="4">COMPETITION MOTORSPORT TIRES</text>
      <text x="50" y="110" fill="#ffffff" font-family="system-ui, sans-serif" font-size="34" font-weight="900">MICHELIN PILOT SPORT CUP 2 R</text>
      <text x="50" y="140" fill="#94a3b8" font-family="system-ui, sans-serif" font-size="14" font-weight="600" letter-spacing="2">SEMI-SLICK • TRACK COMPOUND • ULTRA GRIP</text>
    </svg>
  `)}`;

  static readonly PART_SEAT = `data:image/svg+xml;utf8,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0f172a" />
          <stop offset="100%" stop-color="#020617" />
        </linearGradient>
      </defs>
      <rect width="800" height="500" fill="url(#bg)" />
      <!-- Seat Contour -->
      <path d="M 350 160 C 370 150, 430 150, 450 160 L 440 270 L 480 340 C 470 370, 330 370, 320 340 L 360 270 Z" fill="#1e293b" stroke="#64748b" stroke-width="6" />
      <!-- Harness Slots -->
      <ellipse cx="380" cy="200" rx="14" ry="7" fill="#020617" stroke="#38bdf8" stroke-width="2" />
      <ellipse cx="420" cy="200" rx="14" ry="7" fill="#020617" stroke="#38bdf8" stroke-width="2" />
      <text x="50" y="70" fill="#38bdf8" font-family="system-ui, sans-serif" font-size="20" font-weight="800" letter-spacing="4">RACING INTERIOR & SAFETY</text>
      <text x="50" y="110" fill="#ffffff" font-family="system-ui, sans-serif" font-size="34" font-weight="900">RECARO PODIUM CARBON BUCKET</text>
      <text x="50" y="140" fill="#94a3b8" font-family="system-ui, sans-serif" font-size="14" font-weight="600" letter-spacing="2">FIA CERTIFIED • CARBON-KEVLAR SHELL • 4.3 KG</text>
    </svg>
  `)}`;

  static readonly PART_OIL = `data:image/svg+xml;utf8,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0f172a" />
          <stop offset="100%" stop-color="#020617" />
        </linearGradient>
      </defs>
      <rect width="800" height="500" fill="url(#bg)" />
      <!-- Oil Bottle -->
      <path d="M 360 200 L 440 200 L 460 360 L 340 360 Z" fill="#1e293b" stroke="#eab308" stroke-width="8" />
      <rect x="380" y="165" width="40" height="35" rx="4" fill="#ca8a04" />
      <rect x="365" y="240" width="70" height="70" fill="#0f172a" />
      <text x="375" y="280" fill="#eab308" font-family="system-ui, sans-serif" font-size="18" font-weight="900">300V</text>
      <text x="50" y="70" fill="#eab308" font-family="system-ui, sans-serif" font-size="20" font-weight="800" letter-spacing="4">MOTORSPORT FLUIDS & MAINTENANCE</text>
      <text x="50" y="110" fill="#ffffff" font-family="system-ui, sans-serif" font-size="34" font-weight="900">MOTUL 300V 5W-40 SYNTHETIC</text>
      <text x="50" y="140" fill="#94a3b8" font-family="system-ui, sans-serif" font-size="14" font-weight="600" letter-spacing="2">100% SYNTHETIC ESTER CORE • 5 LITERS</text>
    </svg>
  `)}`;

  static getFallbackImage(skuOrName?: string, categoryName?: string): string {
    const key = (skuOrName || '').toUpperCase();
    const cat = (categoryName || '').toUpperCase();

    if (key.includes('P911') || key.includes('PORSCHE')) return this.VEHICLE_PORSCHE;
    if (key.includes('M4') || key.includes('BMW')) return this.VEHICLE_BMW;
    if (key.includes('FORD') || key.includes('MUSTANG')) return this.VEHICLE_MUSTANG;
    if (key.includes('BRM') || key.includes('BRAKE') || key.includes('BREMBO')) return this.PART_BRAKES;
    if (key.includes('AKR') || key.includes('EXHAUST') || key.includes('TITAN')) return this.PART_EXHAUST;
    if (key.includes('BBS') || key.includes('WHL') || key.includes('WHEEL')) return this.PART_WHEELS;
    if (key.includes('MCH') || key.includes('TIRE') || key.includes('MICHELIN')) return this.PART_TIRES;
    if (key.includes('REC') || key.includes('SEAT') || key.includes('RECARO')) return this.PART_SEAT;
    if (key.includes('MOT') || key.includes('OIL') || key.includes('MOTUL')) return this.PART_OIL;

    if (cat.includes('VEHICLE')) return this.VEHICLE_PORSCHE;
    if (cat.includes('PERF')) return this.PART_BRAKES;
    if (cat.includes('WHEEL')) return this.PART_WHEELS;
    if (cat.includes('INT') || cat.includes('ELEC')) return this.PART_SEAT;
    if (cat.includes('MAINT') || cat.includes('FLUID')) return this.PART_OIL;

    return this.VEHICLE_PORSCHE;
  }
}
