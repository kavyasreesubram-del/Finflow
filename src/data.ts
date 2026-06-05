import { Transaction, LedgerItem } from './types';

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 'TXN-1042',
    vendorName: 'Meridian Supplies',
    invoiceNumber: 'INV-9821',
    amount: 24500,
    poReference: 'PO-3310',
    grReference: 'GR-4022',
    currentStage: 'PENDING APPROVAL',
    activeAgent: 'Approval Orchestrator',
    lastUpdated: '09:14:23Z',
    auditTrail: [
      {
        timestamp: '09:14:22',
        agent: 'Payables Agent',
        action: '3-way match completed',
        result: 'CLEAN'
      },
      {
        timestamp: '09:14:23',
        agent: 'Approval Orchestrator',
        action: 'Routed to VP Finance',
        result: 'Awaiting response'
      }
    ],
    matchDetails: {
      invoiceItems: [
        { id: '1', item: 'Mechanical Keyboards (Pro Edition)', qty: 100, price: 120, total: 12000 },
        { id: '2', item: 'UltraWide Curved Monitor 34"', qty: 50, price: 250, total: 12500 }
      ],
      poItems: [
        { item: 'Mechanical Keyboards (Pro Edition)', qty: 100, price: 120, total: 12000 },
        { item: 'UltraWide Curved Monitor 34"', qty: 50, price: 250, total: 12500 }
      ],
      grItems: [
        { item: 'Mechanical Keyboards (Pro Edition)', qty: 100 },
        { item: 'UltraWide Curved Monitor 34"', qty: 50 }
      ],
      status: 'CLEAN'
    },
    approvalDetails: {
      policyApplied: 'Amount > $10,000 requires VIP/Senior VP Approval',
      approverName: 'Sarah Jenkins',
      approverRole: 'Senior VP of Finance',
      approverContact: 's.jenkins@finflow-corp.com',
      slaMinutesTotal: 300,
      slaMinutesRemaining: 272, // 4 hours 32 mins
      timelineStatus: 'Awaiting Decision',
      costCenter: 'IT-ADMIN-04 (New York Office)',
      businessPurpose: 'Aesthetic hardware upgrade for engineering team desk configurations.'
    },
    reconciliationDetails: {
      bankReference: 'N/A',
      paymentDate: 'N/A',
      glAccount: '102100 - Citi Operating Account',
      matchStatus: 'UNMATCHED'
    }
  },
  {
    id: 'TXN-1041',
    vendorName: 'Apex Logistics',
    invoiceNumber: 'INV-1002',
    amount: 8200,
    poReference: 'PO-8271',
    grReference: 'GR-9081',
    currentStage: 'MATCHING',
    activeAgent: 'Payables Agent',
    lastUpdated: '07:15:13Z',
    auditTrail: [
      {
        timestamp: '07:15:10',
        agent: 'Payables Agent',
        action: 'Invoice received in queue',
        result: 'Initialized'
      },
      {
        timestamp: '07:15:12',
        agent: 'Payables Agent',
        action: 'Automatic 3-way match run',
        result: 'MISMATCH DETECTED'
      },
      {
        timestamp: '07:15:13',
        agent: 'Payables Agent',
        action: 'Quantity variance flagged on GR',
        result: 'EXCEPTION'
      }
    ],
    matchDetails: {
      invoiceItems: [
        { id: '1', item: 'Regional Expedited Courier Delivery', qty: 10, price: 820, total: 8200 }
      ],
      poItems: [
        { item: 'Regional Expedited Courier Delivery', qty: 10, price: 820, total: 8200 }
      ],
      grItems: [
        { item: 'Regional Expedited Courier Delivery', qty: 8 } // Under-delivered
      ],
      status: 'MISMATCH',
      discrepancy: {
        field: 'Quantity',
        column: 'GR',
        message: 'Goods Receipt confirms only 8 transport runs completed, but vendor invoiced for 10.'
      },
      emailDraft: `To: billing@apex-logistics.com
Subject: Notice of Invoice Quantity Discrepancy - INV-1002 (PO-8271)

Dear Billing Team,

During our standard automated 3-way audit of invoice INV-1002 (PO-8271) representing specialized logistics freight, we identified a quantity variance:

- Invoiced Quantity: 10 Runs ($8,200)
- Verified Receipts: 8 Runs ($6,560) under GR-9081

Please review your delivery logs. We request that you either provide validated proof-of-delivery for the 2 pending runs or release a corrected credit memo for $1,640 so we can process immediate payment.

Warm regards,
FinFlow Automated payables audit`
    },
    approvalDetails: {
      policyApplied: 'Amount < $10,000 requires Regional Logistics Supervisor',
      approverName: 'Austin Brody',
      approverRole: 'Logistics Supervisor',
      approverContact: 'a.brody@finflow-corp.com',
      slaMinutesTotal: 480,
      slaMinutesRemaining: 480,
      timelineStatus: 'Submitted',
      costCenter: 'LOG-OPS-60 (Warehouse East)',
      businessPurpose: 'Inbound raw component transportation logistics.'
    },
    reconciliationDetails: {
      bankReference: 'N/A',
      paymentDate: 'N/A',
      glAccount: '102100 - Citi Operating Account',
      matchStatus: 'UNMATCHED'
    }
  },
  {
    id: 'TXN-1040',
    vendorName: 'CoreTech Solutions',
    invoiceNumber: 'INV-0382',
    amount: 61000,
    poReference: 'PO-2290',
    grReference: 'GR-3118',
    currentStage: 'RECONCILING',
    activeAgent: 'Reconciliation Agent',
    lastUpdated: '07:05:10Z',
    auditTrail: [
      {
        timestamp: 'Yesterday 14:10:05',
        agent: 'Payables Agent',
        action: '3-way match completed',
        result: 'CLEAN'
      },
      {
        timestamp: 'Yesterday 14:12:00',
        agent: 'Approval Orchestrator',
        action: 'Routed to Chief Financial Officer',
        result: 'Awaiting response'
      },
      {
        timestamp: 'Yesterday 16:35:12',
        agent: 'Approval Orchestrator',
        action: 'Invoice approved by CFO Marcus Sterling',
        result: 'APPROVED'
      },
      {
        timestamp: 'Today 06:12:00',
        agent: 'Approval Orchestrator',
        action: 'ACH payment file sent to bank',
        result: 'OUTSTANDING'
      },
      {
        timestamp: 'Today 07:05:00',
        agent: 'Reconciliation Agent',
        action: 'Scanning Citigroup API feeds',
        result: 'Settlement matching'
      },
      {
        timestamp: 'Today 07:05:10',
        agent: 'Reconciliation Agent',
        action: 'Located clear transaction matching Citibank #910248231',
        result: 'UNMATCHED IN GENERAL LEDGER'
      }
    ],
    matchDetails: {
      invoiceItems: [
        { id: '1', item: 'Enterprise Database Cloud Migration Package', qty: 1, price: 61000, total: 61000 }
      ],
      poItems: [
        { item: 'Enterprise Database Cloud Migration Package', qty: 1, price: 61000, total: 61000 }
      ],
      grItems: [
        { item: 'Enterprise Database Cloud Migration Package', qty: 1 }
      ],
      status: 'CLEAN'
    },
    approvalDetails: {
      policyApplied: 'Amount > $50,000 requires CFO Sign-off',
      approverName: 'Marcus Sterling',
      approverRole: 'Chief Financial Officer',
      approverContact: 'm.sterling@finflow-corp.com',
      slaMinutesTotal: 1440,
      slaMinutesRemaining: 0,
      timelineStatus: 'Done',
      costCenter: 'CORP-INFRA-10 (Global Cloud)',
      businessPurpose: 'Strategic transition of critical relational databases to highly resilient architecture.'
    },
    reconciliationDetails: {
      bankReference: 'FT-910248231',
      paymentDate: '2026-06-04',
      glAccount: '101200 - Citibank Operating Account',
      matchStatus: 'UNMATCHED',
      unmatchedReason: 'timing difference'
    }
  },
  {
    id: 'TXN-1039',
    vendorName: 'Vantage Office Co',
    invoiceNumber: 'INV-8921',
    amount: 3100,
    poReference: 'PO-1022',
    grReference: 'GR-0919',
    currentStage: 'CLOSED',
    activeAgent: 'None',
    lastUpdated: '09:05:00Z',
    auditTrail: [
      {
        timestamp: 'Jun 2, 09:12:05',
        agent: 'Payables Agent',
        action: '3-way match completed',
        result: 'CLEAN'
      },
      {
        timestamp: 'Jun 2, 10:14:00',
        agent: 'Approval Orchestrator',
        action: 'Approve signature received',
        result: 'APPROVED'
      },
      {
        timestamp: 'Jun 2, 12:00:00',
        agent: 'Approval Orchestrator',
        action: 'Automated bank clearing ACH sent',
        result: 'DISBURSED'
      },
      {
        timestamp: 'Jun 3, 09:02:00',
        agent: 'Reconciliation Agent',
        action: 'Statement matched to journal invoice',
        result: 'CLEARED'
      },
      {
        timestamp: 'Jun 3, 09:05:00',
        agent: 'Reconciliation Agent',
        action: 'Bank ledger cleared, closing transaction',
        result: 'CLOSED'
      }
    ],
    matchDetails: {
      invoiceItems: [
        { id: '1', item: 'Executive Ergonomic Swivel Mesh Chair', qty: 4, price: 775, total: 3100 }
      ],
      poItems: [
        { item: 'Executive Ergonomic Swivel Mesh Chair', qty: 4, price: 775, total: 3100 }
      ],
      grItems: [
        { item: 'Executive Ergonomic Swivel Mesh Chair', qty: 4 }
      ],
      status: 'CLEAN'
    },
    approvalDetails: {
      policyApplied: 'Amount < $5,000 auto-assigned to Office Director',
      approverName: 'Kelly vance',
      approverRole: 'Office Director',
      approverContact: 'k.vance@finflow-corp.com',
      slaMinutesTotal: 480,
      slaMinutesRemaining: 0,
      timelineStatus: 'Done',
      costCenter: 'OP-OFFICE-WEST (Seattle)',
      businessPurpose: 'Replacing worn seating fixtures in active breakout rooms.'
    },
    reconciliationDetails: {
      bankReference: 'FT-881290312',
      paymentDate: '2026-06-02',
      glAccount: '501200 - Office Equipment Expenses',
      matchStatus: 'MATCHED',
      postedToGL: true
    }
  }
];

export const RECENT_LEDGER_ITEMS: LedgerItem[] = [
  { id: 'GL-9931', date: '2026-06-03', vendor: 'Vantage Office Co', amount: 3100, account: '501200 - Office Equipment Expenses', status: 'CLEARED' },
  { id: 'GL-9930', date: '2026-06-01', vendor: 'Hale Properties', amount: 14500, account: '501000 - Facility Rent Expenses', status: 'CLEARED' },
  { id: 'GL-9929', date: '2026-05-28', vendor: 'Cascade Energy', amount: 4120, account: '501400 - Utilities Expenses', status: 'CLEARED' },
  { id: 'GL-9928', date: '2026-05-27', vendor: 'Global Telecom', amount: 1250, account: '501500 - Communication & Network', status: 'CLEARED' },
  { id: 'GL-9927', date: '2026-05-25', vendor: 'Delta Tech Partners', amount: 19800, account: '502000 - Professional IT Consult', status: 'CLEARED' }
];

export const VENDOR_PRESETS = [
  {
    vendorName: 'Zephyr Manufacturing',
    amount: 14200,
    poReference: 'PO-3901',
    grReference: 'GR-1290',
    costCenter: 'MFG-LINE-2 (Chicago)',
    businessPurpose: 'Replacement turbine nozzles and tooling seals.',
    items: [
      { item: 'Industrial Turbine Seals', qty: 200, price: 50, total: 10000 },
      { item: 'Calibration Tooling Jet-Set', qty: 2, price: 2100, total: 4200 }
    ],
    policy: 'Amount > $10,000 requires Engineering VP',
    approverName: 'Gregory Finch',
    approverRole: 'VP Product Engineering',
    approverContact: 'g.finch@finflow-corp.com'
  },
  {
    vendorName: 'Summit Media Agency',
    amount: 4500,
    poReference: 'PO-4482',
    grReference: 'GR-4820',
    costCenter: 'MKT-GLOBAL (San Francisco)',
    businessPurpose: 'Quarterly optimization consulting fee for search engines.',
    items: [
      { item: 'Consulting Retainer & Audit', qty: 1, price: 4500, total: 4500 }
    ],
    policy: 'Amount < $5,000 requires Brand Lead',
    approverName: 'Fiona Gallagher',
    approverRole: 'Director of Brand Marketing',
    approverContact: 'f.gallagher@finflow-corp.com'
  }
];
