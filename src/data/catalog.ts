export type CategoryId =
  | 'all'
  | 'tablets'
  | 'syrups'
  | 'otc'
  | 'surgical'
  | 'diabetes'
  | 'devices'
  | 'drops'
  | 'baby'
  | 'supplements'
  | 'ayurvedic'
  | 'daily';

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  hindiNote: string;
  image?: string;
}

export interface DepartmentCardMeta {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  categoryFilter?: CategoryId;
  isRx?: boolean;
}

export interface ProductItem {
  id: string;
  name: string;
  brand: string;
  category: Exclude<CategoryId, 'all'>;
  categoryLabel: string;
  packSize: string;
  mrpNote: string;
  summary: string;
  image?: string;
  featured?: boolean;
  prescriptionNote?: string;
}

export const STORE_CONFIG = {
  name: 'Madaan Medicose',
  city: 'Kashipur',
  region: 'Kashipur, Udham Singh Nagar, Uttarakhand 244713',
  landmark: 'Near Main Market Road, Kashipur',
  phoneDisplay: '+91 99270 76609',
  phoneRaw: '919927076609',
  openHour: 8.5, // 8:30 AM IST
  closeHour: 22, // 10:00 PM IST
  hoursDisplay: '8:30 AM – 10:00 PM',
  rxUploadUrl:
    'https://wa.me/919927076609?text=Hi%20Madaan%20Medicose%2C%20I%20want%20to%20upload%20my%20prescription.',
};

export const STORE_IMAGES = {
  hero: '/src/assets/images/hero_pharmacy_interior_1797187855569.jpg',
  tablets: '/src/assets/images/cat_medicines_tablets_1797187856482.jpg',
  syrups: '/src/assets/images/cat_syrups_liquids_1797187856337.jpg',
  otc: '/src/assets/images/cat_otc_pain_relief_1797216846381.jpg',
  surgical: '/src/assets/images/cat_surgical_firstaid_1797187856367.jpg',
  diabetes: '/src/assets/images/cat_diabetes_care_1797216845322.jpg',
  devices: '/src/assets/images/cat_bp_monitor_1797216845069.jpg',
  drops: '/src/assets/images/cat_eye_ear_drops_1797216845135.jpg',
  baby: '/src/assets/images/cat_baby_wellness_1797187857548.jpg',
  supplements: '/src/assets/images/cat_supplements_vitamins_1797216846141.jpg',
  ayurvedic: '/src/assets/images/cat_ayurvedic_herbal_1797187857082.jpg',
  daily: '/src/assets/images/cat_personal_hygiene_1797216846860.jpg',
};

export const CATEGORY_IMAGE_MAP: Record<Exclude<CategoryId, 'all'>, string> = {
  tablets: STORE_IMAGES.tablets,
  syrups: STORE_IMAGES.syrups,
  otc: STORE_IMAGES.otc,
  surgical: STORE_IMAGES.surgical,
  diabetes: STORE_IMAGES.diabetes,
  devices: STORE_IMAGES.devices,
  drops: STORE_IMAGES.drops,
  baby: STORE_IMAGES.baby,
  supplements: STORE_IMAGES.supplements,
  ayurvedic: STORE_IMAGES.ayurvedic,
  daily: STORE_IMAGES.daily,
};

export const STORE_DEPARTMENTS: DepartmentCardMeta[] = [
  {
    id: 'rx',
    title: 'Prescription Medicines',
    subtitle: "Upload your doctor's slip",
    image: STORE_IMAGES.hero,
    isRx: true,
  },
  {
    id: 'dept-tablets',
    title: 'Tablets & Capsules',
    subtitle: 'All major brands',
    image: STORE_IMAGES.tablets,
    categoryFilter: 'tablets',
  },
  {
    id: 'dept-syrups',
    title: 'Syrups & Liquids',
    subtitle: 'Cough, cold & more',
    image: STORE_IMAGES.syrups,
    categoryFilter: 'syrups',
  },
  {
    id: 'dept-firstaid',
    title: 'First Aid',
    subtitle: 'Bandages & antiseptics',
    image: STORE_IMAGES.surgical,
    categoryFilter: 'surgical',
  },
  {
    id: 'dept-diabetes',
    title: 'Diabetes Care',
    subtitle: 'Insulin & strips',
    image: STORE_IMAGES.diabetes,
    categoryFilter: 'diabetes',
  },
  {
    id: 'dept-bp',
    title: 'BP Monitors',
    subtitle: 'Digital & manual',
    image: STORE_IMAGES.devices,
    categoryFilter: 'devices',
  },
  {
    id: 'dept-supplements',
    title: 'Supplements',
    subtitle: 'Vitamins & proteins',
    image: STORE_IMAGES.supplements,
    categoryFilter: 'supplements',
  },
  {
    id: 'dept-drops',
    title: 'Eye & Ear Drops',
    subtitle: 'Complete range',
    image: STORE_IMAGES.drops,
    categoryFilter: 'drops',
  },
  {
    id: 'dept-personal',
    title: 'Personal Care',
    subtitle: 'Skin & hygiene',
    image: STORE_IMAGES.daily,
    categoryFilter: 'daily',
  },
];

export const CATEGORIES: CategoryMeta[] = [
  { id: 'all', label: 'All Products', hindiNote: 'Sabhi categories' },
  {
    id: 'tablets',
    label: 'Tablets & Capsules',
    hindiNote: 'Fever, pain & prescription tablets',
    image: STORE_IMAGES.tablets,
  },
  {
    id: 'syrups',
    label: 'Syrups & Liquids',
    hindiNote: 'Cough, cold & digestive liquids',
    image: STORE_IMAGES.syrups,
  },
  {
    id: 'otc',
    label: 'OTC',
    hindiNote: 'Pain relief gels & antiseptics',
    image: STORE_IMAGES.otc,
  },
  {
    id: 'surgical',
    label: 'First Aid & Surgical',
    hindiNote: 'Bandages, gloves & dressing care',
    image: STORE_IMAGES.surgical,
  },
  {
    id: 'diabetes',
    label: 'Diabetes Care',
    hindiNote: 'Insulin, glucometers & test strips',
    image: STORE_IMAGES.diabetes,
  },
  {
    id: 'devices',
    label: 'BP Monitors',
    hindiNote: 'Digital & manual monitors',
    image: STORE_IMAGES.devices,
  },
  {
    id: 'drops',
    label: 'Eye & Ear Drops',
    hindiNote: 'Lubricating & sterile drops',
    image: STORE_IMAGES.drops,
  },
  {
    id: 'baby',
    label: 'Baby Care',
    hindiNote: 'Diapers, lotions & gentle hygiene',
    image: STORE_IMAGES.baby,
  },
  {
    id: 'supplements',
    label: 'Supplements',
    hindiNote: 'Daily vitamins & proteins',
    image: STORE_IMAGES.supplements,
  },
  {
    id: 'ayurvedic',
    label: 'Ayurvedic',
    hindiNote: 'Traditional herbal formulations',
    image: STORE_IMAGES.ayurvedic,
  },
  {
    id: 'daily',
    label: 'Personal Care',
    hindiNote: 'Skin, soaps & hygiene essentials',
    image: STORE_IMAGES.daily,
  },
];

export const PRODUCTS: ProductItem[] = [
  {
    id: 'crocin-500',
    name: 'Crocin 500mg',
    brand: 'GSK',
    category: 'tablets',
    categoryLabel: 'Tablets',
    packSize: 'Strip of 15 Tablets',
    mrpNote: 'Verified Batch Stock',
    summary: 'Paracetamol IP 500mg tablets for fever and mild everyday body ache.',
    image: '/src/assets/images/prod_crocin_500_1797217136996.jpg',
    featured: true,
  },
  {
    id: 'dolo-650',
    name: 'Dolo 650',
    brand: 'Micro Labs',
    category: 'tablets',
    categoryLabel: 'Tablets',
    packSize: 'Strip of 15 Tablets',
    mrpNote: 'Verified Batch Stock',
    summary: 'Trusted paracetamol 650mg formulation for high fever and headache relief.',
    image: '/src/assets/images/prod_dolo_650_1797217136779.jpg',
    featured: true,
  },
  {
    id: 'combiflam',
    name: 'Combiflam',
    brand: 'Sanofi',
    category: 'tablets',
    categoryLabel: 'Tablets',
    packSize: 'Strip of 20 Tablets',
    mrpNote: 'Verified Batch Stock',
    summary: 'Ibuprofen and Paracetamol combination tablet for joint, tooth, and muscle pain.',
    image: '/src/assets/images/prod_combiflam_1797217369015.jpg',
  },
  {
    id: 'azithral-500',
    name: 'Azithral 500',
    brand: 'Alembic',
    category: 'tablets',
    categoryLabel: 'Tablets',
    packSize: 'Strip of 5 Tablets',
    mrpNote: 'Rx Dispensed',
    prescriptionNote: 'Prescription required at counter',
    summary: 'Azithromycin 500mg antibiotic tablets dispensed strictly against valid doctor prescription.',
  },
  {
    id: 'benadryl-syrup',
    name: 'Benadryl Cough Syrup',
    brand: 'Johnson & Johnson',
    category: 'syrups',
    categoryLabel: 'Syrups',
    packSize: '150 ml Bottle',
    mrpNote: 'Verified Batch Stock',
    summary: 'Fast-acting cough formula for dry cough, throat irritation, and seasonal congestion.',
    image: '/src/assets/images/prod_benadryl_1797217369402.jpg',
  },
  {
    id: 'ascoril-ls',
    name: 'Ascoril LS',
    brand: 'Glenmark',
    category: 'syrups',
    categoryLabel: 'Syrups',
    packSize: '100 ml Bottle',
    mrpNote: 'Rx / Pharmacist Advice',
    summary: 'Expectorant syrup formulation for productive cough and bronchial congestion.',
  },
  {
    id: 'betadine-antiseptic',
    name: 'Betadine Antiseptic',
    brand: 'Win-Medicare',
    category: 'otc',
    categoryLabel: 'OTC',
    packSize: '100 ml Solution',
    mrpNote: 'In Stock',
    summary: 'Povidone-iodine antiseptic solution for minor cuts, scrapes, and wound hygiene.',
    image: '/src/assets/images/prod_betadine_antiseptic_1797217137776.jpg',
    featured: true,
  },
  {
    id: 'volini-gel',
    name: 'Volini Pain Relief',
    brand: 'Sun Pharma',
    category: 'otc',
    categoryLabel: 'OTC',
    packSize: '75 g Gel Tube',
    mrpNote: 'In Stock',
    summary: 'Fast-absorbing topical analgesic gel for sprains, backache, and knee stiffness.',
    image: '/src/assets/images/prod_volini_gel_1797217137779.jpg',
    featured: true,
  },
  {
    id: 'crepe-bandage',
    name: 'Crepe Bandage',
    brand: 'Romsons / Verified',
    category: 'surgical',
    categoryLabel: 'Surgical',
    packSize: '7.5 cm × 4 m Roll',
    mrpNote: 'Sterile Pack',
    summary: 'Breathable elastic cotton support bandage for sprains, swelling, and joint compression.',
    image: STORE_IMAGES.surgical,
  },
  {
    id: 'surgical-gloves',
    name: 'Surgical Gloves',
    brand: 'Sterile Grade',
    category: 'surgical',
    categoryLabel: 'Surgical',
    packSize: 'Box / Pair Pack',
    mrpNote: 'Sterile Pack',
    summary: 'Powder-free latex examination and sterile surgical gloves in standard clinical sizes.',
  },
  {
    id: 'pampers-diapers',
    name: 'Pampers Diapers',
    brand: 'P&G',
    category: 'baby',
    categoryLabel: 'Baby Care',
    packSize: 'S / M / L / XL Packs',
    mrpNote: 'All Sizes Stocked',
    summary: 'Soft breathable baby pants designed for overnight dryness and gentle skin comfort.',
    image: '/src/assets/images/prod_pampers_1797217368298.jpg',
  },
  {
    id: 'johnson-baby-lotion',
    name: 'Johnson Baby Lotion',
    brand: 'Johnson & Johnson',
    category: 'baby',
    categoryLabel: 'Baby Care',
    packSize: '200 ml Bottle',
    mrpNote: 'Fresh Stock',
    summary: 'Mild pH-balanced moisturizing baby lotion with gentle coconut oil nourishment.',
  },
  {
    id: 'revital-h',
    name: 'Revital H',
    brand: 'Sun Pharma',
    category: 'supplements',
    categoryLabel: 'Supplements',
    packSize: 'Bottle of 30 Capsules',
    mrpNote: 'Fresh Stock',
    summary: 'Daily multivitamin with natural ginseng and essential minerals for energy and stamina.',
    image: '/src/assets/images/prod_revital_h_1797217137419.jpg',
    featured: true,
  },
  {
    id: 'zincovit',
    name: 'Zincovit Tablets',
    brand: 'Apex Laboratories',
    category: 'supplements',
    categoryLabel: 'Supplements',
    packSize: 'Strip of 15 Tablets',
    mrpNote: 'Fresh Stock',
    summary: 'Multivitamin, multimineral, and grape seed extract supplement for daily nutritional support.',
    image: '/src/assets/images/prod_zincovit_1797217368841.jpg',
  },
  {
    id: 'dabur-chyawanprash',
    name: 'Dabur Chyawanprash',
    brand: 'Dabur',
    category: 'ayurvedic',
    categoryLabel: 'Ayurvedic',
    packSize: '500 g / 1 kg Jar',
    mrpNote: 'Fresh Stock',
    summary: 'Traditional Ayurvedic formulation enriched with Amla and over 40 herbs for seasonal immunity.',
    image: '/src/assets/images/prod_dabur_chyawanprash_1797217136283.jpg',
    featured: true,
  },
  {
    id: 'himalaya-liv52',
    name: 'Himalaya Liv.52',
    brand: 'Himalaya Wellness',
    category: 'ayurvedic',
    categoryLabel: 'Ayurvedic',
    packSize: 'Bottle of 100 Tablets',
    mrpNote: 'Fresh Stock',
    summary: 'Herbal hepatoprotective formulation supporting healthy digestion and daily liver care.',
    image: '/src/assets/images/prod_liv52_1797217367634.jpg',
  },
  {
    id: 'dettol-soap',
    name: 'Dettol Soap',
    brand: 'Reckitt',
    category: 'daily',
    categoryLabel: 'Personal Care',
    packSize: '125 g Value Pack',
    mrpNote: 'In Stock',
    summary: 'Original antibacterial bathing bar for reliable everyday family skin hygiene.',
    image: '/src/assets/images/prod_dettol_soap_1797217368168.jpg',
  },
  {
    id: 'hand-sanitizer',
    name: 'Hand Sanitizer',
    brand: 'Dettol / Lifebuoy',
    category: 'daily',
    categoryLabel: 'Personal Care',
    packSize: '200 ml / 500 ml Pump',
    mrpNote: 'In Stock',
    summary: 'Alcohol-based instant hand sanitizer gel for travel, clinic visits, and home safety.',
  },
  {
    id: 'accu-chek-strips',
    name: 'Accu-Chek Active Strips',
    brand: 'Roche Diabetes Care',
    category: 'diabetes',
    categoryLabel: 'Diabetes Care',
    packSize: 'Box of 50 Test Strips',
    mrpNote: 'Cold-Controlled Stock',
    summary: 'Accurate blood glucose monitoring test strips compatible with Accu-Chek Active meters.',
    image: STORE_IMAGES.diabetes,
  },
  {
    id: 'insulin-pen-care',
    name: 'Insulin & Pen Needles',
    brand: 'Novo Nordisk / BD',
    category: 'diabetes',
    categoryLabel: 'Diabetes Care',
    packSize: 'Cold-Chain Stocked',
    mrpNote: 'Rx Dispensed',
    prescriptionNote: 'Dispensed with valid prescription · Ice-pack available',
    summary: 'Refrigerated insulin cartridges, vials, and ultra-fine disposable pen needles.',
  },
  {
    id: 'omron-bp-monitor',
    name: 'Omron Digital BP Monitor',
    brand: 'Omron Healthcare',
    category: 'devices',
    categoryLabel: 'BP Monitors',
    packSize: 'HEM-7120 Automatic Unit',
    mrpNote: 'Warranty Sealed',
    summary: 'Fully automatic upper-arm blood pressure monitor with cuff wrap guide and irregular heartbeat detection.',
    image: STORE_IMAGES.devices,
  },
  {
    id: 'refresh-tears-drops',
    name: 'Refresh Tears Eye Drops',
    brand: 'Allergan',
    category: 'drops',
    categoryLabel: 'Eye & Ear Drops',
    packSize: '10 ml Sterile Dropper',
    mrpNote: 'In Stock',
    summary: 'Lubricating carboxymethylcellulose eye drops for dryness, irritation, and screen fatigue.',
    image: STORE_IMAGES.drops,
  },
  {
    id: 'ciplox-drops',
    name: 'Ciplox Eye / Ear Drops',
    brand: 'Cipla',
    category: 'drops',
    categoryLabel: 'Eye & Ear Drops',
    packSize: '10 ml Sterile Solution',
    mrpNote: 'Rx Dispensed',
    prescriptionNote: 'Prescription required at counter',
    summary: 'Broad-spectrum ciprofloxacin ophthalmic and otic solution for bacterial eye or ear infections.',
  },
];
