import React, { useState, useEffect } from 'react';
import { 
  DollarSign, 
  ArrowRight, 
  Clock, 
  Check, 
  X, 
  AlertTriangle, 
  Send, 
  Plus, 
  Database, 
  Search, 
  FileText, 
  CheckCircle2, 
  ShieldAlert, 
  FileCheck2, 
  UploadCloud, 
  ChevronRight,
  User,
  RefreshCw,
  SlidersHorizontal,
  ThumbsUp,
  Mail,
  ChevronLeft
} from 'lucide-react';
import { INITIAL_TRANSACTIONS, RECENT_LEDGER_ITEMS, VENDOR_PRESETS } from './data';
import { Transaction, AuditLog, StageType, ChatMessage, LedgerItem } from './types';

export default function App() {
  // Navigation & View States
  const [activeTab, setActiveTab] = useState<'payables' | 'approval' | 'reconciliation'>('payables');
  const [payablesView, setPayablesView] = useState<'queue' | 'review'>('queue');
  
  // High-fidelity active memory
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    // Inject some helpful extra fields to map directly to the user requirements for the columns
    return INITIAL_TRANSACTIONS.map(tx => {
      // Add custom dates and details to existing records if missing
      return {
        ...tx,
        // Fallback items if not set
        invoiceDate: tx.id === 'TXN-1042' ? '2026-06-03' : tx.id === 'TXN-1041' ? '2026-06-01' : '2026-05-28',
        postingDate: tx.id === 'TXN-1042' ? '2026-06-04' : tx.id === 'TXN-1041' ? '2026-06-02' : '2026-06-01',
        paymentTerm: tx.id === 'TXN-1042' ? 'Net 30' : tx.id === 'TXN-1041' ? 'Net 45' : 'Net 15',
        slaText: tx.id === 'TXN-1042' ? '12D REMAINING' : tx.id === 'TXN-1041' ? '9D OVERDUE' : 'COMPLETED',
        slaStatus: tx.id === 'TXN-1042' ? 'remaining' : tx.id === 'TXN-1041' ? 'overdue' : 'completed',
        payerName: tx.id === 'TXN-1042' ? 'Sarah Jenkins' : tx.id === 'TXN-1041' ? 'Austin Brody' : 'Kelly Vance',
        purchaseType: tx.id === 'TXN-1042' ? 'Goods' : tx.id === 'TXN-1041' ? 'Logistics' : 'Services',
        aiConfidence: tx.id === 'TXN-1041' ? 74 : 98
      } as any;
    });
  });

  const [activeTxnId, setActiveTxnId] = useState<string>('TXN-1042');
  const [selectedPayablesInvoiceId, setSelectedPayablesInvoiceId] = useState<string>('TXN-1041');
  const [ledger, setLedger] = useState<LedgerItem[]>(RECENT_LEDGER_ITEMS);

  // Tab 1 (Payables) Filters state
  const [filterPurchaseType, setFilterPurchaseType] = useState<string>('All');
  const [filterPaymentStatus, setFilterPaymentStatus] = useState<string>('All');
  const [filterAiConfidence, setFilterAiConfidence] = useState<string>('All');

  // Tab 2 (Approval) Queue state
  const [approvalFilter, setApprovalFilter] = useState<'All' | 'Exceptions' | 'Closed'>('All');

  // Chat window state (Right slide overlay)
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [activeAgentBot, setActiveAgentBot] = useState<'Payables Agent' | 'Approval Orchestrator' | 'Reconciliation Agent'>('Payables Agent');
  const [chatMessages, setChatMessages] = useState<Record<string, ChatMessage[]>>({
    'Payables Agent': [
      { id: '1', sender: 'Payables Agent', text: 'Hello! I am scanning all invoices matching line-level Purchase Orders and Received Slips for exceptions.', timestamp: '11:15:00' }
    ],
    'Approval Orchestrator': [
      { id: '1', sender: 'Approval Orchestrator', text: 'Hi, I handle workflow delegation and escalation checks for Tier limits. Select an transaction to run audit checks.', timestamp: '11:16:00' }
    ],
    'Reconciliation Agent': [
      { id: '1', sender: 'Reconciliation Agent', text: 'Operational account tracking online. I am listening for Citibank operating ACH reference matching cycles.', timestamp: '11:17:00' }
    ],
  });
  const [isChatLoading, setIsChatLoading] = useState(false);

  // Custom document uploader simulation modal
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<{name: string, type: 'Invoice' | 'PO' | 'GR' | null}[]>([]);
  const [uploadScenario, setUploadScenario] = useState<'clean' | 'mismatch'>('clean');
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  // Suggested solutions drawer state
  const [suggestedDraftMsg, setSuggestedDraftMsg] = useState<string | null>(null);

  // Approver decision confirmation inline state
  const [approverNotes, setApproverNotes] = useState<string>('');
  const [isNoteFocused, setIsNoteFocused] = useState(false);

  // Live UTC Clock simulation
  const [systemTime, setSystemTime] = useState<string>(new Date().toISOString());
  useEffect(() => {
    const clock = setInterval(() => {
      setSystemTime(new Date().toISOString());
    }, 1000);
    return () => clearInterval(clock);
  }, []);

  // Sync selected agent chat based on current tab
  useEffect(() => {
    if (activeTab === 'payables') {
      setActiveAgentBot('Payables Agent');
    } else if (activeTab === 'approval') {
      setActiveAgentBot('Approval Orchestrator');
    } else {
      setActiveAgentBot('Reconciliation Agent');
    }
  }, [activeTab]);

  // Current active transaction computed properties
  const activeTxn = transactions.find(t => t.id === activeTxnId) || transactions[0];
  const selectedPayablesInvoice = transactions.find(t => t.id === selectedPayablesInvoiceId) || transactions.find(t => t.id === 'TXN-1041') || transactions[0];

  // Resolve actions simulations
  const handleResolveAction = (actionType: 'credit' | 'accept' | 'escalate') => {
    // Generate simulated notification log
    const updated = transactions.map(tx => {
      if (tx.id === selectedPayablesInvoiceId) {
        let actionMsg = "";
        let nextStage: StageType = tx.currentStage;
        let nextAgent = tx.activeAgent;

        if (actionType === 'credit') {
          actionMsg = "Requested $1,640 Credit Note from supplier. Marked under dispute resolution.";
          nextStage = 'PENDING APPROVAL'; 
          nextAgent = 'Approval Orchestrator';
        } else if (actionType === 'accept') {
          actionMsg = "Discrepancy overwritten: accepted shortfall of 2 runs with direct ledger adjustment.";
          nextStage = 'PENDING APPROVAL';
          nextAgent = 'Approval Orchestrator';
        } else {
          actionMsg = "Escalated exception to Regional Accounts Payable Team and General Manager.";
          nextStage = 'PENDING APPROVAL';
          nextAgent = 'Approval Orchestrator';
        }

        const newAudit: AuditLog = {
          timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }),
          agent: 'Payables Agent',
          action: 'Discrepancy Remediation Selected',
          result: actionMsg
        };

        return {
          ...tx,
          currentStage: nextStage,
          activeAgent: nextAgent,
          auditTrail: [...tx.auditTrail, newAudit],
          lastUpdated: new Date().toLocaleTimeString('en-US', { hour12: false }) + 'Z'
        };
      }
      return tx;
    });

    setTransactions(updated);
    setPayablesView('queue');
    setSuggestedDraftMsg(null);
    
    // Inject success message in system
    alert(`Success: Invoice ${selectedPayablesInvoiceId} exception processed with action code: ${actionType.toUpperCase()}. Routing context updated inside workflow ledger.`);
  };

  // Perform Gemini Chat calls or local simulation
  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;

    const userMsg: ChatMessage = {
      id: Math.random().toString(),
      sender: 'user',
      text: chatInput,
      timestamp: new Date().toLocaleTimeString('en-US', { hour12: false })
    };

    setChatMessages(prev => ({
      ...prev,
      [activeAgentBot]: [...(prev[activeAgentBot] || []), userMsg]
    }));
    setChatInput('');
    setIsChatLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMsg.text,
          activeAgentName: activeAgentBot,
          activeTransaction: activeTab === 'payables' ? selectedPayablesInvoice : activeTxn
        })
      });

      if (response.ok) {
        const data = await response.json();
        const botMsg: ChatMessage = {
          id: Math.random().toString(),
          sender: activeAgentBot,
          text: data.text || 'Context analyzed. Please continue with your invoice review.',
          timestamp: new Date().toLocaleTimeString('en-US', { hour12: false })
        };
        setChatMessages(prev => ({ ...prev, [activeAgentBot]: [...(prev[activeAgentBot] || []), botMsg] }));
      } else {
        throw new Error('Fallback response needed');
      }
    } catch (e) {
      setTimeout(() => {
        let reply = "";
        if (activeAgentBot === 'Payables Agent') {
          reply = `Recognized query on "${selectedPayablesInvoice.vendorName}" (${selectedPayablesInvoice.id}). Current 3-Way status: ${selectedPayablesInvoice.matchDetails.status}. Let me know if you would like me to draft an email or execute a short discrepancy adjustment.`;
        } else if (activeAgentBot === 'Approval Orchestrator') {
          reply = `Reviewing governance card for ${activeTxn.id}. The required approval limit is verified. Waiting for sign-off assignee: Sarah Jenkins. Click Approve Invoice to proceed.`;
        } else {
          reply = `The bank ledger references are scanned against Citibank wire feed FT-910248231. Status matches 100%. Ready to trigger reconciliation post ledger pipeline.`;
        }
        
        const botMsg: ChatMessage = {
          id: Math.random().toString(),
          sender: activeAgentBot,
          text: reply,
          timestamp: new Date().toLocaleTimeString('en-US', { hour12: false })
        };
        setChatMessages(prev => ({ ...prev, [activeAgentBot]: [...(prev[activeAgentBot] || []), botMsg] }));
      }, 500);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Document simulation upload dispatch
  const handleMockUploadFile = (fileType: 'Invoice' | 'PO' | 'GR') => {
    const nameMap = {
      Invoice: 'INV_DRAFT_8812_APEX.pdf',
      PO: 'PO_MATCH_8812_REQS.csv',
      GR: 'GOODS_RECEIPT_8812_CONFIRM.png'
    };
    setUploadedFiles(prev => [...prev, { name: nameMap[fileType], type: fileType }]);
  };

  const handleExecuteMockIngest = () => {
    if (uploadedFiles.length === 0) {
      alert("Please upload at least one document (Invoice, PO, or GR Receipt) to run automated matching.");
      return;
    }

    setUploadProgress(10);
    const interval = setInterval(() => {
      setUploadProgress(p => {
        if (p === null) return null;
        if (p >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            // Generate a brand new transaction in the list
            const newTxnId = `TXN-${Math.floor(1043 + Math.random() * 8000)}`;
            const isClean = uploadScenario === 'clean';
            
            const newInvoice: Transaction = {
              id: newTxnId,
              vendorName: uploadScenario === 'clean' ? 'Alpha Tech Distribution' : 'Quantum Global Freight',
              invoiceNumber: `INV-${Math.floor(2000 + Math.random() * 7000)}`,
              amount: uploadScenario === 'clean' ? 14200 : 9800,
              poReference: `PO-${Math.floor(4000 + Math.random() * 5000)}`,
              grReference: `GR-${Math.floor(4000 + Math.random() * 5000)}`,
              currentStage: 'MATCHING',
              activeAgent: 'Payables Agent',
              lastUpdated: new Date().toLocaleTimeString('en-US', { hour12: false }) + 'Z',
              auditTrail: [
                {
                  timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }),
                  agent: 'Payables Agent',
                  action: 'Ingested raw scanner OCR parameters',
                  result: `Ingesting ${uploadedFiles.length} matched payloads`
                },
                {
                  timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }),
                  agent: 'Payables System',
                  action: '3-way rule analysis completed',
                  result: isClean ? '3-WAY MATCH SUCCESSFUL (CLEAN)' : 'VARIANCE DETECTED (QUANTITY SHORTFALL)'
                }
              ],
              matchDetails: {
                invoiceItems: [
                  { id: '1', item: uploadScenario === 'clean' ? 'Industrial Servers Level-3A' : 'High Performance Coolant Units', qty: 10, price: uploadScenario === 'clean' ? 1420 : 980, total: uploadScenario === 'clean' ? 14200 : 9800 }
                ],
                poItems: [
                  { item: uploadScenario === 'clean' ? 'Industrial Servers Level-3A' : 'High Performance Coolant Units', qty: 10, price: uploadScenario === 'clean' ? 1420 : 980, total: uploadScenario === 'clean' ? 14200 : 9800 }
                ],
                grItems: [
                  { item: uploadScenario === 'clean' ? 'Industrial Servers Level-3A' : 'High Performance Coolant Units', qty: isClean ? 10 : 7 } // short units
                ],
                status: isClean ? 'CLEAN' : 'MISMATCH',
                discrepancy: isClean ? undefined : {
                  field: 'Quantity',
                  column: 'GR',
                  message: 'Goods received confirms only 7 cooler tanks arrived compared to invoice 10 billed quantity.'
                },
                emailDraft: `To: ar@quantum-freight.com
Subject: Discrepancy Notice for Invoice - QUANTUM FREIGHT
Dear Quantum billing, our automated 3-way check detected that only 7 units of Cooling Units were logged by our East Warehouse registry under PO, while 10 were invoiced. Please verify or issue a credit note for $2,940.`
              },
              approvalDetails: {
                policyApplied: 'Standard rule audit for warehouse procurement limits > $5,000',
                approverName: 'Sarah Jenkins',
                approverRole: 'VP of Finance',
                approverContact: 's.jenkins@finflow-cop.com',
                slaMinutesTotal: 180,
                slaMinutesRemaining: 175,
                timelineStatus: 'Submitted',
                costCenter: 'PROCUREMENT-WEST-GLO',
                businessPurpose: 'Server array replacement deployment cooling arrays.'
              },
              reconciliationDetails: {
                bankReference: 'N/A',
                paymentDate: 'N/A',
                glAccount: '102100 - Citi Operating Account',
                matchStatus: 'UNMATCHED'
              }
            } as any;

            setTransactions(prev => [newInvoice, ...prev]);
            setSelectedPayablesInvoiceId(newTxnId);
            setUploadProgress(null);
            setUploadedFiles([]);
            setShowUploadModal(false);
            setPayablesView('review'); // Bring user directly to view the match results!
          }, 600);
        }
        return p + 15;
      });
    }, 120);
  };

  // Filter conditions computed lists
  const filteredInvoiceQueue = transactions.filter(tx => {
    // Top-level filters matching Payables requirements
    const matchesPurchaseType = filterPurchaseType === 'All' || (tx as any).purchaseType === filterPurchaseType;
    
    // Status resolution filter
    let matchesStatus = true;
    if (filterPaymentStatus !== 'All') {
      if (filterPaymentStatus === 'Exception') {
        matchesStatus = tx.matchDetails.status === 'MISMATCH';
      } else if (filterPaymentStatus === 'Under Review') {
        matchesStatus = tx.currentStage === 'PENDING APPROVAL';
      } else if (filterPaymentStatus === 'Closed') {
        matchesStatus = tx.currentStage === 'CLOSED';
      }
    }

    // AI Confidence filter
    let matchesConfidence = true;
    if (filterAiConfidence !== 'All') {
      const conf = (tx as any).aiConfidence || 95;
      if (filterAiConfidence === 'High') matchesConfidence = conf >= 95;
      if (filterAiConfidence === 'Medium') matchesConfidence = conf >= 80 && conf < 95;
      if (filterAiConfidence === 'Low') matchesConfidence = conf < 80;
    }

    return matchesPurchaseType && matchesStatus && matchesConfidence;
  });

  // Approval filters computed lists
  const filteredApprovalList = transactions.filter(tx => {
    if (approvalFilter === 'All') return tx.currentStage !== 'CLOSED';
    if (approvalFilter === 'Exceptions') return tx.matchDetails.status === 'MISMATCH' && tx.currentStage !== 'CLOSED';
    if (approvalFilter === 'Closed') return tx.currentStage === 'CLOSED';
    return true;
  });

  // Action executed inside Approval workflow card
  const handleApproveInvoice = (disputed: boolean) => {
    setTransactions(prev => {
      return prev.map(t => {
        if (t.id === activeTxnId) {
          const newStage: StageType = disputed ? 'MATCHING' : 'RECONCILING';
          const newAgent = disputed ? 'Payables Agent' : 'Reconciliation Agent';
          const trailMsg = disputed 
            ? `Rejected & Disputed by ${activeTxn.approvalDetails.approverName}. Note: ${approverNotes || 'None'}` 
            : `Approved by VIP Governance signoff: ${activeTxn.approvalDetails.approverName}. Note: ${approverNotes || 'Cleared for release'}`;

          const newAudit: AuditLog = {
            timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }),
            agent: 'Approval Orchestrator',
            action: disputed ? 'REJECTED' : 'APPROVED',
            result: trailMsg
          };

          return {
            ...t,
            currentStage: newStage,
            activeAgent: newAgent,
            auditTrail: [...t.auditTrail, newAudit],
            lastUpdated: new Date().toLocaleTimeString('en-US', { hour12: false }) + 'Z',
            approvalDetails: {
              ...t.approvalDetails,
              timelineStatus: 'Done',
              approverNotes: approverNotes || 'Invoice matched and authorised.'
            }
          };
        }
        return t;
      });
    });

    setApproverNotes('');
    alert(disputed 
      ? `Transaction ${activeTxnId} disputed. Dispatched back to matches queue for adjustment.` 
      : `Transaction Approved! Advanced to Reconciliation Clearing stage.`
    );
  };

  // Action executed inside Reconciliation panel
  const handlePostToGL = () => {
    // Generate new ledger element
    const newLedgerItem: LedgerItem = {
      id: `GL-${Math.floor(125000 + Math.random() * 90000)}`,
      date: new Date().toISOString().substring(0, 10),
      vendor: activeTxn.vendorName,
      amount: activeTxn.amount,
      account: activeTxn.reconciliationDetails.glAccount || '102100 - Citi Operating',
      status: 'CLEARED'
    };

    setLedger(prev => [newLedgerItem, ...prev]);

    setTransactions(prev => {
      return prev.map(t => {
        if (t.id === activeTxn.id) {
          const newAudit: AuditLog = {
            timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }),
            agent: 'Reconciliation Agent',
            action: 'Post Clearing Completed',
            result: `Cleared Citibank Operating Account entries. Ledger ID generated: ${newLedgerItem.id}`
          };
          return {
            ...t,
            currentStage: 'CLOSED',
            activeAgent: 'None',
            lastUpdated: new Date().toLocaleTimeString('en-US', { hour12: false }) + 'Z',
            auditTrail: [...t.auditTrail, newAudit],
            reconciliationDetails: {
              ...t.reconciliationDetails,
              matchStatus: 'MATCHED',
              postedToGL: true,
              bankReference: 'CITI-ACH-2026-FT91024'
            }
          };
        }
        return t;
      });
    });

    alert(`Successfully Post to General Ledger ledger reference: ${newLedgerItem.id}. All matches locked and closed.`);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-700 flex flex-col font-sans select-none overflow-x-hidden">
      
      {/* Dynamic Sub-header Status Indicator Line (Professional Polish) */}
      <div className="bg-white border-b border-slate-200 px-6 py-2.5 flex items-center justify-between text-xs font-mono tracking-tight shrink-0">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 text-blue-700 font-semibold">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-600 animate-pulse"></span>
            ACTIVE NETWORK: CORE ENTERPRISES
          </span>
          <span className="text-slate-300">|</span>
          <span className="text-slate-500 font-medium">LEDGERS VALIDATED: 100% INTERNAL AUDIT OK</span>
        </div>
        <div className="flex items-center gap-4 text-slate-500">
          <div className="flex items-center gap-1">
            <Clock size={12} className="text-slate-400" />
            <span className="text-slate-450 text-[11px]">UTC DATE STAMP:</span>
            <span className="text-slate-700 font-semibold">{systemTime}</span>
          </div>
          <span className="text-slate-300">|</span>
          <span className="text-emerald-600 font-semibold cursor-pointer hover:underline flex items-center gap-1" onClick={() => setIsChatOpen(true)}>
            <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full"></span>
            Agent Chat Ready
          </span>
        </div>
      </div>

      {/* Primary Top Navigation Tab Bar */}
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 shadow-xs">
        <div className="flex items-center gap-4">
          <div className="p-2 bg-gradient-to-tr from-blue-700 to-indigo-500 rounded-lg shadow-sm text-white">
            <Database size={20} />
          </div>
          <div>
            <span className="font-bold text-slate-900 tracking-wider text-sm block">FINFLOW ENGINE</span>
            <span className="text-[10px] text-slate-500 font-semibold">Autonomous AP, Workflow Governance & Reconciliation</span>
          </div>
        </div>

        {/* The Three Main Requested Top-Level Tab Selectors */}
        <div className="flex bg-slate-100 border border-slate-200 rounded-xl p-1 gap-1">
          <button 
            id="tab-payables"
            onClick={() => { setActiveTab('payables'); setPayablesView('queue'); }}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'payables'
                ? 'bg-white text-blue-700 shadow-sm border border-slate-200/40'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200/40'
            }`}
          >
            <FileText size={14} />
            <span>1. Payables Agent</span>
          </button>

          <button 
            id="tab-approval"
            onClick={() => { setActiveTab('approval'); }}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'approval'
                ? 'bg-white text-blue-700 shadow-sm border border-slate-200/40'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200/40'
            }`}
          >
            <ShieldAlert size={14} />
            <span>2. Approval Orchestrator</span>
          </button>

          <button 
            id="tab-reconciliation"
            onClick={() => { setActiveTab('reconciliation'); }}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'reconciliation'
                ? 'bg-white text-blue-700 shadow-sm border border-slate-200/40'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200/40'
            }`}
          >
            <CheckCircle2 size={14} />
            <span>3. Reconciliation Agent</span>
          </button>
        </div>

        {/* Global stats and trigger */}
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowUploadModal(true)}
            id="global-upload-btn"
            className="bg-white border border-slate-200 text-xs font-semibold px-3 py-1.5 rounded-lg text-slate-700 hover:bg-slate-50 transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <UploadCloud size={13} className="text-blue-600" />
            <span>Document Ingestion</span>
          </button>
          
          <button 
            onClick={() => setIsChatOpen(!isChatOpen)}
            className="relative bg-blue-50 hover:bg-blue-100 px-3.5 py-1.5 rounded-lg text-xs font-bold border border-blue-200 text-blue-700 flex items-center gap-2 cursor-pointer transition-all shadow-xs"
          >
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping"></span>
            <span>Agent Assistant</span>
          </button>
        </div>
      </header>

      {/* Main Multi-Tab Space */}
      <main className="flex-1 flex overflow-hidden min-h-0 relative">

        {/* ======================================= */}
        {/* TAB 1: PAYABLES AGENT WORKFLOW          */}
        {/* ======================================= */}
        {activeTab === 'payables' && (
          <div className="flex-1 flex flex-col p-6 overflow-y-auto bg-transparent" id="tab-content-payables">
            {payablesView === 'queue' ? (
              
              /* View A: The Invoice Queue (Default View) */
              <div id="payables-view-queue" className="flex-1 flex flex-col gap-6 animate-fadeIn">
                
                {/* Metrics top strip */}
                <div className="grid grid-cols-4 gap-4">
                  <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-xs">
                    <span className="text-[10px] text-slate-500 font-semibold tracking-wider block">SCANNER STATUS</span>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="text-xl font-bold text-slate-900 font-sans">ONLINE</span>
                      <span className="text-xs text-emerald-600 font-semibold">99.8% Efficiency</span>
                    </div>
                  </div>
                  <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-xs">
                    <span className="text-[10px] text-slate-500 font-semibold tracking-wider block">UNMATCHED DETECTOR</span>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="text-xl font-bold text-blue-600 font-sans">1 FLAG</span>
                      <span className="text-xs text-slate-500 font-medium">Apex Logistics</span>
                    </div>
                  </div>
                  <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-xs">
                    <span className="text-[10px] text-slate-500 font-semibold tracking-wider block font-sans">AI EXTRACTION METRICS</span>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="text-xl font-bold text-slate-900 font-sans">94%</span>
                      <span className="text-xs text-slate-500 font-medium">Avg Confidence</span>
                    </div>
                  </div>
                  <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-xs">
                    <span className="text-[10px] text-slate-500 font-semibold tracking-wider block">OLDEST OUTSTANDING</span>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="text-xl font-bold text-rose-600 font-sans">9D Overdue</span>
                      <span className="text-xs text-slate-500 font-medium">Escalated</span>
                    </div>
                  </div>
                </div>

                {/* Top Action Filter Bar */}
                <div className="bg-white border border-slate-200 p-4 rounded-xl flex flex-wrap items-center justify-between gap-4 shadow-xs">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                      <SlidersHorizontal size={13} className="text-slate-400" />
                      Audits Filter:
                    </span>
                    
                    {/* Top Level Filters: Purchase Type, Payment Status, AI Confidence */}
                    <div className="flex items-center gap-2">
                      <select 
                        id="filter-type"
                        className="bg-white border border-slate-250 text-xs px-2.5 py-1.5 rounded-lg text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        value={filterPurchaseType}
                        onChange={(e) => setFilterPurchaseType(e.target.value)}
                      >
                        <option value="All">Type: All</option>
                        <option value="Goods">Goods</option>
                        <option value="Services">Services</option>
                        <option value="Logistics">Logistics</option>
                      </select>

                      <select 
                        id="filter-status"
                        className="bg-white border border-slate-250 text-xs px-2.5 py-1.5 rounded-lg text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        value={filterPaymentStatus}
                        onChange={(e) => setFilterPaymentStatus(e.target.value)}
                      >
                        <option value="All">Status: All</option>
                        <option value="Exception">With Exceptions</option>
                        <option value="Under Review">Under Review</option>
                        <option value="Closed">Closed / Locked</option>
                      </select>

                      <select 
                        id="filter-confidence"
                        className="bg-white border border-slate-250 text-xs px-2.5 py-1.5 rounded-lg text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        value={filterAiConfidence}
                        onChange={(e) => setFilterAiConfidence(e.target.value)}
                      >
                        <option value="All">AI Confidence: All</option>
                        <option value="High">High (&gt;95%)</option>
                        <option value="Medium">Medium (80-95%)</option>
                        <option value="Low">Low (&lt;80%)</option>
                      </select>
                    </div>

                    {(filterPurchaseType !== 'All' || filterPaymentStatus !== 'All' || filterAiConfidence !== 'All') && (
                      <button 
                        onClick={() => { setFilterPurchaseType('All'); setFilterPaymentStatus('All'); setFilterAiConfidence('All'); }}
                        className="text-xs text-blue-600 hover:text-blue-800 font-semibold hover:underline"
                      >
                        Reset Filters
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <button 
                      onClick={() => setShowUploadModal(true)}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 py-2 rounded-lg flex items-center gap-2 transition-all cursor-pointer shadow-xs border-0"
                    >
                      <UploadCloud size={14} />
                      <span>Upload OCR Document</span>
                    </button>
                    <span className="text-[10px] text-slate-500 font-medium">Simulates invoice, PO & GR ingestion</span>
                  </div>
                </div>

                {/* Main Queue Data Table */}
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
                  <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                    <span className="text-xs font-bold tracking-wider text-slate-700">INBOUND DOCUMENT MATCH QUEUE</span>
                    <span className="text-xs text-slate-500 font-medium">{filteredInvoiceQueue.length} record(s) matching currently</span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 text-[10px] uppercase tracking-wider font-semibold">
                          <th className="p-4">Invoice ID #</th>
                          <th className="p-4">Supplier Name</th>
                          <th className="p-4">PO Number</th>
                          <th className="p-4">Invoice Date</th>
                          <th className="p-4">Posting Date</th>
                          <th className="p-4">Payment Term</th>
                          <th className="p-4 text-center">SLA Status</th>
                          <th className="p-4">Payer Name</th>
                          <th className="p-4 text-right">Amount</th>
                          <th className="p-4">AI Scan</th>
                          <th className="p-4 text-right header-col-action">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs text-slate-600 font-sans">
                        {filteredInvoiceQueue.map(item => {
                          const isMismatchStatus = item.matchDetails.status === 'MISMATCH';
                          return (
                            <tr key={item.id} className="hover:bg-slate-50/70 transition-all">
                              <td className="p-4 font-bold text-blue-600 font-mono">{item.id}</td>
                              <td className="p-4 text-slate-900 font-semibold">{item.vendorName}</td>
                              <td className="p-4 text-slate-700 font-mono">{item.poReference}</td>
                              <td className="p-4 text-slate-500 font-mono">{item.invoiceDate || '2026-06-03'}</td>
                              <td className="p-4 text-slate-500 font-mono">{item.postingDate || '2026-06-04'}</td>
                              <td className="p-4 text-slate-700">{item.paymentTerm || 'Net 30'}</td>
                              <td className="p-4">
                                <div className="flex justify-center">
                                  {item.id === 'TXN-1041' ? (
                                    <span className="px-2.5 py-1 text-[10px] font-bold rounded-full bg-rose-50 text-rose-700 border border-rose-200/60 flex items-center gap-1 shadow-2xs">
                                      <AlertTriangle size={10} />
                                      9D OVERDUE
                                    </span>
                                  ) : (
                                    <span className="px-2.5 py-1 text-[10px] font-bold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60 flex items-center gap-1 shadow-2xs">
                                      <Check size={10} />
                                      12D REMAINING
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className="p-4 text-slate-650 font-medium">{(item as any).payerName || 'Kelly Vance'}</td>
                              <td className="p-4 text-right text-slate-900 font-bold font-mono">${item.amount.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                              <td className="p-4">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                                  ((item as any).aiConfidence || 95) >= 95 
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200/60' 
                                    : 'bg-amber-50 text-amber-800 border-amber-200/60'
                                }`}>
                                  {((item as any).aiConfidence || 95)}%
                                </span>
                              </td>
                              <td className="p-4 text-right">
                                <button 
                                  onClick={() => {
                                    setSelectedPayablesInvoiceId(item.id);
                                    setPayablesView('review');
                                  }}
                                  className={`px-3 py-1.5 rounded font-bold text-xs cursor-pointer select-none transition-all border ${
                                    isMismatchStatus
                                      ? 'bg-blue-600 hover:bg-blue-700 text-white border-blue-600'
                                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                                  }`}
                                >
                                  Review Match
                                </button>
                              </td>
                            </tr>
                          );
                        })}

                        {filteredInvoiceQueue.length === 0 && (
                          <tr>
                            <td colSpan={11} className="py-12 text-center text-slate-400">
                              No active matching requests matched selection criteria.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            ) : (
              
              /* View B: 3-Way Match Review */
              <div id="payables-view-review" className="flex-1 flex flex-col gap-6 animate-fadeIn">
                <div className="flex items-center justify-between">
                  <button 
                    onClick={() => { setPayablesView('queue'); setSuggestedDraftMsg(null); }}
                    className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 font-bold transition-colors cursor-pointer"
                  >
                    <ChevronLeft size={16} />
                    <span>Back to Invoice Inbounds Queue</span>
                  </button>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500 font-medium">CURRENT STEP:</span>
                    <span className="px-2.5 py-1 text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-250/60 rounded font-mono">
                      AUTONOMOUS AUDIT
                    </span>
                  </div>
                </div>

                {/* Subheader banner detailing selected review */}
                <div className="bg-white border border-slate-250 p-5 rounded-xl shadow-xs flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
                      <FileText size={24} />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                        {selectedPayablesInvoice.vendorName}
                        <span className="text-xs text-blue-600 font-mono font-normal">({selectedPayablesInvoice.id})</span>
                      </h2>
                      <p className="text-xs mt-1 text-slate-550">
                        Invoice Code: <b className="text-slate-800 font-mono">{selectedPayablesInvoice.invoiceNumber}</b> &nbsp;·&nbsp; 
                        PO Target: <b className="text-slate-800 font-mono">{selectedPayablesInvoice.poReference}</b> &nbsp;·&nbsp;
                        Underlying Goods Slips: <b className="text-slate-800 font-mono">{selectedPayablesInvoice.grReference}</b>
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 block font-mono">INVOICED AMOUNT</span>
                    <span className="text-2xl font-bold font-mono text-slate-900 mt-1 block">
                      ${selectedPayablesInvoice.amount.toLocaleString(undefined, {minimumFractionDigits: 2})}
                    </span>
                  </div>
                </div>

                {/* Three side-by-side comparison panels layout */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Panel 1: Purchase Order */}
                  <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                    <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-700 font-mono flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-blue-600"></span>
                        1. PURCHASE ORDER
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">{selectedPayablesInvoice.poReference}</span>
                    </div>
                    <div className="p-4 space-y-4">
                      {/* Interactive mock mapping SKU */}
                      <div className="border border-slate-200 p-3.5 rounded-lg bg-slate-50/50 space-y-2.5">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                          <span className="text-slate-400 text-[10px] uppercase font-semibold">SKU / DESCRIPTION</span>
                          <span className="text-[10px] font-semibold text-slate-500 font-mono">POL-8812</span>
                        </div>
                        <p className="text-xs font-bold text-slate-850 whitespace-nowrap overflow-hidden text-ellipsis">
                          {selectedPayablesInvoice.matchDetails.poItems?.[0]?.item || "Specialized Expedited Transit Delivery Route"}
                        </p>
                        
                        <div className="grid grid-cols-2 gap-3 pt-2 text-xs font-mono">
                          <div>
                            <span className="text-slate-400 text-[10px] block">ORDERED QTY</span>
                            <span className="text-slate-800 font-bold">{selectedPayablesInvoice.matchDetails.poItems?.[0]?.qty || 10} Units</span>
                          </div>
                          <div>
                            <span className="text-slate-400 text-[10px] block">UNIT PRICE</span>
                            <span className="text-slate-800 font-bold">${(selectedPayablesInvoice.matchDetails.poItems?.[0]?.price || 820).toFixed(2)}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 text-[10px] block">TOLERANCE</span>
                            <span className="text-amber-700 text-xs font-bold">0.00% Default</span>
                          </div>
                          <div>
                            <span className="text-slate-400 text-[10px] block">LINE TOTAL</span>
                            <span className="text-emerald-700 font-bold">${(selectedPayablesInvoice.matchDetails.poItems?.[0]?.total || 8200).toLocaleString()}</span>
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>

                  {/* Panel 2: Goods Receipts */}
                  <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                    <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-700 font-mono flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-yellow-500"></span>
                        2. GOODS RECEIPTS (GR)
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">{selectedPayablesInvoice.grReference}</span>
                    </div>
                    <div className="p-4 space-y-4">
                      <div className="border border-slate-200 p-3.5 rounded-lg bg-slate-50/50 space-y-2.5">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                          <span className="text-slate-400 text-[10px] uppercase font-semibold">RECEIVING STATUS</span>
                          <span className="text-[10px] text-slate-500 font-mono">POSTED INBOUND</span>
                        </div>
                        <p className="text-xs font-bold text-slate-850 whitespace-nowrap overflow-hidden text-ellipsis">
                          {selectedPayablesInvoice.matchDetails.grItems?.[0]?.item || "Specialized Expedited Transit Delivery Route"}
                        </p>

                        <div className="grid grid-cols-2 gap-3 pt-2 text-xs font-mono">
                          <div>
                            <span className="text-slate-400 text-[10px] block">TOTAL UNITS RECEIVED</span>
                            <span className={`font-bold ${selectedPayablesInvoice.matchDetails.poItems?.[0]?.qty !== selectedPayablesInvoice.matchDetails.grItems?.[0]?.qty ? 'text-rose-600 text-sm flex items-center gap-1' : 'text-emerald-700'}`}>
                              {selectedPayablesInvoice.matchDetails.grItems?.[0]?.qty || 'N/A'} Units
                              {selectedPayablesInvoice.matchDetails.poItems?.[0]?.qty !== selectedPayablesInvoice.matchDetails.grItems?.[0]?.qty && (
                                <AlertTriangle size={12} className="text-rose-500" />
                              )}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-400 text-[10px] block">POSTINGS LOG DATE</span>
                            <span className="text-slate-700 font-medium font-sans">2026-06-02 UTC</span>
                          </div>
                          <div>
                            <span className="text-slate-400 text-[10px] block">WAREHOUSE LOC</span>
                            <span className="text-slate-600 font-medium">EAST-DEPOT-1A</span>
                          </div>
                          <div>
                            <span className="text-slate-400 text-[10px] block">DOCK MASTER REF</span>
                            <span className="text-slate-600 font-medium">REF-W-9821</span>
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>

                  {/* Panel 3: Vendor Invoice */}
                  <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                    <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-700 font-mono flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-blue-600"></span>
                        3. VENDOR INVOICE
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">{selectedPayablesInvoice.invoiceNumber}</span>
                    </div>
                    <div className="p-4 space-y-4">
                      <div className="border border-slate-200 p-3.5 rounded-lg bg-slate-50/50 space-y-2.5">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                          <span className="text-slate-400 text-[10px] uppercase font-semibold">BILLED CHARGE ITEM</span>
                          <span className="text-[10px] text-slate-500 font-mono">EXTERNAL AP CHARGE</span>
                        </div>
                        <p className="text-xs font-bold text-slate-850 whitespace-nowrap overflow-hidden text-ellipsis">
                          {selectedPayablesInvoice.matchDetails.invoiceItems?.[0]?.item || "Specialized Expedited Transit Delivery Route"}
                        </p>

                        <div className="grid grid-cols-2 gap-3 pt-2 text-xs font-mono">
                          <div>
                            <span className="text-slate-400 text-[10px] block">BILLED QUANTITY</span>
                            <span className="text-slate-800 font-bold">{selectedPayablesInvoice.matchDetails.invoiceItems?.[0]?.qty || 'N/A'} Units</span>
                          </div>
                          <div>
                            <span className="text-slate-400 text-[10px] block">BILLED PRICE</span>
                            <span className="text-slate-800 font-bold">${(selectedPayablesInvoice.matchDetails.invoiceItems?.[0]?.price || 0).toLocaleString()}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 text-[10px] block">INVOICE DATE</span>
                            <span className="text-slate-700">2026-06-01</span>
                          </div>
                          <div>
                            <span className="text-slate-400 text-[10px] block">TOTAL CHARGES DUE</span>
                            <span className="text-blue-700 font-bold text-sm">${selectedPayablesInvoice.amount.toLocaleString()}</span>
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>

                </div>

                {/* Engine-Computed Variance and Discrepancies Section */}
                <div className="bg-rose-50 border border-rose-200 p-5 rounded-xl flex items-center justify-between shadow-xs">
                  <div className="flex items-center gap-4">
                    <div className="p-2.5 bg-rose-100 rounded-lg text-rose-750">
                      <AlertTriangle size={20} />
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-rose-700 tracking-wider">Engine-Computed Variance Blocked Rules</span>
                      <p className="text-xs font-semibold text-slate-850 mt-1">
                        {selectedPayablesInvoice.matchDetails.status === 'MISMATCH' ? (
                          <span>UNRECONCILED EXCEPTION: Quantity shortfall detected! Billed: {selectedPayablesInvoice.matchDetails.invoiceItems?.[0]?.qty}, Slips Received: {selectedPayablesInvoice.matchDetails.grItems?.[0]?.qty}. Missing {selectedPayablesInvoice.matchDetails.invoiceItems?.[0]?.qty - (selectedPayablesInvoice.matchDetails.grItems?.[0]?.qty || 0)} units discrepancy value: ${(selectedPayablesInvoice.amount - (selectedPayablesInvoice.amount * ((selectedPayablesInvoice.matchDetails.grItems?.[0]?.qty || 0) / (selectedPayablesInvoice.matchDetails.invoiceItems?.[0]?.qty || 1)))).toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                        ) : (
                          <span className="text-emerald-700 font-sans">No line item discrepancies found. 3-way check computed 100% CLEAN. Standard route to AP signoff.</span>
                        )}
                      </p>
                    </div>
                  </div>
                  <div>
                    {selectedPayablesInvoice.matchDetails.status === 'MISMATCH' && (
                      <span className="text-xs bg-rose-100 text-rose-800 font-sans font-bold px-3 py-1.5 rounded-lg border border-rose-200 shadow-3xs animate-pulse">
                        SLA ALERT: HIGH RESOLUTION DISCREPANCY
                      </span>
                    )}
                  </div>
                </div>

                {/* AI Resolution Assist Widget with dynamic interaction */}
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="h-5 w-5 bg-gradient-to-tr from-blue-700 to-indigo-500 rounded flex items-center justify-center font-bold text-[10px] text-white">AI</div>
                      <span className="text-xs font-bold text-slate-800 tracking-wide">AI RESOLUTION ASSIST & NOTIFICATIONS PARTNER</span>
                    </div>
                    <button 
                      onClick={() => {
                        // Dynamically draft customized message based on active mismatch variables
                        const isMismatch = selectedPayablesInvoice.matchDetails.status === 'MISMATCH';
                        if (isMismatch) {
                          setSuggestedDraftMsg(
                            `To: billing-ops@${selectedPayablesInvoice.vendorName.toLowerCase().replace(/ /g, '')}.com\n` + 
                            `Subject: Discrepancy Notice: ${selectedPayablesInvoice.invoiceNumber} for Purchase Order ${selectedPayablesInvoice.poReference}\n\n` +
                            `Hello,\n\nOur system detected that invoice ${selectedPayablesInvoice.invoiceNumber} billed for ${selectedPayablesInvoice.matchDetails.invoiceItems[0].qty} runs ($${selectedPayablesInvoice.amount.toLocaleString()}), but warehouse receipts logged only ${selectedPayablesInvoice.matchDetails.grItems[0].qty} runs. We request that you either provide validated proof-of-delivery for the shortfall, or release a credit offset memo for immediate processing.`
                          );
                        } else {
                          setSuggestedDraftMsg(`To: Sarah Jenkins (Authorized Signee)\nSubject: Clean Match Direct Pass Request\n\nAll rules are checked. AI confirms 100% extraction accuracy with zero item variance. Recommended action: Bypass wait cycle, directly release for next slot.`);
                        }
                      }}
                      className="bg-blue-600 hover:bg-blue-750 text-white px-3.5 py-1.5 rounded text-[11px] font-bold cursor-pointer transition-colors shadow-xs border-0"
                    >
                      Suggest Action & Email Draft
                    </button>
                  </div>

                  {suggestedDraftMsg ? (
                    <div className="bg-slate-50 border border-slate-205 rounded-lg p-3 space-y-3 animate-slideIn">
                      <div className="flex items-center justify-between text-[10px] text-slate-500 font-semibold font-sans">
                        <span>AUTO GENERATED REMEDIAL EMAIL TEMPLATE</span>
                        <span className="text-emerald-700 flex items-center gap-1 font-sans">
                          <Check size={12} /> DRAFT READY FOR SUBMISSION
                        </span>
                      </div>
                      <textarea 
                        className="w-full bg-white text-xs text-slate-705 p-2.5 rounded font-mono border border-slate-250 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-550 h-32" 
                        value={suggestedDraftMsg}
                        onChange={(e) => setSuggestedDraftMsg(e.target.value)}
                      />
                      <div className="flex justify-end gap-2 text-xs">
                        <button onClick={() => setSuggestedDraftMsg(null)} className="text-slate-500 hover:text-slate-800 px-2 py-1 font-semibold cursor-pointer">Cancel</button>
                        <button 
                          onClick={() => {
                            alert("Discrepancy communication dispatched to supplier AP contact mailbox.");
                            handleResolveAction('credit');
                          }}
                          className="bg-blue-600 text-white border-0 hover:bg-blue-700 px-3.5 py-1 rounded font-bold shadow-xs cursor-pointer"
                        >
                          Send Draft & Flag Credit Request
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 italic">
                      Click the "Suggest" button to let the FinFlow engine pre-run compliance rules, compute offset claims, and automatically design a professional email resolution template for the supplier billing desk.
                    </p>
                  )}
                </div>

                {/* Resolution Action Keys (Bottom Bar) */}
                <div className="flex bg-white border border-slate-250 p-4 rounded-xl items-center justify-between shadow-xs">
                  <span className="text-xs text-slate-600 font-sans font-semibold">Select a system resolution handler to unlock routing:</span>
                  <div className="flex gap-3">
                    <button 
                      onClick={() => handleResolveAction('credit')}
                      className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-250 rounded-lg text-xs font-bold px-4 py-2 cursor-pointer select-none transition-colors"
                    >
                      Request credit note
                    </button>
                    <button 
                      onClick={() => handleResolveAction('accept')}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 rounded-lg text-xs font-bold px-4 py-2 cursor-pointer select-none transition-colors"
                    >
                      Accept short qty
                    </button>
                    <button 
                      onClick={() => handleResolveAction('escalate')}
                      className="bg-blue-600 hover:bg-blue-705 text-white border-0 rounded-lg text-xs font-bold px-4 py-2 cursor-pointer select-none transition-colors shadow-xs"
                    >
                      Escalate to AP Manager
                    </button>
                  </div>
                </div>

              </div>
            )}
          </div>
        )}


        {/* ======================================= */}
        {/* TAB 2: APPROVAL ORCHESTRATOR WORKFLOW   */}
        {/* ======================================= */}
        {activeTab === 'approval' && (
          <div className="flex-1 flex overflow-hidden bg-transparent" id="tab-content-approval">
            
            {/* Left Hand Transaction Sidebar */}
            <aside className="w-80 border-r border-slate-205 bg-white flex flex-col shrink-0 min-h-0">
              <div className="p-4 border-b border-slate-200 bg-slate-50 shrink-0">
                <span className="text-[10px] text-slate-500 font-semibold tracking-wider block uppercase">Delegated Invoices Queue</span>
                <div className="grid grid-cols-3 gap-1 mt-2 bg-slate-100 p-1 rounded-lg border border-slate-200 text-center">
                  <button 
                    onClick={() => setApprovalFilter('All')}
                    className={`text-[10px] py-1 font-bold rounded cursor-pointer ${approvalFilter === 'All' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'}`}
                  >
                    All
                  </button>
                  <button 
                    onClick={() => setApprovalFilter('Exceptions')}
                    className={`text-[10px] py-1 font-bold rounded cursor-pointer ${approvalFilter === 'Exceptions' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'}`}
                  >
                    Escalations
                  </button>
                  <button 
                    onClick={() => setApprovalFilter('Closed')}
                    className={`text-[10px] py-1 font-bold rounded cursor-pointer ${approvalFilter === 'Closed' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'}`}
                  >
                    Closed
                  </button>
                </div>
              </div>

              {/* Transactions list layout */}
              <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
                {filteredApprovalList.map(tx => {
                  const isActive = tx.id === activeTxnId;
                  const hasDiscrepancy = tx.matchDetails.status === 'MISMATCH';
                  
                  return (
                    <button 
                      key={tx.id}
                      onClick={() => setActiveTxnId(tx.id)}
                      className={`w-full p-4 text-left transition-all flex flex-col gap-1.5 cursor-pointer ${
                        isActive ? 'bg-blue-50/60 border-l-4 border-blue-600' : 'hover:bg-slate-50/60'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-blue-600 font-mono">{tx.id}</span>
                        <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold border ${
                          tx.currentStage === 'CLOSED' 
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                            : 'bg-blue-50 text-blue-700 border-blue-100'
                        }`}>
                          {tx.currentStage}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-slate-900 whitespace-nowrap overflow-hidden text-ellipsis block">{tx.vendorName}</span>
                      
                      <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
                        <span className="font-semibold text-slate-600">${tx.amount.toLocaleString()}</span>
                        <span className={`flex items-center gap-1 font-semibold ${hasDiscrepancy ? 'text-rose-600' : 'text-slate-450'}`}>
                          {hasDiscrepancy ? '⚠️ DISCREPANCY' : '✓ MATCH CLEAN'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Main Interactive Details space on Right */}
            <div className="flex-1 flex flex-col p-6 overflow-y-auto space-y-6">
              
              {/* Main Content Header */}
              <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-xs">
                <span className="text-[10px] text-blue-600 font-bold tracking-wider block">GOVERNANCE AUDIT IN PROGRESS FOR VOUCHER</span>
                <div className="flex flex-wrap items-center justify-between gap-4 mt-2">
                  <div>
                    <h1 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      Transaction {activeTxn.id}
                      <span className="text-xs font-mono font-normal text-slate-500">&#8212; Invoice Ref: {activeTxn.invoiceNumber}</span>
                    </h1>
                    <p className="text-xs text-slate-550 font-sans mt-0.5">
                      Vendor name: <b className="text-slate-800 font-semibold">{activeTxn.vendorName}</b> &nbsp;|&nbsp; 
                      PO linked: <b className="text-slate-600 font-mono">{activeTxn.poReference}</b> &nbsp;|&nbsp;
                      GR reference: <b className="text-slate-600 font-mono">{activeTxn.grReference}</b>
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-bold font-mono text-slate-900 block">${activeTxn.amount.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                    <span className="text-[9px] text-slate-400 block font-semibold tracking-wider uppercase">AUTHORIZED LIMIT CATEGORY</span>
                  </div>
                </div>
              </div>

              {/* 5-Step Horizontal Progress Tracker */}
              <div className="bg-white border border-slate-200 p-6 rounded-xl shadow-xs flex items-center justify-between">
                {[
                  { label: 'Matching', stage: 'MATCHING', step: 1 },
                  { label: 'Approval Queue', stage: 'PENDING APPROVAL', step: 2 },
                  { label: 'Approved & Authorised', stage: 'APPROVED', step: 3 },
                  { label: 'Bank Clearing', stage: 'RECONCILING', step: 4 },
                  { label: 'Closed / Locked', stage: 'CLOSED', step: 5 },
                ].map((step, idx) => {
                  let isCurrent = activeTxn.currentStage === step.stage || (activeTxn.currentStage === 'APPROVED' && step.step === 3);
                  let isDone = false;

                  // Simplify step computation
                  if (activeTxn.currentStage === 'CLOSED') isDone = true;
                  else if (activeTxn.currentStage === 'RECONCILING' && step.step < 4) isDone = true;
                  else if (activeTxn.currentStage === 'PENDING APPROVAL' && step.step < 2) isDone = true;
                  
                  return (
                    <React.Fragment key={step.label}>
                      <div className="flex flex-col items-center gap-2 flex-1 relative z-10">
                        <div className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-xs border ${
                          isDone 
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-300' 
                            : isCurrent 
                              ? 'bg-blue-600 text-white border-blue-600 shadow-xs' 
                              : 'bg-slate-50 text-slate-400 border-slate-200'
                        }`}>
                          {isDone ? '✓' : step.step}
                        </div>
                        <span className={`text-[10px] font-bold ${isCurrent ? 'text-blue-600' : isDone ? 'text-slate-600' : 'text-slate-400'}`}>
                          {step.label}
                        </span>
                      </div>
                      {idx < 4 && (
                        <div className={`h-[1.5px] flex-1 ${isDone ? 'bg-emerald-400' : 'bg-slate-200'}`} />
                      )}
                    </React.Fragment>
                  );
                })}
              </div>

              {/* Governance Authorization Card - Centered and prominent */}
              <div className="max-w-xl mx-auto w-full bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
                <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <ShieldAlert size={14} className="text-blue-600 animate-pulse" />
                    GOVERNANCE AUTHORIZATION WORKFLOW (SOX)
                  </span>
                  <span className="text-[10px] bg-blue-50 text-blue-700 px-2py-0.5 px-2.5 py-1 text-xs rounded border border-blue-200 font-semibold font-mono">
                    TIER 2 SIGN-OFF REQUIRED
                  </span>
                </div>

                <div className="p-5 space-y-4">
                  {/* Authorized asignee details */}
                  <div className="grid grid-cols-2 gap-4 border-b border-slate-150 pb-4">
                    <div>
                      <span className="text-[10px] text-slate-400 tracking-wider font-semibold block uppercase">RULE LIMIT POLICY</span>
                      <p className="text-xs font-bold text-slate-700 mt-0.5">Vouchers &gt; $10,000 threshold requirement</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 tracking-wider font-semibold block uppercase">AUTHORIZED ASSIGNEE</span>
                      <p className="text-xs font-bold text-slate-805 mt-0.5 flex items-center gap-1">
                        <User size={12} className="text-blue-600" />
                        Sarah Jenkins (SVP Finance)
                      </p>
                    </div>
                  </div>

                  {/* Decision tracking logs */}
                  <div className="space-y-2">
                    <span className="text-[10px] text-slate-400 tracking-wider font-semibold block uppercase">Audit Decision Log History</span>
                    <div className="space-y-1.5 max-h-32 overflow-y-auto">
                      {activeTxn.auditTrail.map((log, lIdx) => (
                        <div key={lIdx} className="bg-slate-50/70 p-2.5 rounded text-[10px] border border-slate-200/60 flex items-start justify-between">
                          <div>
                            <span className="text-blue-600 font-bold font-mono">[{log.agent}]</span> &nbsp;
                            <span className="text-slate-800 font-medium">{log.action}</span>
                            <p className="text-slate-550 mt-0.5 font-mono">{log.result}</p>
                          </div>
                          <span className="text-slate-400 shrink-0 text-right text-[9px] font-mono">{log.timestamp}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Note Section (Interactive Field) */}
                  {activeTxn.currentStage === 'PENDING APPROVAL' && (
                    <div className="space-y-2 pt-2">
                      <label className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase flex justify-between">
                        <span>APPROVER SIGN-OFF REMEDIAL NOTES (OPTIONAL)</span>
                        <span className={isNoteFocused ? 'text-blue-600' : 'text-slate-500'}>
                          {isNoteFocused ? 'Editing...' : 'Read-write slot'}
                        </span>
                      </label>
                      <input 
                        type="text" 
                        value={approverNotes}
                        onChange={(e) => setApproverNotes(e.target.value)}
                        onFocus={() => setIsNoteFocused(true)}
                        onBlur={() => setIsNoteFocused(false)}
                        placeholder="e.g., Variance justified from delivery receipts. Authorized."
                        className="w-full bg-white text-xs text-slate-800 p-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      />
                    </div>
                  )}

                  {/* Controls Actions for Approve and Reject */}
                  {activeTxn.currentStage === 'PENDING APPROVAL' ? (
                    <div className="pt-3 grid grid-cols-2 gap-3">
                      <button 
                        onClick={() => handleApproveInvoice(true)}
                        className="bg-white hover:bg-slate-50 text-rose-600 border border-slate-200 rounded-lg text-xs font-bold py-2.5 transition-all text-center cursor-pointer select-none"
                      >
                        Reject & Dispute Invoice
                      </button>
                      <button 
                        onClick={() => handleApproveInvoice(false)}
                        className="bg-blue-600 hover:bg-blue-750 text-white border-0 rounded-lg text-xs font-bold py-2.5 transition-all text-center cursor-pointer select-none shadow-xs"
                      >
                        Approve Invoice & Release
                      </button>
                    </div>
                  ) : (
                    <div className="bg-emerald-50 border border-emerald-250 p-4 rounded-lg flex items-center justify-between text-xs">
                      <span className="text-emerald-700 font-bold flex items-center gap-1">
                        ✔ GOVERNANCE PROCESS CLEARED
                      </span>
                      <span className="text-slate-500 italic">No action needed at this step</span>
                    </div>
                  )}
                </div>

              </div>

            </div>

          </div>
        )}

         {/* ======================================= */}
        {/* TAB 3: RECONCILIATION AGENT WORKFLOW     */}
        {/* ======================================= */}
        {activeTab === 'reconciliation' && (
          <div className="flex-1 flex flex-col p-6 overflow-y-auto bg-transparent" id="tab-content-reconciliation">
            
            {/* Maintain exact layout designated without modifications */}
            <div id="reconciliation-agent-board" className="flex-1 flex flex-col gap-6 animate-fadeIn">
              
              {/* Status banner detailing active bank mapping feed */}
              <div className="bg-white border border-slate-205 p-5 rounded-xl shadow-xs flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-blue-50 rounded-lg text-blue-600">
                    <Database size={24} />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 uppercase font-sans tracking-wider">CITIBANK NY OPERATING WIRE ACCOUNT FEED</h2>
                    <p className="text-[11px] text-slate-500 mt-0.5">Monitoring continuous settlement postings against Citibank SWIFT MT940 statement arrays daily.</p>
                  </div>
                </div>
                <div className="flex bg-slate-50 px-4 py-2 border border-slate-200 rounded-lg text-xs font-mono gap-4">
                  <div>
                    <span className="text-slate-400 block text-[9px] font-semibold uppercase tracking-wider">TARGET ROUTING GL</span>
                    <span className="text-slate-900 text-xs font-bold font-mono">102100 - CITI EXP</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[9px] font-semibold uppercase tracking-wider">ACTIVE SWIFT REF</span>
                    <span className="text-emerald-700 font-bold font-mono">FT-910248231</span>
                  </div>
                </div>
              </div>

              {/* Main Side By Side Clearing Layout */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* 1. Payment Details Sheet */}
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                  <div className="p-4 bg-slate-50 border-b border-slate-200">
                    <h3 className="text-xs font-bold text-slate-705 font-sans uppercase tracking-wider">POSTED WIRE TRANSFERS & DISBURSEMENT ARRAYS</h3>
                  </div>
                  <div className="p-5 space-y-4 text-xs font-sans">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <span className="text-slate-450 text-[9px] block font-semibold uppercase tracking-wider">PAYMENT VALUE AMOUNT</span>
                        <span className="text-slate-900 font-bold text-base mt-1 block font-mono">${activeTxn.amount.toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="text-slate-450 text-[9px] block font-semibold uppercase tracking-wider">MATCHING STATUS IN FEED</span>
                        <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full mt-1 inline-flex items-center gap-1 border ${
                          activeTxn.currentStage === 'CLOSED' 
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-250/60' 
                            : 'bg-amber-50 text-amber-800 border-amber-250/60 shadow-3xs animate-pulse'
                        }`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${activeTxn.currentStage === 'CLOSED' ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
                          {activeTxn.currentStage === 'CLOSED' ? 'POST MATCH CLEARED' : 'PENDING WIRE MATCH'}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2 border-t border-slate-100 pt-4 font-mono">
                      <div className="flex justify-between">
                        <span className="text-slate-400 font-semibold font-sans">Citi SWIFT Post ID</span>
                        <span className="text-slate-700 font-bold">CITI-ACH-2026-FT91024</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400 font-semibold font-sans">Payment Value Date</span>
                        <span className="text-slate-600">2026-06-05 UTC</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400 font-semibold font-sans">Target Recipient</span>
                        <span className="text-slate-900 font-bold font-sans">{activeTxn.vendorName}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. GL Posting Clearing Control Desk */}
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                  <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                    <h3 className="text-xs font-bold text-slate-705 font-sans uppercase tracking-wider">AUTONOMOUS MATCH RECONCILIATOR</h3>
                    <span className="text-[10px] text-emerald-700 font-bold">✔ 105% EXTRACTION MATCH</span>
                  </div>
                  <div className="p-5 space-y-4">
                    {activeTxn.currentStage === 'RECONCILING' ? (
                      <div className="space-y-4">
                        <p className="text-xs text-slate-500 font-sans italic">
                          Wait-audit criteria passed: Citibank operating wires matched reference parameters (Voucher: {activeTxn.id}, Vendor: {activeTxn.vendorName}) exactly. Ready to post final settlement transactions.
                        </p>
                        
                        {/* Interactive Action Button to lock GL Ledger */}
                        <button 
                          onClick={handlePostToGL}
                          id="btn-post-to-gl"
                          className="w-full bg-blue-600 hover:bg-blue-750 text-white font-bold py-3 px-4 rounded-lg text-xs tracking-wider border-0 transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer select-none"
                        >
                          <Plus size={15} />
                          <span>POST AND RECONCILE TO GENERAL LEDGER</span>
                        </button>
                      </div>
                    ) : activeTxn.currentStage === 'CLOSED' ? (
                      <div className="bg-emerald-50 border border-emerald-200 p-5 rounded-lg text-xs space-y-2.5">
                        <span className="text-emerald-700 font-bold block flex items-center gap-1.5 text-sm">
                          <CheckCircle2 size={16} /> LEDGER LOCKED & RECONCILED OK
                        </span>
                        <p className="text-slate-600 font-sans leading-relaxed">
                          Ledger database entries posted successfully. Transaction locked and closed for the active fiscal period under audit trail credentials.
                        </p>
                      </div>
                    ) : (
                      <div className="bg-slate-50 border border-slate-200 p-5 rounded-lg text-xs text-center text-slate-500 italic space-y-2">
                        <p className="font-medium text-slate-600">No active settlement queue items loaded for active selection id: {activeTxn.id}.</p>
                        <p className="text-[10px] font-sans text-slate-450 leading-relaxed">Ensure you click "Approve Invoice & Release" under Tab 2 to route items into the reconciliation posting step.</p>
                      </div>
                    )}
                  </div>
                </div>

              </div>

              {/* Ledger Summary Table (Always available at the bottom of Tab 3) */}
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm mt-4">
                <div className="p-4 border-b border-slate-202 bg-slate-50 flex items-center justify-between">
                  <span className="text-xs font-bold tracking-wider text-slate-700 uppercase">GL Clearing Entries and History</span>
                  <span className="text-[10px] text-slate-500 font-semibold font-sans">Last 5 successful postings</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 text-[10px] uppercase font-semibold tracking-wider font-sans">
                        <th className="p-4">Post Reference ID</th>
                        <th className="p-4">Fiscal Date</th>
                        <th className="p-4">Recipient Vendor</th>
                        <th className="p-4">General Ledger Account</th>
                        <th className="p-4 text-right">Value Amount</th>
                        <th className="p-4 text-center">Audit Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs text-slate-650 font-sans">
                      {ledger.map((ld, index) => (
                        <tr key={index} className="hover:bg-slate-50/70 transition-colors">
                          <td className="p-4 font-bold text-blue-600 font-mono">{ld.id}</td>
                          <td className="p-4 text-slate-500 font-mono">{ld.date}</td>
                          <td className="p-4 text-slate-900 font-bold font-sans">{ld.vendor}</td>
                          <td className="p-4 text-slate-655 font-mono">{ld.account}</td>
                          <td className="p-4 text-right text-emerald-700 font-bold font-mono">${ld.amount.toLocaleString()}</td>
                          <td className="p-4">
                            <div className="flex justify-center">
                              <span className="px-2.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-250 font-bold text-[10px]">
                                {ld.status}
                              </span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>

          </div>
        )}

      </main>

      {/* ======================================= */}
      {/* RIGHT DRAWER: CONVERSATIONAL ASSISTANT */}
      {/* ======================================= */}
      {isChatOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex justify-end animate-fadeIn">
          <div className="absolute inset-0 cursor-pointer" onClick={() => setIsChatOpen(false)} />
          <div className="w-[420px] bg-white border-l border-slate-205 h-full flex flex-col relative z-50 shadow-2xl animate-slideLeft">
            
            {/* Header top drawer */}
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <div>
                  <h3 className="text-xs font-bold text-slate-850 font-sans leading-none tracking-wide">FINFLOW CO-PILOT ASSIST</h3>
                  <span className="text-[9px] text-slate-500 block font-sans font-semibold mt-1">Active: {activeAgentBot}</span>
                </div>
              </div>
              <button 
                onClick={() => setIsChatOpen(false)}
                className="text-slate-400 hover:text-slate-800 p-1 cursor-pointer font-bold select-none border-0 bg-transparent text-sm"
              >
                ✕
              </button>
            </div>

            {/* Select bot context line */}
            <div className="p-3 bg-slate-50 border-b border-slate-200 flex gap-2 text-[10px] shrink-0 font-sans">
              <span className="text-slate-500 font-semibold flex items-center">Target Expert Team:</span>
              <button 
                onClick={() => setActiveAgentBot('Payables Agent')}
                className={`px-2 py-0.5 rounded cursor-pointer text-[10px] font-bold ${activeAgentBot === 'Payables Agent' ? 'bg-blue-600 text-white border-0' : 'text-slate-550 hover:bg-slate-100'}`}
              >
                1. Payables
              </button>
              <button 
                onClick={() => setActiveAgentBot('Approval Orchestrator')}
                className={`px-2 py-0.5 rounded cursor-pointer text-[10px] font-bold ${activeAgentBot === 'Approval Orchestrator' ? 'bg-blue-600 text-white border-0' : 'text-slate-550 hover:bg-slate-100'}`}
              >
                2. Approval
              </button>
              <button 
                onClick={() => setActiveAgentBot('Reconciliation Agent')}
                className={`px-2 py-0.5 rounded cursor-pointer text-[10px] font-bold ${activeAgentBot === 'Reconciliation Agent' ? 'bg-blue-600 text-white border-0' : 'text-slate-550 hover:bg-slate-100'}`}
              >
                3. Reconcile
              </button>
            </div>

            {/* Messages box list scrolling and auto-filling */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-100/30">
              {chatMessages[activeAgentBot]?.map((msg, index) => {
                const isUser = msg.sender === 'user';
                return (
                  <div key={index} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                    <span className="text-[9px] text-slate-400 font-semibold mb-1 uppercase font-sans tracking-tight">{msg.sender} &middot; {msg.timestamp}</span>
                    <div className={`p-3 rounded-lg text-xs leading-relaxed max-w-[85%] shadow-2xs border ${
                      isUser 
                        ? 'bg-blue-600 text-white font-semibold rounded-tr-none border-blue-600' 
                        : 'bg-white text-slate-800 border-slate-200/80 rounded-tl-none'
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                );
              })}

              {isChatLoading && (
                <div className="flex items-center gap-2 text-xs font-mono text-slate-400 py-2">
                  <div className="w-2 h-2 rounded-full bg-blue-600 animate-bounce"></div>
                  <span>Agent analyzing general ledger guidelines...</span>
                </div>
              )}
            </div>

            {/* Bottom Form input dispatch to proxy */}
            <div className="p-4 border-t border-slate-200 bg-white shrink-0">
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleSendMessage(); }}
                  placeholder="Ask agent for extraction audit, dispute templates..."
                  className="w-full bg-slate-50 text-xs text-slate-800 p-2.5 rounded-lg border border-slate-250 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
                <button 
                  onClick={handleSendMessage}
                  className="bg-blue-600 hover:bg-blue-700 text-white p-2.5 rounded-lg flex items-center justify-center cursor-pointer transition-colors border-0 shadow-2xs"
                >
                  <Send size={15} />
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ======================================= */}
      {/* INGESTION SIMULATOR MULTIPLEX MODAL     */}
      {/* ======================================= */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="max-w-lg w-full bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xl relative">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <UploadCloud size={16} className="text-blue-600" />
                INGEST DIVERSE ERP DOCUMENTS (OCR ANALYTICS)
              </span>
              <button onClick={() => setShowUploadModal(false)} className="text-slate-400 hover:text-slate-800 border-0 bg-transparent cursor-pointer font-bold">✕</button>
            </div>

            <div className="p-6 space-y-5">
              <p className="text-xs text-slate-500 leading-relaxed font-sans">
                To simulate real accounts payable extraction, select whether you wish to simulate a clean 3-way match, or a quantity exception discrepancy sequence.
              </p>

              {/* Scenario Multiplexer */}
              <div className="grid grid-cols-2 gap-3">
                <button 
                  type="button" 
                  onClick={() => setUploadScenario('clean')}
                  className={`p-3 rounded-lg border text-left transition-all relative cursor-pointer ${
                    uploadScenario === 'clean' 
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-950 shadow-sm' 
                      : 'border-slate-200 bg-slate-50 text-slate-500 hover:border-slate-300'
                  }`}
                >
                  <span className="text-xs font-bold block">1. Clean 3-Way Match</span>
                  <span className="text-[10px] text-slate-600 block mt-1">Invoice matches PO and physical goods receipts 100%.</span>
                  {uploadScenario === 'clean' && (
                    <span className="absolute top-2 right-2 text-emerald-700 text-[10px] font-bold">✔ Selected</span>
                  )}
                </button>

                <button 
                  type="button" 
                  onClick={() => setUploadScenario('mismatch')}
                  className={`p-3 rounded-lg border text-left transition-all relative cursor-pointer ${
                    uploadScenario === 'mismatch' 
                      ? 'border-amber-500 bg-amber-50 text-amber-950 shadow-sm' 
                      : 'border-slate-200 bg-slate-50 text-slate-500 hover:border-slate-300'
                  }`}
                >
                  <span className="text-xs font-bold block">2. Qty Shortfall Exception</span>
                  <span className="text-[10px] text-slate-600 block mt-1">Invoiced quantity misses goods receipts level physically.</span>
                  {uploadScenario === 'mismatch' && (
                    <span className="absolute top-2 right-2 text-amber-800 text-[10px] font-bold">✔ Selected</span>
                  )}
                </button>
              </div>

              {/* Upload targets trigger checkboxes */}
              <div className="space-y-3 pt-2">
                <span className="text-[10px] text-slate-450 font-sans font-semibold tracking-wider block uppercase">TAP TO INGEST DOCUMENTS</span>
                <div className="grid grid-cols-3 gap-2.5">
                  <button 
                    onClick={() => handleMockUploadFile('Invoice')}
                    className="p-3 bg-slate-50 border border-slate-200 hover:border-blue-400 rounded-lg text-center flex flex-col items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <FileText size={15} className="text-blue-600" />
                    <span className="text-[10px] font-bold text-slate-700">1. Invoice.pdf</span>
                    <span className="text-[8px] text-slate-400 font-mono">
                      {uploadedFiles.find(f => f.type === 'Invoice') ? '✓ INGESTED' : 'TAP TO UPLOAD'}
                    </span>
                  </button>
                  <button 
                    onClick={() => handleMockUploadFile('PO')}
                    className="p-3 bg-slate-50 border border-slate-200 hover:border-blue-400 rounded-lg text-center flex flex-col items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Plus size={15} className="text-blue-600" />
                    <span className="text-[10px] font-bold text-slate-700">2. PO_Terms.xls</span>
                    <span className="text-[8px] text-slate-400 font-mono">
                      {uploadedFiles.find(f => f.type === 'PO') ? '✓ INGESTED' : 'TAP TO UPLOAD'}
                    </span>
                  </button>
                  <button 
                    onClick={() => handleMockUploadFile('GR')}
                    className="p-3 bg-slate-50 border border-slate-200 hover:border-blue-400 rounded-lg text-center flex flex-col items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <CheckCircle2 size={15} className="text-emerald-600" />
                    <span className="text-[10px] font-bold text-slate-700">3. Goods_Receipts</span>
                    <span className="text-[8px] text-slate-400 font-mono">
                      {uploadedFiles.find(f => f.type === 'GR') ? '✓ INGESTED' : 'TAP TO UPLOAD'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Progress bars indicator */}
              {uploadProgress !== null && (
                <div className="space-y-1.5 pt-2 font-mono">
                  <div className="flex justify-between text-[10px]">
                    <span className="text-blue-650 font-bold">RUNNING AI EXTRACTION PIPELINES...</span>
                    <span className="font-bold text-blue-600">{uploadProgress}%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden border border-slate-200">
                    <div className="bg-blue-600 h-full transition-all" style={{ width: `${uploadProgress}%` }}></div>
                  </div>
                </div>
              )}

              {/* Active modal CTA buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-150">
                <button 
                  onClick={() => { setShowUploadModal(false); setUploadedFiles([]); }}
                  className="text-xs text-slate-500 hover:text-slate-900 font-bold border-0 bg-transparent cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleExecuteMockIngest}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs px-5 py-2.5 rounded-lg flex items-center gap-1.5 cursor-pointer shadow-xs border-0"
                >
                  <span>Analyze & Compute Audit</span>
                  <ChevronRight size={14} />
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
