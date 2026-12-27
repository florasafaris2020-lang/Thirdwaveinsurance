"""Apply the hero vehicle gallery to src/App.jsx (temporary helper)."""
from pathlib import Path

APP = Path("src/App.jsx")

GALLERY = """const heroVehicles = [
  { type: 'car', label: 'Motor vehicle' },
  { type: 'van', label: 'Motor van' },
  { type: 'motorcycle', label: 'Motor cycle' },
  { type: 'tuktuk', label: 'Tuk-tuk' },
  { type: 'lorry', label: 'Lorry' },
];

const vehicleArt = {
  car: (
    <g>
      <path d="M10 47 L16 35 Q18 31 24 31 L42 31 L53 17 Q56 14 61 14 L73 14 Q79 14 83 18 L94 31 L103 34 Q111 36 111 43 L111 47 Z" fill="#e6f4ee" />
      <path d="M47 31 L57 19 L66 19 L66 31 Z" fill="#bfe3d6" />
      <path d="M70 19 L79 19 L88 31 L70 31 Z" fill="#bfe3d6" />
      <circle cx={33} cy={47} r={9} fill="var(--navy)" />
      <circle cx={33} cy={47} r={3.6} fill="#e6f4ee" />
      <circle cx={90} cy={47} r={9} fill="var(--navy)" />
      <circle cx={90} cy={47} r={3.6} fill="#e6f4ee" />
    </g>
  ),
  van: (
    <g>
      <path d="M12 47 V22 Q12 16 18 16 L78 16 Q84 16 88 20 L104 36 Q110 38 110 44 V47 Z" fill="#e6f4ee" />
      <path d="M20 24 H44 V34 H20 Z" fill="#bfe3d6" />
      <path d="M50 24 H72 V34 H50 Z" fill="#bfe3d6" />
      <path d="M78 22 L96 36 H78 Z" fill="#bfe3d6" />
      <circle cx={34} cy={47} r={9} fill="var(--navy)" />
      <circle cx={34} cy={47} r={3.6} fill="#e6f4ee" />
      <circle cx={90} cy={47} r={9} fill="var(--navy)" />
      <circle cx={90} cy={47} r={3.6} fill="#e6f4ee" />
    </g>
  ),
  motorcycle: (
    <g>
      <circle cx={27} cy={44} r={11} fill="none" stroke="currentColor" strokeWidth="3" />
      <circle cx={27} cy={44} r={3.2} fill="currentColor" stroke="none" />
      <circle cx={93} cy={44} r={11} fill="none" stroke="currentColor" strokeWidth="3" />
      <circle cx={93} cy={44} r={3.2} fill="currentColor" stroke="none" />
      <path d="M27 44 L45 27 H72 L82 23 L93 44" fill="none" />
      <path d="M45 27 L54 40" fill="none" />
      <path d="M54 36 H72 L76 44 H56 Z" fill="#bfe3d6" />
      <path d="M40 27 Q40 21 48 21 H60 Q64 21 64 27 Z" fill="var(--navy)" stroke="none" />
      <path d="M62 27 Q64 19 72 19 H82 Q86 19 88 24 L85 30 H65 Z" fill="#bfe3d6" />
      <path d="M82 23 L93 44" fill="none" />
      <path d="M81 23 L86 15 H98" fill="none" />
    </g>
  ),
  tuktuk: (
    <g>
      <path d="M22 46 V28 Q22 10 40 10 H70 Q82 10 88 18 L100 34 Q104 37 104 42 L96 42 Q92 33 84 22 Q82 20 78 20 H38 V46 Z" fill="#e6f4ee" />
      <path d="M86 21 H90 L100 36 H94 Z" fill="#bfe3d6" />
      <path d="M38 46 H82" fill="none" />
      <path d="M46 46 V36 Q46 33 49 33 H55 Q58 33 58 36 V46 Z" fill="#bfe3d6" />
      <path d="M66 46 V36 Q66 33 69 33 H75 Q78 33 78 36 V46 Z" fill="#bfe3d6" />
      <path d="M62 20 V46" fill="none" strokeWidth="1.8" />
      <circle cx={40} cy={46} r={10} fill="var(--navy)" />
      <circle cx={40} cy={46} r={4} fill="#e6f4ee" />
      <circle cx={90} cy={48} r={8} fill="var(--navy)" />
      <circle cx={90} cy={48} r={3} fill="#e6f4ee" />
    </g>
  ),
  lorry: (
    <g>
      <rect x={8} y={16} width={56} height={28} rx={3} fill="#e6f4ee" />
      <path d="M20 16 V44 M32 16 V44 M44 16 V44" fill="none" strokeWidth="1.4" opacity=".35" />
      <path d="M68 44 V24 Q68 20 72 20 H88 Q92 20 94 24 L102 34 H108 Q110 34 110 38 V44 Z" fill="#e6f4ee" />
      <path d="M74 24 H88 L96 34 H74 Z" fill="#bfe3d6" />
      <circle cx={24} cy={47} r={9} fill="var(--navy)" />
      <circle cx={24} cy={47} r={3.6} fill="#e6f4ee" />
      <circle cx={54} cy={47} r={9} fill="var(--navy)" />
      <circle cx={54} cy={47} r={3.6} fill="#e6f4ee" />
      <circle cx={94} cy={47} r={9} fill="var(--navy)" />
      <circle cx={94} cy={47} r={3.6} fill="#e6f4ee" />
    </g>
  ),
};
"""

COMPONENT = """function VehicleArt({ type }) {
  return (
    <svg viewBox="0 0 120 62" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {vehicleArt[type]}
    </svg>
  );
}

"""

OLD_HERO = """              <div className="hero-card">
                <div className="hero-card-top"><span className="live-dot" /> Live comparison <Icon name="shield" size={22} /></div>
                <strong>Cover with confidence.</strong>
                <p>Your details stay in the application. Quotes update as you enter your vehicle information.</p>
                <div className="hero-card-lines"><span /><span /><span /></div>
                <div className="hero-card-footer"><Icon name="lock" size={15} /> Secure application <span>KES</span></div>
              </div>
              <div className="hero-float float-one"><Icon name="truck" size={19} /><span>Commercial</span></div>
              <div className="hero-float float-two"><Icon name="car" size={19} /><span>Private</span></div>
"""

NEW_HERO = """              <div className="hero-gallery">
                <div className="hero-gallery-grid">
                  {heroVehicles.map((vehicle) => (
                    <div className="hero-vehicle" key={vehicle.type}>
                      <VehicleArt type={vehicle.type} />
                      <span>{vehicle.label}</span>
                    </div>
                  ))}
                </div>
              </div>
"""


def main():
    src = APP.read_text(encoding="utf-8")
    if "const heroVehicles = [" in src:
        print("src/App.jsx already has the hero gallery")
        return
    start = src.index("  spark: [")
    end = src.index("} ;\n", start) + len("} ;\n")
    src = src[:end] + "\n" + GALLERY + src[end:]
    marker = "function CursorIcon("
    assert src.count(marker) == 1
    src = src.replace(marker, COMPONENT + marker, 1)
    assert src.count(OLD_HERO) == 1, "hero card block not found once"
    src = src.replace(OLD_HERO, NEW_HERO)
    APP.write_text(src, encoding="utf-8")
    print("patched src/App.jsx")


main()
