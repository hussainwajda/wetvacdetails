export interface ServiceDetail {
  slug: string;
  num: string;
  name: string;
  shortDescription: string;
  heroImage: string;
  gallery: string[];
  eyebrow: string;
  intro: string;
  longDescription: string;
  duration: string;
  idealFor: string;
  priceNote: string;
  highlights: string[];
  process: string[];
  outcomes: string[];
}

export const services: ServiceDetail[] = [
  {
    slug: "exterior-wash-dry",
    num: "01",
    name: "Exterior Wash & Dry",
    shortDescription: "Full hand wash, wheel clean, windows, blow dry.",
    heroImage: "https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&w=1600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1552930294-6b595f4c2974?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1603386329225-868f9b1ee6c9?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
    ],
    eyebrow: "Mobile Wash",
    intro: "A careful exterior reset for vehicles that need a clean, glossy finish without a shop visit.",
    longDescription: "Our exterior wash uses safe hand-wash methods, wheel cleaning, glass finishing, and controlled drying to reduce water spots and leave the vehicle crisp from every angle.",
    duration: "1 to 2 hours depending on vehicle size",
    idealFor: "Maintenance clients, daily drivers, and quick refresh appointments",
    priceNote: "Quoted by vehicle size and condition",
    highlights: ["Mobile service at your location", "Wheels, tires, glass, and paint cleaned", "Careful drying for a spotless finish"],
    process: ["Pre-rinse and wheel clean", "Foam wash and hand contact wash", "Dry, glass clean, tire dressing, and final check"],
    outcomes: ["Fresh exterior gloss", "Cleaner wheels and glass", "A better baseline for maintenance"],
  },
  {
    slug: "interior-detail",
    num: "02",
    name: "Interior Detail",
    shortDescription: "Vacuum, wipe-down, treatment, and odor elimination.",
    heroImage: "https://images.unsplash.com/photo-1502161254066-6c74afbf07aa?auto=format&fit=crop&w=1600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?auto=format&fit=crop&w=1200&q=80",
    ],
    eyebrow: "Cabin Reset",
    intro: "Deep interior cleaning for cabins that need to feel fresh, organized, and cared for again.",
    longDescription: "We clean high-touch surfaces, vents, carpets, seats, mats, glass, and trim with products selected for the material. The goal is a clean cabin without greasy residue.",
    duration: "2 to 5 hours depending on condition",
    idealFor: "Family cars, commuter vehicles, and seasonal resets",
    priceNote: "Quoted by soil level, vehicle size, and stain treatment needs",
    highlights: ["Deep vacuum and blowout", "Leather, fabric, plastic, and glass cleaning", "Odor source reduction"],
    process: ["Remove debris and vacuum", "Clean surfaces and tight areas", "Finish glass, mats, trim, and final inspection"],
    outcomes: ["Cleaner surfaces", "Fresher cabin scent", "A more comfortable daily drive"],
  },
  {
    slug: "full-detail-package",
    num: "03",
    name: "Full Detail Package",
    shortDescription: "Complete interior plus exterior mobile detail.",
    heroImage: "https://images.unsplash.com/photo-1493238792000-8113da705763?auto=format&fit=crop&w=1600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1485291571150-772bcfc10da5?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1549924231-f129b911e442?auto=format&fit=crop&w=1200&q=80",
    ],
    eyebrow: "Complete Reset",
    intro: "The full Drip N Drop experience for drivers who want the whole vehicle transformed.",
    longDescription: "This package combines exterior cleaning, interior detailing, glass, wheels, trim, and final protection options into one mobile appointment.",
    duration: "4 to 8 hours depending on package scope",
    idealFor: "First-time clients, resale prep, seasonal details, and neglected vehicles",
    priceNote: "Tiered packages available by vehicle size and condition",
    highlights: ["Interior and exterior handled together", "Strong before-and-after impact", "Mobile convenience"],
    process: ["Assess the vehicle and confirm scope", "Detail interior and exterior systems", "Final finish check and handoff"],
    outcomes: ["Cleaner cabin", "Sharper exterior finish", "Vehicle that feels fully reset"],
  },
  {
    slug: "ceramic-coating",
    num: "04",
    name: "Ceramic Coating",
    shortDescription: "Hydrophobic protection with long-lasting gloss.",
    heroImage: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1542282088-fe8426682b8f?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=1200&q=80",
    ],
    eyebrow: "Gloss + Protection",
    intro: "Durable hydrophobic protection for owners who want easier washing and a slick finish.",
    longDescription: "Ceramic coating adds a protective layer after proper cleaning and prep. It improves water behavior, boosts gloss, and helps the finish stay cleaner between washes.",
    duration: "One day or more depending on prep",
    idealFor: "Daily drivers, new vehicles, and vehicles receiving paint prep",
    priceNote: "Custom quote based on size and prep work",
    highlights: ["Hydrophobic water behavior", "Added UV and grime resistance", "Deep, slick gloss"],
    process: ["Wash and decontaminate", "Prep paint surfaces", "Apply coating and inspect cure"],
    outcomes: ["Easier maintenance", "Longer-lasting clean look", "Better gloss and protection"],
  },
  {
    slug: "paint-decontamination",
    num: "05",
    name: "Paint Decontamination",
    shortDescription: "Iron remover, clay bar, and surface prep for a factory-fresh feel.",
    heroImage: "https://images.unsplash.com/photo-1489824904134-891ab64532f1?auto=format&fit=crop&w=1600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1553440569-bcc63803a83d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1494905998402-395d579af36f?auto=format&fit=crop&w=1200&q=80",
    ],
    eyebrow: "Surface Reset",
    intro: "A focused exterior prep service that strips bonded contamination and restores a slick, clean paint feel.",
    longDescription: "Paint decontamination removes iron particles, road film, and bonded contaminants that normal washing cannot touch. It is ideal before protection, coating, or any serious gloss-focused detail.",
    duration: "2 to 4 hours depending on contamination level",
    idealFor: "Vehicles with rough paint, rail dust, brake dust fallout, or dull gloss",
    priceNote: "Quoted by vehicle size and contamination level",
    highlights: ["Iron remover treatment", "Clay bar surface refinement", "Strong prep step before protection"],
    process: ["Wash and inspect paint", "Apply iron remover and rinse clean", "Clay bar, final wash, and surface check"],
    outcomes: ["Smoother paint", "Cleaner gloss", "Better protection bonding"],
  },
  {
    slug: "tire-trim-restore",
    num: "06",
    name: "Tire & Trim Restore",
    shortDescription: "Deep-clean tires, high-shine dressing, and faded trim restored to black.",
    heroImage: "https://images.unsplash.com/photo-1504215680853-026ed2a45def?auto=format&fit=crop&w=1600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1507136566006-cfc505b114fc?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1504215680853-026ed2a45def?auto=format&fit=crop&w=1200&q=80",
    ],
    eyebrow: "Finishing Touch",
    intro: "A sharp finishing service for tires and exterior trim that makes the whole vehicle look newer.",
    longDescription: "We deep-clean tire sidewalls, remove old sling and grime, treat exterior plastics, and finish trim with a dark, clean look that complements a freshly detailed paint finish.",
    duration: "1 to 2 hours depending on trim coverage",
    idealFor: "Faded plastic trim, neglected tires, and vehicles needing a sharper final look",
    priceNote: "Available standalone or as an add-on",
    highlights: ["Tire sidewall deep clean", "Trim darkening treatment", "Clean, dressed finish without greasy buildup"],
    process: ["Degrease tires and trim", "Brush and rinse buildup", "Apply dressing or trim restorer and final wipe"],
    outcomes: ["Darker trim", "Cleaner tires", "More complete exterior presentation"],
  },
  {
    slug: "engine-bay-detail",
    num: "07",
    name: "Engine Bay Detail",
    shortDescription: "Safe degreasing and detailing under the hood.",
    heroImage: "https://images.unsplash.com/photo-1487754180451-c456f719a1fc?auto=format&fit=crop&w=1600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1487754180451-c456f719a1fc?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=1200&q=80",
    ],
    eyebrow: "Under Hood",
    intro: "A careful engine bay clean for owners who want the hidden areas handled with the same attention.",
    longDescription: "Our engine bay detail uses controlled cleaning, safe degreasing, careful agitation, and a dressed finish where appropriate. It is built to clean where it counts without careless soaking.",
    duration: "1 to 3 hours depending on condition",
    idealFor: "Maintenance-minded owners, resale prep, and visibly dusty engine bays",
    priceNote: "Quoted after condition check",
    highlights: ["Controlled degreasing", "Detail brushes for tight areas", "Clean dressed finish"],
    process: ["Inspect and protect sensitive areas", "Degrease and agitate safely", "Wipe down, dry, dress, and inspect"],
    outcomes: ["Cleaner under-hood presentation", "Reduced grime buildup", "Better resale impression"],
  },
  {
    slug: "suv-truck-packages",
    num: "08",
    name: "SUV / Truck Packages",
    shortDescription: "All services scaled for larger vehicles with the same quality standard.",
    heroImage: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1549924231-f129b911e442?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1493238792000-8113da705763?auto=format&fit=crop&w=1200&q=80",
    ],
    eyebrow: "Large Vehicle Care",
    intro: "Detailing packages sized for SUVs, trucks, vans, and larger daily drivers.",
    longDescription: "Larger vehicles need more time, more product, and a systematic process. These packages scale our interior, exterior, and protection services for bigger platforms without lowering the standard.",
    duration: "Varies by service package and vehicle size",
    idealFor: "SUVs, trucks, vans, work vehicles, and family haulers",
    priceNote: "Quoted by size, condition, and selected service",
    highlights: ["Interior and exterior options", "Scaled product and time allocation", "Mobile service at your location"],
    process: ["Confirm vehicle size and package", "Detail according to selected service", "Final inspection for larger panels and cargo areas"],
    outcomes: ["Consistent quality on larger vehicles", "Cleaner cabins and bigger panels", "A finish scaled to the vehicle"],
  },
];

export const servicesBySlug = Object.fromEntries(
  services.map((service) => [service.slug, service]),
) as Record<string, ServiceDetail>;
