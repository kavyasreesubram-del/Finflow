export type StageType = 'MATCHING' | 'PENDING APPROVAL' | 'APPROVED' | 'RECONCILING' | 'CLOSED';

export interface AuditLog {
  timestamp: string;
  agent: string;
  action: string;
  result: string;
}

export interface LineItem {
  id: string;
  item: string;
  qty: number;
  price: number;
  total: number;
}

export interface POItem {
  item: string;
  qty: number;
  price: number;
  total: number;
}

export interface GRItem {
  item: string;
  qty: number;
}

export interface MatchDetails {
  invoiceItems: LineItem[];
  poItems: POItem[];
  grItems: GRItem[];
  status: 'CLEAN' | 'MISMATCH';
  discrepancy?: {
    field: string;
    column: 'Invoice' | 'PO' | 'GR';
    message: string;
  };
  emailDraft?: string;
  supplierEmailed?: boolean;
}

export interface ApprovalDetails {
  policyApplied: string;
  approverName: string;
  approverRole: string;
  approverContact: string;
  slaMinutesTotal: number;
  slaMinutesRemaining: number;
  timelineStatus: 'Submitted' | 'Notified' | 'Awaiting Decision' | 'Done';
  costCenter: string;
  businessPurpose: string;
  approverNotes?: string;
  escalated?: boolean;
}

export interface ReconciliationDetails {
  bankReference: string;
  paymentDate: string;
  glAccount: string;
  matchStatus: 'MATCHED' | 'UNMATCHED';
  unmatchedReason?: 'timing difference' | 'amount mismatch' | 'missing reference';
  postedToGL?: boolean;
}

export interface Transaction {
  id: string;
  vendorName: string;
  invoiceNumber: string;
  amount: number;
  poReference: string;
  grReference: string;
  currentStage: StageType;
  activeAgent: 'Payables Agent' | 'Approval Orchestrator' | 'Reconciliation Agent' | 'None';
  lastUpdated: string;
  auditTrail: AuditLog[];
  matchDetails: MatchDetails;
  approvalDetails: ApprovalDetails;
  reconciliationDetails: ReconciliationDetails;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'Payables Agent' | 'Approval Orchestrator' | 'Reconciliation Agent' | 'System';
  text: string;
  timestamp: string;
}

export interface LedgerItem {
  id: string;
  date: string;
  vendor: string;
  amount: number;
  account: string;
  status: string;
}
