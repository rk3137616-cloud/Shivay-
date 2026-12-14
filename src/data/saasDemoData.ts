export type MedCategory =
  | 'Tablets & Capsules'
  | 'Cardiac & BP'
  | 'Diabetes Care'
  | 'Syrups & Liquids'
  | 'Surgical & First Aid'
  | 'Medical Devices'
  | 'Supplements'
  | 'Eye & Ear Drops'
  | 'Baby Care';

export interface MedicineItem {
  id: string;
  name: string;
  genericSalt: string;
  brand: string;
  category: MedCategory;
  batchNo: string;
  expiryDate: string; // YYYY-MM
  stock: number;
  minStock: number;
  purchaseRate: number;
  mrp: number;
  saleRate: number;
  gstPercent: 0 | 5 | 12 | 18;
  supplier: string;
  rack: string;
  isChronic: boolean;
}

export type LeadStatus = 'new' | 'contacted' | 'converted' | 'lost';
export type LeadSource = 'WhatsApp' | 'Walk-in' | 'Phone' | 'Website';

export interface CustomerLead {
  id: string;
  name: string;
  phone: string;
  source: LeadSource;
  status: LeadStatus;
  requestedItems: string;
  notes: string;
  createdAt: string;
}

export type RefillStatus = 'pending' | 'reminded' | 'dispensed';

export interface RefillMedicine {
  medicineId: string;
  name: string;
  qty: number;
}

export interface RefillReminder {
  id: string;
  patientName: string;
  phone: string;
  condition: string;
  medicines: RefillMedicine[];
  dueDate: string; // YYYY-MM-DD
  daysDelta: number; // < 0 overdue, 0 today, > 0 upcoming
  status: RefillStatus;
  lastRemindedAt?: string;
}

export type PaymentMode = 'UPI' | 'Cash' | 'Card' | 'Credit';

export interface BillLineItem {
  medicineId: string;
  name: string;
  batchNo: string;
  qty: number;
  rate: number;
  gstPercent: number;
  total: number;
}

export interface BillRecord {
  id: string;
  billNo: string;
  createdAt: string; // ISO string
  customerName: string;
  customerPhone: string;
  items: BillLineItem[];
  subtotal: number;
  discountPercent: number;
  discountAmount: number;
  gstTotal: number;
  grandTotal: number;
  paymentMode: PaymentMode;
  whatsappSent: boolean;
}

export type WhatsAppType = 'utility' | 'marketing';

export interface WhatsAppLog {
  id: string;
  type: WhatsAppType;
  recipientName: string;
  recipientPhone: string;
  templateName: string;
  messageBody: string;
  deliveryStatus: 'Delivered' | 'Read' | 'Sent';
  timestamp: string;
}

export const INITIAL_MEDICINES: MedicineItem[] = [
  {
    id: 'med-1',
    name: 'Telma 40 Tablet (15s)',
    genericSalt: 'Telmisartan 40 mg',
    brand: 'Glenmark',
    category: 'Cardiac & BP',
    batchNo: 'TLM40-882',
    expiryDate: '2027-08',
    stock: 64,
    minStock: 20,
    purchaseRate: 162,
    mrp: 224,
    saleRate: 202,
    gstPercent: 12,
    supplier: 'Shree Sai Pharma Haldwani',
    rack: 'A-12',
    isChronic: true,
  },
  {
    id: 'med-2',
    name: 'Glycomet-GP 2 Tablet (15s)',
    genericSalt: 'Glimepiride 2 mg + Metformin 500 mg SR',
    brand: 'USV',
    category: 'Diabetes Care',
    batchNo: 'GLP2-419',
    expiryDate: '2027-05',
    stock: 52,
    minStock: 20,
    purchaseRate: 148,
    mrp: 205,
    saleRate: 185,
    gstPercent: 12,
    supplier: 'Kumaon Medico Distributors',
    rack: 'B-04',
    isChronic: true,
  },
  {
    id: 'med-3',
    name: 'Pan-D Capsule PR (15s)',
    genericSalt: 'Pantoprazole 40 mg + Domperidone 30 mg',
    brand: 'Alkem',
    category: 'Tablets & Capsules',
    batchNo: 'PND-901',
    expiryDate: '2027-11',
    stock: 85,
    minStock: 25,
    purchaseRate: 145,
    mrp: 210,
    saleRate: 189,
    gstPercent: 12,
    supplier: 'Shree Sai Pharma Haldwani',
    rack: 'A-03',
    isChronic: false,
  },
  {
    id: 'med-4',
    name: 'Augmentin 625 Duo (10s)',
    genericSalt: 'Amoxycillin 500 mg + Clavulanic Acid 125 mg',
    brand: 'GSK',
    category: 'Tablets & Capsules',
    batchNo: 'AUG-554',
    expiryDate: '2027-02',
    stock: 14,
    minStock: 20,
    purchaseRate: 158,
    mrp: 223,
    saleRate: 205,
    gstPercent: 12,
    supplier: 'Rudrapur Pharma Hub',
    rack: 'A-08',
    isChronic: false,
  },
  {
    id: 'med-5',
    name: 'Dolo 650 Tablet (15s)',
    genericSalt: 'Paracetamol 650 mg',
    brand: 'Micro Labs',
    category: 'Tablets & Capsules',
    batchNo: 'DL6-120',
    expiryDate: '2028-01',
    stock: 140,
    minStock: 35,
    purchaseRate: 22,
    mrp: 34,
    saleRate: 32,
    gstPercent: 12,
    supplier: 'Kumaon Medico Distributors',
    rack: 'A-01',
    isChronic: false,
  },
  {
    id: 'med-6',
    name: 'Ecosprin AV 75 Capsule (15s)',
    genericSalt: 'Aspirin 75 mg + Atorvastatin 10 mg',
    brand: 'USV',
    category: 'Cardiac & BP',
    batchNo: 'ECO-337',
    expiryDate: '2027-01',
    stock: 42,
    minStock: 18,
    purchaseRate: 58,
    mrp: 86,
    saleRate: 78,
    gstPercent: 12,
    supplier: 'Shree Sai Pharma Haldwani',
    rack: 'A-14',
    isChronic: true,
  },
  {
    id: 'med-7',
    name: 'Thyronorm 50 mcg (120s)',
    genericSalt: 'Levothyroxine Sodium 50 mcg',
    brand: 'Abbott',
    category: 'Tablets & Capsules',
    batchNo: 'THY-712',
    expiryDate: '2027-06',
    stock: 28,
    minStock: 12,
    purchaseRate: 142,
    mrp: 192,
    saleRate: 175,
    gstPercent: 5,
    supplier: 'Rudrapur Pharma Hub',
    rack: 'B-09',
    isChronic: true,
  },
  {
    id: 'med-8',
    name: 'Benadryl Cough Formula (150 ml)',
    genericSalt: 'Diphenhydramine + Ammonium Chloride',
    brand: 'Johnson & Johnson',
    category: 'Syrups & Liquids',
    batchNo: 'BND-208',
    expiryDate: '2027-03',
    stock: 11,
    minStock: 15,
    purchaseRate: 98,
    mrp: 138,
    saleRate: 128,
    gstPercent: 12,
    supplier: 'Kumaon Medico Distributors',
    rack: 'C-02',
    isChronic: false,
  },
  {
    id: 'med-9',
    name: 'Accu-Chek Active Strips (50s)',
    genericSalt: 'Blood Glucose Test Strips',
    brand: 'Roche',
    category: 'Diabetes Care',
    batchNo: 'ACC-604',
    expiryDate: '2027-09',
    stock: 19,
    minStock: 10,
    purchaseRate: 790,
    mrp: 1049,
    saleRate: 945,
    gstPercent: 12,
    supplier: 'Uttarakhand Surgical Co.',
    rack: 'D-01',
    isChronic: true,
  },
  {
    id: 'med-10',
    name: 'Omron HEM-7120 BP Monitor',
    genericSalt: 'Automatic Digital Arm BP Instrument',
    brand: 'Omron',
    category: 'Medical Devices',
    batchNo: 'OMR-991',
    expiryDate: '2029-12',
    stock: 5,
    minStock: 3,
    purchaseRate: 1720,
    mrp: 2450,
    saleRate: 2150,
    gstPercent: 18,
    supplier: 'Uttarakhand Surgical Co.',
    rack: 'D-05',
    isChronic: false,
  },
  {
    id: 'med-11',
    name: 'Shelcal 500 Tablet (15s)',
    genericSalt: 'Calcium 500 mg + Vitamin D3 250 IU',
    brand: 'Torrent',
    category: 'Supplements',
    batchNo: 'SHL-510',
    expiryDate: '2027-01',
    stock: 37,
    minStock: 15,
    purchaseRate: 102,
    mrp: 144,
    saleRate: 130,
    gstPercent: 12,
    supplier: 'Shree Sai Pharma Haldwani',
    rack: 'E-02',
    isChronic: true,
  },
  {
    id: 'med-12',
    name: 'Refresh Tears Eye Drops (10 ml)',
    genericSalt: 'Carboxymethylcellulose 0.5% w/v',
    brand: 'Allergan',
    category: 'Eye & Ear Drops',
    batchNo: 'RFT-118',
    expiryDate: '2027-04',
    stock: 9,
    minStock: 12,
    purchaseRate: 112,
    mrp: 156,
    saleRate: 142,
    gstPercent: 12,
    supplier: 'Rudrapur Pharma Hub',
    rack: 'C-09',
    isChronic: false,
  },
  {
    id: 'med-13',
    name: 'Betadine 10% Solution (100 ml)',
    genericSalt: 'Povidone-Iodine Antiseptic',
    brand: 'Win-Medicare',
    category: 'Surgical & First Aid',
    batchNo: 'BET-440',
    expiryDate: '2027-07',
    stock: 26,
    minStock: 10,
    purchaseRate: 92,
    mrp: 134,
    saleRate: 122,
    gstPercent: 12,
    supplier: 'Uttarakhand Surgical Co.',
    rack: 'F-03',
    isChronic: false,
  },
  {
    id: 'med-14',
    name: 'Cerelac Wheat Apple Stage 1 (300 g)',
    genericSalt: 'Infant Cereal Supplement',
    brand: 'Nestle',
    category: 'Baby Care',
    batchNo: 'CRL-802',
    expiryDate: '2027-01',
    stock: 0,
    minStock: 8,
    purchaseRate: 235,
    mrp: 295,
    saleRate: 280,
    gstPercent: 5,
    supplier: 'Kumaon Medico Distributors',
    rack: 'G-01',
    isChronic: false,
  },
  {
    id: 'med-15',
    name: 'Mixtard 30 HM Penfill (3 ml)',
    genericSalt: 'Human Insulin 30/70 Suspension',
    brand: 'Novo Nordisk',
    category: 'Diabetes Care',
    batchNo: 'MXT-319',
    expiryDate: '2027-02',
    stock: 16,
    minStock: 8,
    purchaseRate: 310,
    mrp: 398,
    saleRate: 365,
    gstPercent: 5,
    supplier: 'ColdChain Pharma Dehradun',
    rack: 'FRIDGE-1',
    isChronic: true,
  },
];

export const INITIAL_REFILLS: RefillReminder[] = [
  {
    id: 'ref-1',
    patientName: 'Rajendra Singh Chauhan',
    phone: '9837041122',
    condition: 'Hypertension & Lipid Care',
    medicines: [
      { medicineId: 'med-1', name: 'Telma 40 Tablet (15s)', qty: 2 },
      { medicineId: 'med-6', name: 'Ecosprin AV 75 Capsule (15s)', qty: 2 },
    ],
    dueDate: '2026-12-11',
    daysDelta: -2,
    status: 'pending',
  },
  {
    id: 'ref-2',
    patientName: 'Sunita Devi Agarwal',
    phone: '9719088234',
    condition: 'Type 2 Diabetes',
    medicines: [
      { medicineId: 'med-2', name: 'Glycomet-GP 2 Tablet (15s)', qty: 2 },
      { medicineId: 'med-9', name: 'Accu-Chek Active Strips (50s)', qty: 1 },
    ],
    dueDate: '2026-12-13',
    daysDelta: 0,
    status: 'pending',
  },
  {
    id: 'ref-3',
    patientName: 'Harish Chandra Joshi',
    phone: '9412055431',
    condition: 'Insulin & Bone Health',
    medicines: [
      { medicineId: 'med-15', name: 'Mixtard 30 HM Penfill (3 ml)', qty: 2 },
      { medicineId: 'med-11', name: 'Shelcal 500 Tablet (15s)', qty: 2 },
    ],
    dueDate: '2026-12-14',
    daysDelta: 1,
    status: 'reminded',
    lastRemindedAt: '2026-12-13 10:15 AM',
  },
  {
    id: 'ref-4',
    patientName: 'Meenakshi Pant',
    phone: '9927112290',
    condition: 'Hypothyroid',
    medicines: [
      { medicineId: 'med-7', name: 'Thyronorm 50 mcg (120s)', qty: 1 },
      { medicineId: 'med-11', name: 'Shelcal 500 Tablet (15s)', qty: 2 },
    ],
    dueDate: '2026-12-16',
    daysDelta: 3,
    status: 'pending',
  },
  {
    id: 'ref-5',
    patientName: 'Anil Kumar Verma',
    phone: '9837664410',
    condition: 'Cardiac Maintenance',
    medicines: [
      { medicineId: 'med-1', name: 'Telma 40 Tablet (15s)', qty: 2 },
      { medicineId: 'med-6', name: 'Ecosprin AV 75 Capsule (15s)', qty: 2 },
    ],
    dueDate: '2026-12-10',
    daysDelta: -3,
    status: 'dispensed',
    lastRemindedAt: '2026-12-09 05:30 PM',
  },
];

export const INITIAL_LEADS: CustomerLead[] = [
  {
    id: 'lead-1',
    name: 'Dr. R.K. Sharma Clinic',
    phone: '9411120340',
    source: 'Phone',
    status: 'new',
    requestedItems: 'Betadine 100ml x 10, Surgical Gloves M x 5 boxes',
    notes: 'Requires GST invoice for clinic supply before 6 PM.',
    createdAt: '2026-12-13 11:20 AM',
  },
  {
    id: 'lead-2',
    name: 'Pooja Bisht',
    phone: '9897334120',
    source: 'WhatsApp',
    status: 'contacted',
    requestedItems: 'Omron HEM-7120 BP Monitor + Accu-Chek Strips (50s)',
    notes: 'Asked for home delivery to Awas Vikas Colony, Kashipur.',
    createdAt: '2026-12-13 09:45 AM',
  },
  {
    id: 'lead-3',
    name: 'Deepak Malhotra',
    phone: '9756221109',
    source: 'Website',
    status: 'new',
    requestedItems: 'Cerelac Stage 1 (300g) x 2, Refresh Tears Eye Drops',
    notes: 'Cerelac currently out of stock — confirm distributor arrival.',
    createdAt: '2026-12-12 07:15 PM',
  },
  {
    id: 'lead-4',
    name: 'Kamla Negi',
    phone: '9412990182',
    source: 'Walk-in',
    status: 'converted',
    requestedItems: 'Monthly prescription: Telma 40, Glycomet-GP 2',
    notes: 'Enrolled into monthly refill reminder list.',
    createdAt: '2026-12-12 04:10 PM',
  },
  {
    id: 'lead-5',
    name: 'Vikram Singh Gill',
    phone: '9927881200',
    source: 'WhatsApp',
    status: 'lost',
    requestedItems: 'Nebulizer kit (paediatric mask)',
    notes: 'Customer wanted immediate courier outside town limits.',
    createdAt: '2026-12-11 02:30 PM',
  },
];

export const INITIAL_BILLS: BillRecord[] = [
  {
    id: 'bill-1',
    billNo: 'MM-2026-1041',
    createdAt: '2026-12-13T16:40:00',
    customerName: 'Kamlesh Tiwari',
    customerPhone: '9837102938',
    items: [
      {
        medicineId: 'med-1',
        name: 'Telma 40 Tablet (15s)',
        batchNo: 'TLM40-882',
        qty: 2,
        rate: 202,
        gstPercent: 12,
        total: 404,
      },
      {
        medicineId: 'med-3',
        name: 'Pan-D Capsule PR (15s)',
        batchNo: 'PND-901',
        qty: 1,
        rate: 189,
        gstPercent: 12,
        total: 189,
      },
    ],
    subtotal: 593,
    discountPercent: 0,
    discountAmount: 0,
    gstTotal: 63.54,
    grandTotal: 593,
    paymentMode: 'UPI',
    whatsappSent: true,
  },
  {
    id: 'bill-2',
    billNo: 'MM-2026-1040',
    createdAt: '2026-12-13T14:15:00',
    customerName: 'Neha Saxena',
    customerPhone: '9719223344',
    items: [
      {
        medicineId: 'med-10',
        name: 'Omron HEM-7120 BP Monitor',
        batchNo: 'OMR-991',
        qty: 1,
        rate: 2150,
        gstPercent: 18,
        total: 2150,
      },
    ],
    subtotal: 2150,
    discountPercent: 5,
    discountAmount: 107.5,
    gstTotal: 311.57,
    grandTotal: 2043,
    paymentMode: 'Card',
    whatsappSent: true,
  },
  {
    id: 'bill-3',
    billNo: 'MM-2026-1039',
    createdAt: '2026-12-13T11:05:00',
    customerName: 'Walk-in Customer',
    customerPhone: '',
    items: [
      {
        medicineId: 'med-4',
        name: 'Augmentin 625 Duo (10s)',
        batchNo: 'AUG-554',
        qty: 2,
        rate: 205,
        gstPercent: 12,
        total: 410,
      },
      {
        medicineId: 'med-5',
        name: 'Dolo 650 Tablet (15s)',
        batchNo: 'DL6-120',
        qty: 2,
        rate: 32,
        gstPercent: 12,
        total: 64,
      },
      {
        medicineId: 'med-8',
        name: 'Benadryl Cough Formula (150 ml)',
        batchNo: 'BND-208',
        qty: 1,
        rate: 128,
        gstPercent: 12,
        total: 128,
      },
    ],
    subtotal: 602,
    discountPercent: 0,
    discountAmount: 0,
    gstTotal: 64.5,
    grandTotal: 602,
    paymentMode: 'Cash',
    whatsappSent: false,
  },
  {
    id: 'bill-4',
    billNo: 'MM-2026-1038',
    createdAt: '2026-12-12T18:50:00',
    customerName: 'Mohan Lal Gupta',
    customerPhone: '9412008811',
    items: [
      {
        medicineId: 'med-9',
        name: 'Accu-Chek Active Strips (50s)',
        batchNo: 'ACC-604',
        qty: 1,
        rate: 945,
        gstPercent: 12,
        total: 945,
      },
      {
        medicineId: 'med-15',
        name: 'Mixtard 30 HM Penfill (3 ml)',
        batchNo: 'MXT-319',
        qty: 2,
        rate: 365,
        gstPercent: 5,
        total: 730,
      },
    ],
    subtotal: 1675,
    discountPercent: 0,
    discountAmount: 0,
    gstTotal: 136.01,
    grandTotal: 1675,
    paymentMode: 'UPI',
    whatsappSent: true,
  },
];

export const INITIAL_WHATSAPP_LOGS: WhatsAppLog[] = [
  {
    id: 'wa-1',
    type: 'utility',
    recipientName: 'Kamlesh Tiwari',
    recipientPhone: '9837102938',
    templateName: 'e_bill_receipt_v2',
    messageBody:
      'Namaste Kamlesh ji, thank you for visiting Madaan Medicos Kashipur. Your GST Bill #MM-2026-1041 for Rs. 593 (UPI) is confirmed.',
    deliveryStatus: 'Read',
    timestamp: '2026-12-13 04:41 PM',
  },
  {
    id: 'wa-2',
    type: 'utility',
    recipientName: 'Harish Chandra Joshi',
    recipientPhone: '9412055431',
    templateName: 'chronic_refill_due',
    messageBody:
      'Namaste Harish ji, your monthly refill (Mixtard 30 HM Penfill, Shelcal 500) is due tomorrow (14 Dec). Reply YES to pack for pickup or home delivery.',
    deliveryStatus: 'Read',
    timestamp: '2026-12-13 10:15 AM',
  },
  {
    id: 'wa-3',
    type: 'marketing',
    recipientName: 'Kashipur Diabetes Club (48 Patients)',
    recipientPhone: 'Broadcast List',
    templateName: 'winter_glucose_camp',
    messageBody:
      'Madaan Medicos Health Update: Get 10% off on Accu-Chek Active Strips & free BP checkup this Sunday (9 AM - 1 PM) at Main Market Road, Kashipur.',
    deliveryStatus: 'Delivered',
    timestamp: '2026-12-12 06:00 PM',
  },
  {
    id: 'wa-4',
    type: 'utility',
    recipientName: 'Pooja Bisht',
    recipientPhone: '9897334120',
    templateName: 'order_availability_update',
    messageBody:
      'Hi Pooja ji, Omron HEM-7120 BP Monitor & Accu-Chek Strips are in stock at Madaan Medicos. Total Rs. 3,095. Evening delivery available.',
    deliveryStatus: 'Delivered',
    timestamp: '2026-12-13 09:55 AM',
  },
];
