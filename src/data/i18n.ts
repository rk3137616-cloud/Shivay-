export type Language = 'en' | 'hi';

export type NavSection =
  | 'dashboard'
  | 'pos'
  | 'studio3d'
  | 'inventory'
  | 'refills'
  | 'leads'
  | 'whatsapp'
  | 'analytics';

export const UI_COPY: Record<
  Language,
  {
    brandName: string;
    brandSub: string;
    nav: Record<NavSection, string>;
    mobileNav: {
      dashboard: string;
      pos: string;
      studio3d: string;
      inventory: string;
      more: string;
    };
    resetDemo: string;
    langLabel: string;
    newBillCta: string;
    addMedicineCta: string;
    addRefillCta: string;
    addLeadCta: string;
    newMessageCta: string;
    exportCsvCta: string;
    openPosCta: string;
    sections: Record<NavSection, { title: string; subtitle: string }>;
  }
> = {
  en: {
    brandName: 'Madaan Medicos',
    brandSub: 'Kashipur · Pharmacy Ops',
    nav: {
      dashboard: 'Overview',
      pos: 'POS & Billing',
      studio3d: '3D Pack Studio',
      inventory: 'Inventory & Batches',
      refills: 'Refills & Patients',
      leads: 'Leads & Enquiries',
      whatsapp: 'WhatsApp Log',
      analytics: 'Reports & GST',
    },
    mobileNav: {
      dashboard: 'Home',
      pos: 'POS',
      studio3d: '3D Lab',
      inventory: 'Stock',
      more: 'More',
    },
    resetDemo: 'Reset Demo Data',
    langLabel: 'हिंदी में देखें',
    newBillCta: 'New Bill',
    addMedicineCta: 'Add Medicine',
    addRefillCta: 'Add Refill',
    addLeadCta: 'Add Lead',
    newMessageCta: 'Send WhatsApp',
    exportCsvCta: 'Export CSV',
    openPosCta: 'Open POS',
    sections: {
      dashboard: {
        title: 'Store Overview',
        subtitle: 'Daily sales, urgent refills, and stock alerts for Kashipur Main Market',
      },
      pos: {
        title: 'POS & GST Billing',
        subtitle: 'Search medicines by brand or salt, inspect 3D packs, and generate GST bills',
      },
      studio3d: {
        title: '3D Pack Studio',
        subtitle: 'Interactive 360° medicine pack inspection with exploded assembly view',
      },
      inventory: {
        title: 'Inventory & Batches',
        subtitle: 'Track live stock, minimum thresholds, supplier batches, and near-expiry alerts',
      },
      refills: {
        title: 'Refills & Patients',
        subtitle: 'Proactive monthly refill tracking with one-click WhatsApp reminders and POS loading',
      },
      leads: {
        title: 'Leads & Enquiries',
        subtitle: 'Manage incoming WhatsApp, phone, and walk-in prescription enquiries',
      },
      whatsapp: {
        title: 'WhatsApp Log',
        subtitle: 'Utility e-bills, refill reminders, and preventive care campaigns',
      },
      analytics: {
        title: 'Reports & GST',
        subtitle: 'Payment mode breakdown, top medicines, category share, and CSV exports',
      },
    },
  },
  hi: {
    brandName: 'मदान मेडिकोज़',
    brandSub: 'काशीपुर · फार्मेसी संचालन',
    nav: {
      dashboard: 'डैशबोर्ड',
      pos: 'बिलिंग (POS)',
      studio3d: '3D पैक स्टूडियो',
      inventory: 'इन्वेंटरी व बैच',
      refills: 'रीफिल व मरीज़',
      leads: 'लीड्स व पूछताछ',
      whatsapp: 'व्हाट्सएप लॉग',
      analytics: 'रिपोर्ट व GST',
    },
    mobileNav: {
      dashboard: 'होम',
      pos: 'POS',
      studio3d: '3D पैक',
      inventory: 'स्टॉक',
      more: 'अन्य',
    },
    resetDemo: 'डेमो डेटा रीसेट करें',
    langLabel: 'Switch to English',
    newBillCta: 'नया बिल',
    addMedicineCta: 'दवा जोड़ें',
    addRefillCta: 'रीफिल जोड़ें',
    addLeadCta: 'पूछताछ जोड़ें',
    newMessageCta: 'व्हाट्सएप भेजें',
    exportCsvCta: 'सेल्स CSV',
    openPosCta: 'POS खोलें',
    sections: {
      dashboard: {
        title: 'स्टोर ओवरव्यू',
        subtitle: 'काशीपुर मेन मार्केट की दैनिक बिक्री, रीफिल और स्टॉक अलर्ट',
      },
      pos: {
        title: 'POS बिलिंग और GST',
        subtitle: 'दवा या सॉल्ट से खोजें, 3D पैक देखें और तुरंत GST बिल बनाएं',
      },
      studio3d: {
        title: '3D पैक स्टूडियो',
        subtitle: 'दवाओं के 360° 3D पैक और एक्सप्लोडेड व्यू की इंटरैक्टिव जांच करें',
      },
      inventory: {
        title: 'इन्वेंटरी व बैच',
        subtitle: 'लाइव स्टॉक, न्यूनतम सीमा, सप्लायर बैच और एक्सपायरी अलर्ट देखें',
      },
      refills: {
        title: 'रीफिल व मरीज़',
        subtitle: 'मासिक दवा रीफिल पर एक क्लिक में व्हाट्सएप रिमाइंडर और POS बिलिंग',
      },
      leads: {
        title: 'लीड्स व पूछताछ',
        subtitle: 'व्हाट्सएप, फ़ोन और वॉक-इन प्रिस्क्रिप्शन ऑर्डर प्रबंधित करें',
      },
      whatsapp: {
        title: 'व्हाट्सएप लॉग',
        subtitle: 'यूटिलिटी ई-बिल, रीफिल रिमाइंडर और हेल्थ कैंपेन संदेश',
      },
      analytics: {
        title: 'रिपोर्ट व GST',
        subtitle: 'पेमेंट मोड, टॉप दवाइयां, कैटेगरी बिक्री और CSV एक्सपोर्ट',
      },
    },
  },
};
