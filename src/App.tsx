import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Info } from 'lucide-react';
import {
  BillLineItem,
  BillRecord,
  CustomerLead,
  INITIAL_BILLS,
  INITIAL_LEADS,
  INITIAL_MEDICINES,
  INITIAL_REFILLS,
  INITIAL_WHATSAPP_LOGS,
  LeadStatus,
  MedicineItem,
  PaymentMode,
  RefillReminder,
  WhatsAppLog,
} from './data/saasDemoData';
import { Language, NavSection } from './data/i18n';
import {
  downloadCsv,
  formatINR,
  formatNowStamp,
  getMedicineHealth,
} from './utils/pharmacyHelpers';
import { Sidebar } from './components/saas/Sidebar';
import { MobileBottomNav } from './components/saas/MobileBottomNav';
import { Topbar } from './components/saas/Topbar';
import { DashboardView } from './components/saas/DashboardView';
import { PosBillingView, PosCartItem } from './components/saas/PosBillingView';
import { Medicine3DStudioView } from './components/saas/Medicine3DStudioView';
import { Medicine3DModal } from './components/saas/Medicine3DModal';
import { InventoryView } from './components/saas/InventoryView';
import { RefillsView } from './components/saas/RefillsView';
import { LeadsView } from './components/saas/LeadsView';
import { WhatsAppView } from './components/saas/WhatsAppView';
import { AnalyticsView } from './components/saas/AnalyticsView';
import { ReceiptModal } from './components/saas/ReceiptModal';

const STORAGE_KEY = 'madaan_medicos_saas_state_v1';

interface PersistedSaasState {
  medicines: MedicineItem[];
  bills: BillRecord[];
  refills: RefillReminder[];
  leads: CustomerLead[];
  whatsappLogs: WhatsAppLog[];
  language: Language;
}

function loadInitialState(): PersistedSaasState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedSaasState>;
      if (
        Array.isArray(parsed.medicines) &&
        Array.isArray(parsed.bills) &&
        Array.isArray(parsed.refills) &&
        Array.isArray(parsed.leads) &&
        Array.isArray(parsed.whatsappLogs)
      ) {
        return {
          medicines: parsed.medicines,
          bills: parsed.bills,
          refills: parsed.refills,
          leads: parsed.leads,
          whatsappLogs: parsed.whatsappLogs,
          language: parsed.language === 'hi' ? 'hi' : 'en',
        };
      }
    }
  } catch {
    // Ignore storage read failures
  }
  return {
    medicines: INITIAL_MEDICINES,
    bills: INITIAL_BILLS,
    refills: INITIAL_REFILLS,
    leads: INITIAL_LEADS,
    whatsappLogs: INITIAL_WHATSAPP_LOGS,
    language: 'en',
  };
}

export default function App() {
  const [initial] = useState<PersistedSaasState>(loadInitialState);

  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [language, setLanguage] = useState<Language>(initial.language);
  const [medicines, setMedicines] = useState<MedicineItem[]>(initial.medicines);
  const [bills, setBills] = useState<BillRecord[]>(initial.bills);
  const [refills, setRefills] = useState<RefillReminder[]>(initial.refills);
  const [leads, setLeads] = useState<CustomerLead[]>(initial.leads);
  const [whatsappLogs, setWhatsappLogs] = useState<WhatsAppLog[]>(
    initial.whatsappLogs
  );

  // POS Cart State
  const [posCart, setPosCart] = useState<PosCartItem[]>([]);
  const [posCustomerName, setPosCustomerName] = useState('');
  const [posCustomerPhone, setPosCustomerPhone] = useState('');
  const [activeRefillId, setActiveRefillId] = useState<string | null>(null);
  const [activeLeadId, setActiveLeadId] = useState<string | null>(null);

  // 3D Studio & Inspector State
  const [studioMedicineId, setStudioMedicineId] = useState<string>(
    initial.medicines[0]?.id ?? 'med-1'
  );
  const [inspected3DMed, setInspected3DMed] = useState<MedicineItem | null>(null);

  // Modals
  const [receiptBill, setReceiptBill] = useState<BillRecord | null>(null);
  const [isAddMedOpen, setIsAddMedOpen] = useState(false);
  const [isAddRefillOpen, setIsAddRefillOpen] = useState(false);
  const [isAddLeadOpen, setIsAddLeadOpen] = useState(false);
  const [isComposeWaOpen, setIsComposeWaOpen] = useState(false);

  // Toast
  const [toast, setToast] = useState<{
    message: string;
    tone: 'success' | 'info';
  } | null>(null);

  useEffect(() => {
    try {
      const payload: PersistedSaasState = {
        medicines,
        bills,
        refills,
        leads,
        whatsappLogs,
        language,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage write errors
    }
  }, [medicines, bills, refills, leads, whatsappLogs, language]);

  const showToast = (message: string, tone: 'success' | 'info' = 'success') => {
    setToast({ message, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 2800);
  };

  const sidebarCounts = useMemo(() => {
    return {
      lowOrExpiringStock: medicines.filter((m) => getMedicineHealth(m) !== 'healthy')
        .length,
      pendingRefills: refills.filter((r) => r.status !== 'dispensed').length,
      newLeads: leads.filter((l) => l.status === 'new').length,
    };
  }, [medicines, refills, leads]);

  const totalPosUnits = useMemo(
    () => posCart.reduce((sum, entry) => sum + entry.qty, 0),
    [posCart]
  );

  // POS Handlers
  const handleAddToPosCart = (medicineId: string) => {
    const med = medicines.find((m) => m.id === medicineId);
    if (!med || med.stock <= 0) return;

    setPosCart((prev) => {
      const existing = prev.find((i) => i.medicineId === medicineId);
      if (existing) {
        if (existing.qty >= med.stock) return prev;
        return prev.map((i) =>
          i.medicineId === medicineId ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...prev, { medicineId, qty: 1 }];
    });
    showToast(`${med.name} added to POS cart`);
  };

  const handleUpdatePosCartQty = (medicineId: string, delta: number) => {
    const med = medicines.find((m) => m.id === medicineId);
    const maxStock = med?.stock ?? 999;
    setPosCart((prev) =>
      prev
        .map((i) => {
          if (i.medicineId !== medicineId) return i;
          const nextQty = Math.min(maxStock, i.qty + delta);
          return { ...i, qty: nextQty };
        })
        .filter((i) => i.qty > 0)
    );
  };

  const handleRemoveFromPosCart = (medicineId: string) => {
    setPosCart((prev) => prev.filter((i) => i.medicineId !== medicineId));
  };

  const handleClearPosCart = () => {
    setPosCart([]);
    setPosCustomerName('');
    setPosCustomerPhone('');
    setActiveRefillId(null);
    setActiveLeadId(null);
  };

  const handleCheckout = ({
    discountPercent,
    paymentMode,
    sendWhatsapp,
  }: {
    discountPercent: number;
    paymentMode: PaymentMode;
    sendWhatsapp: boolean;
  }) => {
    if (posCart.length === 0) return;
    const medById = new Map(medicines.map((m) => [m.id, m]));

    const lineItems: BillLineItem[] = [];
    let subtotal = 0;
    let gstTotal = 0;

    for (const entry of posCart) {
      const med = medById.get(entry.medicineId);
      if (!med) continue;
      const lineTotal = med.saleRate * entry.qty;
      subtotal += lineTotal;
      const discountedLine = lineTotal * (1 - discountPercent / 100);
      gstTotal += discountedLine - discountedLine / (1 + med.gstPercent / 100);

      lineItems.push({
        medicineId: med.id,
        name: med.name,
        batchNo: med.batchNo,
        qty: entry.qty,
        rate: med.saleRate,
        gstPercent: med.gstPercent,
        total: lineTotal,
      });
    }

    const discountAmount = Math.round((subtotal * discountPercent) / 100);
    const grandTotal = Math.max(0, subtotal - discountAmount);
    const finalName = posCustomerName.trim() || 'Walk-in Customer';
    const finalPhone = posCustomerPhone.trim();
    const nextNumber = 1042 + bills.length - INITIAL_BILLS.length;
    const billNo = `MM-2026-${nextNumber}`;
    const shouldSendWa = sendWhatsapp && finalPhone.length >= 6;

    const newBill: BillRecord = {
      id: `bill-${Date.now()}`,
      billNo,
      createdAt: new Date().toISOString(),
      customerName: finalName,
      customerPhone: finalPhone,
      items: lineItems,
      subtotal,
      discountPercent,
      discountAmount,
      gstTotal: Number(gstTotal.toFixed(2)),
      grandTotal,
      paymentMode,
      whatsappSent: shouldSendWa,
    };

    setMedicines((prev) =>
      prev.map((med) => {
        const sold = posCart.find((c) => c.medicineId === med.id);
        if (!sold) return med;
        return { ...med, stock: Math.max(0, med.stock - sold.qty) };
      })
    );

    setBills((prev) => [newBill, ...prev]);

    if (shouldSendWa) {
      setWhatsappLogs((prev) => [
        {
          id: `wa-${Date.now()}`,
          type: 'utility',
          recipientName: finalName,
          recipientPhone: finalPhone,
          templateName: 'e_bill_receipt_v2',
          messageBody: `Namaste ${finalName}, thank you for visiting Madaan Medicos Kashipur. Your GST Bill #${billNo} for ${formatINR(grandTotal)} (${paymentMode}) is confirmed.`,
          deliveryStatus: 'Delivered',
          timestamp: formatNowStamp(),
        },
        ...prev,
      ]);
    }

    if (activeRefillId) {
      setRefills((prev) =>
        prev.map((r) =>
          r.id === activeRefillId ? { ...r, status: 'dispensed' } : r
        )
      );
    }

    if (activeLeadId) {
      setLeads((prev) =>
        prev.map((l) =>
          l.id === activeLeadId ? { ...l, status: 'converted' } : l
        )
      );
    }

    handleClearPosCart();
    setReceiptBill(newBill);
    showToast(`GST Bill ${billNo} generated (${formatINR(grandTotal)})`);
  };

  // Inventory Handlers
  const handleSaveMedicine = (med: MedicineItem) => {
    setMedicines((prev) => {
      const exists = prev.some((m) => m.id === med.id);
      if (exists) {
        return prev.map((m) => (m.id === med.id ? med : m));
      }
      return [med, ...prev];
    });
    showToast(`${med.name} saved to inventory`);
  };

  const handleRestockMedicine = (medicineId: string, addQty: number) => {
    setMedicines((prev) =>
      prev.map((m) =>
        m.id === medicineId ? { ...m, stock: m.stock + addQty } : m
      )
    );
    showToast(`Added +${addQty} units to stock`);
  };

  // Refill Handlers
  const handleSendRefillReminder = (refillId: string) => {
    const target = refills.find((r) => r.id === refillId);
    if (!target) return;
    const stamp = formatNowStamp();
    const medNames = target.medicines.map((m) => m.name).join(', ');

    setRefills((prev) =>
      prev.map((r) =>
        r.id === refillId
          ? { ...r, status: 'reminded', lastRemindedAt: stamp }
          : r
      )
    );

    setWhatsappLogs((prev) => [
      {
        id: `wa-${Date.now()}`,
        type: 'utility',
        recipientName: target.patientName,
        recipientPhone: target.phone,
        templateName: 'chronic_refill_due',
        messageBody: `Namaste ${target.patientName} ji, your monthly refill (${medNames}) from Madaan Medicos is due. Reply YES to pack for pickup or home delivery.`,
        deliveryStatus: 'Delivered',
        timestamp: stamp,
      },
      ...prev,
    ]);

    showToast(`WhatsApp refill reminder sent to ${target.patientName}`);
  };

  const handleLoadRefillToPos = (refill: RefillReminder) => {
    const validItems: PosCartItem[] = [];
    for (const rm of refill.medicines) {
      const med = medicines.find((m) => m.id === rm.medicineId);
      if (med && med.stock > 0) {
        validItems.push({
          medicineId: med.id,
          qty: Math.min(rm.qty, med.stock),
        });
      }
    }
    setPosCart(validItems);
    setPosCustomerName(refill.patientName);
    setPosCustomerPhone(refill.phone);
    setActiveRefillId(refill.id);
    setActiveLeadId(null);
    setActiveSection('pos');
    showToast(`Loaded ${refill.patientName}'s prescription into POS`, 'info');
  };

  // Lead Handlers
  const handleUpdateLeadStatus = (leadId: string, status: LeadStatus) => {
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, status } : l))
    );
    showToast(`Lead marked as ${status}`, 'info');
  };

  const handleSendLeadFollowup = (lead: CustomerLead) => {
    setWhatsappLogs((prev) => [
      {
        id: `wa-${Date.now()}`,
        type: 'utility',
        recipientName: lead.name,
        recipientPhone: lead.phone,
        templateName: 'order_availability_update',
        messageBody: `Namaste ${lead.name}, regarding your enquiry (${lead.requestedItems}) at Madaan Medicos Kashipur — please confirm if you would like pickup or local delivery.`,
        deliveryStatus: 'Delivered',
        timestamp: formatNowStamp(),
      },
      ...prev,
    ]);
    if (lead.status === 'new') {
      setLeads((prev) =>
        prev.map((l) => (l.id === lead.id ? { ...l, status: 'contacted' } : l))
      );
    }
    showToast(`Follow-up sent to ${lead.name}`);
  };

  const handleConvertLeadToPos = (lead: CustomerLead) => {
    setPosCustomerName(lead.name);
    setPosCustomerPhone(lead.phone === 'Not provided' ? '' : lead.phone);
    setActiveLeadId(lead.id);
    setActiveRefillId(null);
    setActiveSection('pos');
    showToast(`Customer ${lead.name} loaded into POS`, 'info');
  };

  const handleSendWhatsappReceipt = (bill: BillRecord) => {
    const phone = bill.customerPhone || 'Walk-in';
    setBills((prev) =>
      prev.map((b) => (b.id === bill.id ? { ...b, whatsappSent: true } : b))
    );
    setReceiptBill((prev) =>
      prev && prev.id === bill.id ? { ...prev, whatsappSent: true } : prev
    );
    setWhatsappLogs((prev) => [
      {
        id: `wa-${Date.now()}`,
        type: 'utility',
        recipientName: bill.customerName,
        recipientPhone: phone,
        templateName: 'e_bill_receipt_v2',
        messageBody: `Madaan Medicos Kashipur: Invoice #${bill.billNo} for ${formatINR(bill.grandTotal)} (${bill.paymentMode}) has been shared.`,
        deliveryStatus: 'Delivered',
        timestamp: formatNowStamp(),
      },
      ...prev,
    ]);
    showToast(`e-Bill ${bill.billNo} logged to WhatsApp`);
  };

  const handleTopbarPrimaryAction = () => {
    if (activeSection === 'dashboard' || activeSection === 'studio3d') {
      setActiveSection('pos');
    } else if (activeSection === 'pos' || activeSection === 'inventory') {
      setActiveSection('inventory');
      setIsAddMedOpen(true);
    } else if (activeSection === 'refills') {
      setIsAddRefillOpen(true);
    } else if (activeSection === 'leads') {
      setIsAddLeadOpen(true);
    } else if (activeSection === 'whatsapp') {
      setIsComposeWaOpen(true);
    } else if (activeSection === 'analytics') {
      const rows: string[][] = [
        ['Bill No', 'Date', 'Customer', 'Phone', 'Payment', 'GST', 'Total'],
        ...bills.map((b) => [
          b.billNo,
          b.createdAt,
          b.customerName,
          b.customerPhone,
          b.paymentMode,
          b.gstTotal.toFixed(2),
          String(b.grandTotal),
        ]),
      ];
      downloadCsv('madaan-medicos-sales.csv', rows);
      showToast('Sales CSV exported');
    }
  };

  const handleResetDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setMedicines(INITIAL_MEDICINES);
    setBills(INITIAL_BILLS);
    setRefills(INITIAL_REFILLS);
    setLeads(INITIAL_LEADS);
    setWhatsappLogs(INITIAL_WHATSAPP_LOGS);
    setStudioMedicineId(INITIAL_MEDICINES[0]?.id ?? 'med-1');
    handleClearPosCart();
    showToast('Demo data restored to defaults', 'info');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        language={language}
        onToggleLanguage={() =>
          setLanguage((prev) => (prev === 'en' ? 'hi' : 'en'))
        }
        onResetDemo={handleResetDemo}
        counts={sidebarCounts}
      />

      <div className="md:pl-60">
        <Topbar
          activeSection={activeSection}
          language={language}
          onPrimaryAction={handleTopbarPrimaryAction}
        />

        <main className="no-print mx-auto max-w-[1400px] p-4 pb-20 sm:p-5 md:p-7 md:pb-7">
          {activeSection === 'dashboard' && (
            <DashboardView
              medicines={medicines}
              bills={bills}
              refills={refills}
              leads={leads}
              onNavigate={setActiveSection}
              onSendRefillReminder={handleSendRefillReminder}
              onLoadRefillToPos={handleLoadRefillToPos}
              onViewBill={setReceiptBill}
            />
          )}

          {activeSection === 'pos' && (
            <PosBillingView
              medicines={medicines}
              refills={refills}
              cart={posCart}
              customerName={posCustomerName}
              customerPhone={posCustomerPhone}
              onChangeCustomerName={setPosCustomerName}
              onChangeCustomerPhone={setPosCustomerPhone}
              onAddToCart={handleAddToPosCart}
              onUpdateCartQty={handleUpdatePosCartQty}
              onRemoveFromCart={handleRemoveFromPosCart}
              onClearCart={handleClearPosCart}
              onInspect3D={setInspected3DMed}
              onCheckout={handleCheckout}
            />
          )}

          {activeSection === 'studio3d' && (
            <Medicine3DStudioView
              medicines={medicines}
              selectedMedicineId={studioMedicineId}
              onSelectMedicineId={setStudioMedicineId}
              onAddToPosCart={handleAddToPosCart}
              onOpenPos={() => setActiveSection('pos')}
            />
          )}

          {activeSection === 'inventory' && (
            <InventoryView
              medicines={medicines}
              isAddModalOpen={isAddMedOpen}
              onCloseAddModal={() => setIsAddMedOpen(false)}
              onOpenAddModal={() => setIsAddMedOpen(true)}
              onSaveMedicine={handleSaveMedicine}
              onRestockMedicine={handleRestockMedicine}
              onInspect3D={setInspected3DMed}
            />
          )}

          {activeSection === 'refills' && (
            <RefillsView
              refills={refills}
              medicines={medicines}
              isAddModalOpen={isAddRefillOpen}
              onCloseAddModal={() => setIsAddRefillOpen(false)}
              onSendReminder={handleSendRefillReminder}
              onLoadToPos={handleLoadRefillToPos}
              onAddRefill={(newRefill) => {
                setRefills((prev) => [newRefill, ...prev]);
                showToast(`Refill reminder added for ${newRefill.patientName}`);
              }}
            />
          )}

          {activeSection === 'leads' && (
            <LeadsView
              leads={leads}
              isAddModalOpen={isAddLeadOpen}
              onCloseAddModal={() => setIsAddLeadOpen(false)}
              onUpdateLeadStatus={handleUpdateLeadStatus}
              onAddLead={(lead) => {
                setLeads((prev) => [lead, ...prev]);
                showToast(`Enquiry added for ${lead.name}`);
              }}
              onSendLeadFollowup={handleSendLeadFollowup}
              onConvertToPos={handleConvertLeadToPos}
            />
          )}

          {activeSection === 'whatsapp' && (
            <WhatsAppView
              logs={whatsappLogs}
              isComposeOpen={isComposeWaOpen}
              onCloseCompose={() => setIsComposeWaOpen(false)}
              onAddLog={(log) => {
                setWhatsappLogs((prev) => [log, ...prev]);
                showToast(`WhatsApp message dispatched to ${log.recipientName}`);
              }}
            />
          )}

          {activeSection === 'analytics' && (
            <AnalyticsView
              bills={bills}
              medicines={medicines}
              onViewBill={setReceiptBill}
            />
          )}
        </main>
      </div>

      <MobileBottomNav
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        language={language}
        onToggleLanguage={() =>
          setLanguage((prev) => (prev === 'en' ? 'hi' : 'en'))
        }
        onResetDemo={handleResetDemo}
        cartCount={totalPosUnits}
        counts={sidebarCounts}
      />

      <Medicine3DModal
        medicine={inspected3DMed}
        onClose={() => setInspected3DMed(null)}
        onAddToPos={handleAddToPosCart}
      />

      <ReceiptModal
        bill={receiptBill}
        onClose={() => setReceiptBill(null)}
        onSendWhatsappReceipt={handleSendWhatsappReceipt}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed right-4 bottom-20 z-50 flex items-center gap-2.5 rounded-lg bg-[#0F172A] px-4 py-3 text-xs font-semibold text-white shadow-lg md:right-5 md:bottom-5"
        >
          {toast.tone === 'success' ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
          ) : (
            <Info className="h-4 w-4 text-teal-300" aria-hidden="true" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
