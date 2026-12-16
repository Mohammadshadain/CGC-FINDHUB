import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  Bell,
  CheckCircle2,
  ClipboardCheck,
  CloudUpload,
  Edit3,
  Eye,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  MapPin,
  PackageCheck,
  PackageSearch,
  Phone,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  User,
  X,
} from 'lucide-react';
import {
  CAMPUS_CATEGORIES,
  computeSmartMatches,
  formatDisplayDate,
} from '../data/seedData';
import { AUTHORIZED_ADMIN_EMAILS } from '../firebase';
import {
  AdminSection,
  ClaimRecord,
  ClaimStatus,
  ItemCategory,
  ItemReport,
  ItemStatus,
  NotificationItem,
  PrivateReportRecord,
} from '../types';
import { AnimatedCounter } from './AnimatedCounter';
import { ResilientImage } from './ResilientImage';

export interface AdminItemUpdatePayload {
  itemName: string;
  category: ItemCategory;
  brand: string;
  colour: string;
  location: string;
  eventDate: string;
  status: ItemStatus;
  collectionPointLabel: string;
  description: string;
}

interface AdminDashboardViewProps {
  section: AdminSection;
  adminEmail: string;
  items: ItemReport[];
  privateReports: PrivateReportRecord[];
  claims: ClaimRecord[];
  notifications: NotificationItem[];
  loading?: boolean;
  onUpdateItem: (item: ItemReport, updates: AdminItemUpdatePayload) => Promise<void>;
  onDeleteItem: (item: ItemReport) => Promise<void>;
  onUpdateClaimStatus: (
    claim: ClaimRecord,
    nextStatus: ClaimStatus,
    adminRemarks: string,
  ) => Promise<void>;
  onConfirmHandover: (claim: ClaimRecord, handoverRemarks: string) => Promise<void>;
  onMarkNotificationRead: (notification: NotificationItem) => Promise<void>;
  onSyncSeedData: () => Promise<void>;
  onSignOut: () => Promise<void>;
}

const STATUS_BADGE_CLASS: Record<string, string> = {
  Active: 'bg-primary-soft text-on-primary-soft',
  'Possible Match': 'bg-warning-soft text-on-warning-soft',
  'Claim Pending': 'bg-warning-soft text-on-warning-soft',
  Returned: 'bg-success-soft text-on-success-soft',
  Pending: 'bg-warning-soft text-on-warning-soft',
  'Under Verification': 'bg-primary-soft text-on-primary-soft',
  Approved: 'bg-success-soft text-on-success-soft',
  Rejected: 'bg-danger-soft text-on-danger-soft',
  Completed: 'bg-success-soft text-on-success-soft',
};

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  section,
  adminEmail,
  items,
  privateReports,
  claims,
  notifications,
  loading = false,
  onUpdateItem,
  onDeleteItem,
  onUpdateClaimStatus,
  onConfirmHandover,
  onMarkNotificationRead,
  onSyncSeedData,
  onSignOut,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [notifDrawerOpen, setNotifDrawerOpen] = useState(false);

  // Item inspection & editing modal state
  const [inspectingItem, setInspectingItem] = useState<ItemReport | null>(null);
  const [editingItem, setEditingItem] = useState<ItemReport | null>(null);
  const [editForm, setEditForm] = useState<AdminItemUpdatePayload | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Claim review & separate handover modal state
  const [reviewingClaim, setReviewingClaim] = useState<ClaimRecord | null>(null);
  const [adminRemarksInput, setAdminRemarksInput] = useState('');
  const [handoverTarget, setHandoverTarget] = useState<ClaimRecord | null>(null);
  const [handoverRemarksInput, setHandoverRemarksInput] = useState('');

  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null,
  );
  const [cloudinaryStatus, setCloudinaryStatus] = useState<
    'checking' | 'configured' | 'unconfigured'
  >('checking');

  useEffect(() => {
    setSearchTerm('');
    setStatusFilter('All');
    setConfirmDeleteId(null);
  }, [section]);

  useEffect(() => {
    if (section !== 'settings') return;
    let active = true;
    setCloudinaryStatus('checking');
    fetch('/api/upload/health')
      .then((res) => res.json())
      .then((data: { configured?: boolean }) => {
        if (active) {
          setCloudinaryStatus(data.configured ? 'configured' : 'unconfigured');
        }
      })
      .catch(() => {
        if (active) setCloudinaryStatus('unconfigured');
      });
    return () => {
      active = false;
    };
  }, [section]);

  const privateByItemId = useMemo(() => {
    const map = new Map<string, PrivateReportRecord>();
    for (const pr of privateReports) {
      map.set(pr.itemDocId, pr);
      map.set(pr.itemId, pr);
    }
    return map;
  }, [privateReports]);

  const lostItems = useMemo(() => items.filter((i) => i.type === 'lost'), [items]);
  const foundItems = useMemo(() => items.filter((i) => i.type === 'found'), [items]);
  const returnedItems = useMemo(
    () => items.filter((i) => i.status === 'Returned'),
    [items],
  );
  const pendingClaims = useMemo(
    () =>
      claims.filter(
        (c) =>
          c.status === 'Pending' ||
          c.status === 'Under Verification' ||
          c.status === 'Approved',
      ),
    [claims],
  );
  const unreadNotifsCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications],
  );

  const filteredItemsForTab = useMemo(() => {
    const source = section === 'lost-items' ? lostItems : foundItems;
    const q = searchTerm.trim().toLowerCase();
    return source.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (!q) return true;
      const priv = privateByItemId.get(item.id) || privateByItemId.get(item.itemId);
      const hay = `${item.itemId} ${item.itemName} ${item.category} ${item.location} ${item.colour} ${priv?.reporterName || ''} ${priv?.reporterMobile || ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [section, lostItems, foundItems, searchTerm, statusFilter, privateByItemId]);

  const filteredClaims = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return claims.filter((c) => {
      if (statusFilter !== 'All' && c.status !== statusFilter) return false;
      if (!q) return true;
      return `${c.claimId} ${c.itemId} ${c.itemTitle} ${c.claimantName} ${c.claimantMobile} ${c.proofDescription}`
        .toLowerCase()
        .includes(q);
    });
  }, [claims, searchTerm, statusFilter]);

  const navLinks: {
    id: AdminSection;
    to: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'overview', to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'lost-items', to: '/admin/lost-items', label: 'Lost Items', icon: Search },
    { id: 'found-items', to: '/admin/found-items', label: 'Found Items', icon: PackageSearch },
    {
      id: 'claims',
      to: '/admin/claims',
      label: 'Claims',
      icon: ClipboardCheck,
      badge: pendingClaims.length,
    },
    {
      id: 'returned-items',
      to: '/admin/returned-items',
      label: 'Returned Items',
      icon: PackageCheck,
    },
    { id: 'settings', to: '/admin/settings', label: 'Settings', icon: Settings },
  ];

  const openEditItem = (item: ItemReport) => {
    setEditingItem(item);
    setEditForm({
      itemName: item.itemName,
      category: item.category,
      brand: item.brand,
      colour: item.colour,
      location: item.location,
      eventDate: item.eventDate,
      status: item.status,
      collectionPointLabel: item.collectionPointLabel,
      description: item.description,
    });
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !editForm) return;
    setBusyId(editingItem.id);
    setFeedbackMsg(null);
    try {
      await onUpdateItem(editingItem, editForm);
      setEditingItem(null);
      setEditForm(null);
      setFeedbackMsg({
        type: 'ok',
        text: `Updated report ${editingItem.itemId}.`,
      });
    } catch (err) {
      setFeedbackMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to save item updates.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteConfirm = async (item: ItemReport) => {
    setBusyId(item.id);
    setFeedbackMsg(null);
    try {
      await onDeleteItem(item);
      setConfirmDeleteId(null);
      if (inspectingItem?.id === item.id) setInspectingItem(null);
      setFeedbackMsg({
        type: 'ok',
        text: `Removed report ${item.itemId}.`,
      });
    } catch (err) {
      setFeedbackMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to delete report.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const openClaimReview = (claim: ClaimRecord) => {
    setReviewingClaim(claim);
    setAdminRemarksInput(claim.adminRemarks || '');
  };

  const handleClaimDecision = async (
    claim: ClaimRecord,
    nextStatus: ClaimStatus,
    remarks: string,
  ) => {
    setBusyId(claim.id);
    setFeedbackMsg(null);
    try {
      await onUpdateClaimStatus(claim, nextStatus, remarks);
      setReviewingClaim(null);
      setFeedbackMsg({
        type: 'ok',
        text: `Claim ${claim.claimId} moved to ${nextStatus}.`,
      });
    } catch (err) {
      setFeedbackMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to update claim status.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmHandoverSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!handoverTarget) return;
    setBusyId(handoverTarget.id);
    setFeedbackMsg(null);
    try {
      await onConfirmHandover(
        handoverTarget,
        handoverRemarksInput.trim() ||
          'Physical handover verified with government/campus ID at desk.',
      );
      setFeedbackMsg({
        type: 'ok',
        text: `Physical handover confirmed for ${handoverTarget.claimId}. Item ${handoverTarget.itemId} marked Returned.`,
      });
      setHandoverTarget(null);
      setHandoverRemarksInput('');
    } catch (err) {
      setFeedbackMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to confirm physical handover.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleSeedClick = async () => {
    setBusyId('seed');
    setFeedbackMsg(null);
    try {
      await onSyncSeedData();
      setFeedbackMsg({
        type: 'ok',
        text: 'Starter campus catalog, private contacts, and sample claims synced to Firestore.',
      });
    } catch (err) {
      setFeedbackMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to sync starter catalog.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const inspectingPrivate = inspectingItem
    ? privateByItemId.get(inspectingItem.id) || privateByItemId.get(inspectingItem.itemId)
    : undefined;
  const inspectingMatches = inspectingItem
    ? computeSmartMatches(inspectingItem, items)
    : [];

  const reviewingItem = reviewingClaim
    ? items.find(
        (i) => i.id === reviewingClaim.itemDocId || i.itemId === reviewingClaim.itemId,
      )
    : undefined;
  const reviewingFinderPrivate = reviewingItem
    ? privateByItemId.get(reviewingItem.id) || privateByItemId.get(reviewingItem.itemId)
    : undefined;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-canvas-bg text-deep-navy">
      {/* Left Admin Sidebar */}
      <aside className="w-full lg:w-64 bg-deep-navy text-on-deep-navy lg:min-h-screen flex flex-col shrink-0">
        <div className="p-6 border-b border-white/10 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-primary-blue text-on-primary-blue">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-title text-[16px] font-semibold leading-none">CGC FINDHUB</p>
              <p className="text-[12px] opacity-75 mt-1">Admin Desk</p>
            </div>
          </div>
          <Link
            to="/"
            className="lg:hidden px-3 py-1.5 rounded-lg bg-primary-blue text-on-primary-blue text-[12px] font-semibold"
          >
            Public Site
          </Link>
        </div>

        <nav aria-label="Admin navigation" className="p-3 flex lg:flex-col gap-1 overflow-x-auto flex-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const active = section === link.id;
            return (
              <Link
                key={link.id}
                to={link.to}
                className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-left transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-primary-blue text-on-primary-blue'
                    : 'text-white/80 hover:text-white hover:bg-white/8'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="text-[14px] font-semibold">{link.label}</span>
                </span>
                {typeof link.badge === 'number' && link.badge > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-white/15 text-[11px] font-semibold tabular-nums">
                    {link.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:flex flex-col gap-2 p-4 border-t border-white/10">
          <Link
            to="/"
            className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-[13px] font-semibold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Public Portal</span>
          </Link>
          <button
            type="button"
            onClick={onSignOut}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-white/15 hover:bg-white/10 text-[13px] font-semibold transition-colors"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Admin Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-surface-white border-b border-border-subtle px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <h1 className="font-title text-[18px] font-semibold text-deep-navy truncate">
            {section === 'overview'
              ? 'Administrative Overview'
              : navLinks.find((l) => l.id === section)?.label}
          </h1>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setNotifDrawerOpen((prev) => !prev)}
              aria-label="Toggle admin notifications"
              className="relative inline-flex items-center justify-center w-9 h-9 rounded-xl border border-border-subtle hover:bg-canvas-bg text-deep-navy transition-colors"
            >
              <Bell className="w-4 h-4" aria-hidden="true" />
              {unreadNotifsCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-danger text-white text-[11px] font-bold inline-flex items-center justify-center tabular-nums">
                  {unreadNotifsCount}
                </span>
              )}
            </button>

            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-soft text-on-primary-soft text-[12px] font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-primary-blue" aria-hidden="true" />
              <span>{adminEmail}</span>
            </span>

            <button
              type="button"
              onClick={onSignOut}
              className="lg:hidden inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-border-subtle text-[12px] font-semibold text-deep-navy"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        </header>

        <main className="p-5 sm:p-8 flex flex-col gap-6">
          {feedbackMsg && (
            <div
              role="status"
              className={`rounded-xl px-4 py-3 text-[13px] font-medium flex items-center justify-between gap-3 ${
                feedbackMsg.type === 'ok'
                  ? 'bg-success-soft text-on-success-soft'
                  : 'bg-danger-soft text-on-danger-soft'
              }`}
            >
              <span className="flex items-center gap-2">
                {feedbackMsg.type === 'ok' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span>{feedbackMsg.text}</span>
              </span>
              <button
                type="button"
                onClick={() => setFeedbackMsg(null)}
                aria-label="Dismiss notification"
                className="p-1 rounded hover:bg-black/5"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* OVERVIEW */}
          {section === 'overview' && (
            <>
              <section className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {[
                  { label: 'Total Reports', value: items.length },
                  { label: 'Lost Items', value: lostItems.length },
                  { label: 'Found Items', value: foundItems.length },
                  { label: 'Pending Claims', value: pendingClaims.length },
                  { label: 'Returned Items', value: returnedItems.length },
                ].map((kpi, idx) => (
                  <motion.article
                    key={kpi.label}
                    whileHover={
                      prefersReducedMotion
                        ? undefined
                        : { y: -3, scale: 1.015, transition: { duration: 0.2 } }
                    }
                    className="bg-surface-white border border-border-subtle hover:border-primary-blue/40 rounded-2xl p-5 shadow-xs hover:shadow-md transition-colors"
                  >
                    <p className="text-[12px] font-medium text-secondary-text">{kpi.label}</p>
                    <p className="font-display text-[26px] font-bold text-deep-navy tabular-nums mt-1">
                      <AnimatedCounter
                        value={kpi.value}
                        duration={1500}
                        delay={idx * 120}
                        ready={!loading}
                      />
                    </p>
                  </motion.article>
                ))}
              </section>

              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
                {/* Active Claims Queue */}
                <section className="xl:col-span-2 bg-surface-white border border-border-subtle rounded-2xl shadow-xs overflow-hidden">
                  <div className="p-5 sm:p-6 border-b border-border-subtle flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="font-title text-[17px] font-semibold text-deep-navy">
                        Ownership Claims Awaiting Action
                      </h2>
                      <p className="text-[13px] text-secondary-text">
                        Claim approval never auto-returns an item. Confirm physical handover
                        separately after checking ID in person.
                      </p>
                    </div>
                    <Link
                      to="/admin/claims"
                      className="text-[13px] font-semibold text-primary-blue hover:text-deep-navy"
                    >
                      Open Claims Queue
                    </Link>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead className="bg-canvas-bg border-b border-border-subtle">
                        <tr>
                          <th className="px-5 py-3 text-[12px] font-semibold text-deep-navy uppercase">
                            Claim ID
                          </th>
                          <th className="px-5 py-3 text-[12px] font-semibold text-deep-navy uppercase">
                            Item
                          </th>
                          <th className="px-5 py-3 text-[12px] font-semibold text-deep-navy uppercase">
                            Claimant
                          </th>
                          <th className="px-5 py-3 text-[12px] font-semibold text-deep-navy uppercase">
                            Status
                          </th>
                          <th className="px-5 py-3 text-[12px] font-semibold text-deep-navy uppercase">
                            Action
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border-subtle">
                        {pendingClaims.length === 0 ? (
                          <tr>
                            <td
                              colSpan={5}
                              className="px-5 py-8 text-center text-[14px] text-secondary-text"
                            >
                              No pending or awaiting-handover claims right now.
                            </td>
                          </tr>
                        ) : (
                          pendingClaims.map((claim) => (
                            <tr key={claim.id} className="hover:bg-canvas-bg/50">
                              <td className="px-5 py-3.5 font-mono text-[12px] font-semibold text-primary-blue">
                                {claim.claimId}
                              </td>
                              <td className="px-5 py-3.5">
                                <p className="text-[14px] font-medium text-deep-navy">
                                  {claim.itemTitle}
                                </p>
                                <p className="text-[12px] font-mono text-secondary-text">
                                  {claim.itemId}
                                </p>
                              </td>
                              <td className="px-5 py-3.5">
                                <p className="text-[13px] font-medium text-deep-navy">
                                  {claim.claimantName}
                                </p>
                                <p className="text-[12px] text-secondary-text">
                                  {claim.claimantMobile}
                                </p>
                              </td>
                              <td className="px-5 py-3.5">
                                <span
                                  className={`px-2.5 py-1 rounded-full text-[12px] font-medium whitespace-nowrap ${
                                    STATUS_BADGE_CLASS[claim.status] ||
                                    'bg-canvas-bg text-deep-navy'
                                  }`}
                                >
                                  {claim.status}
                                </span>
                              </td>
                              <td className="px-5 py-3.5">
                                {claim.status === 'Approved' ? (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setHandoverTarget(claim);
                                      setHandoverRemarksInput(
                                        claim.adminRemarks ||
                                          'Physical handover verified with valid ID at campus desk.',
                                      );
                                    }}
                                    className="px-3.5 py-1.5 rounded-xl bg-success text-white hover:opacity-90 text-[12px] font-semibold whitespace-nowrap"
                                  >
                                    Confirm Handover
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => openClaimReview(claim)}
                                    className="px-3.5 py-1.5 rounded-xl bg-primary-blue text-on-primary-blue hover:bg-deep-navy text-[12px] font-semibold whitespace-nowrap"
                                  >
                                    Review Proof
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>

                {/* Recent Admin Activity / Notifications */}
                <section className="bg-surface-white border border-border-subtle rounded-2xl shadow-xs overflow-hidden">
                  <div className="p-5 border-b border-border-subtle flex items-center justify-between">
                    <h2 className="font-title text-[16px] font-semibold text-deep-navy">
                      Recent Activity
                    </h2>
                    <span className="text-[12px] text-secondary-text">
                      {unreadNotifsCount} unread
                    </span>
                  </div>
                  <div className="divide-y divide-border-subtle max-h-[380px] overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="p-6 text-[13px] text-secondary-text text-center">
                        No administrative alerts recorded yet.
                      </p>
                    ) : (
                      notifications.slice(0, 8).map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => onMarkNotificationRead(n)}
                          className={`w-full text-left p-4 hover:bg-canvas-bg/70 transition-colors flex flex-col gap-1 ${
                            !n.isRead ? 'bg-primary-soft/35' : ''
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[13px] font-semibold text-deep-navy">
                              {n.title}
                            </span>
                            {!n.isRead && (
                              <span className="w-2 h-2 rounded-full bg-primary-blue shrink-0" />
                            )}
                          </div>
                          <p className="text-[12px] text-secondary-text leading-[18px]">
                            {n.message}
                          </p>
                          <span className="text-[11px] text-secondary-text/80 mt-0.5">
                            {n.createdAtLabel}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </section>
              </div>
            </>
          )}

          {/* LOST / FOUND ITEM MANAGEMENT */}
          {(section === 'lost-items' || section === 'found-items') && (
            <section className="bg-surface-white border border-border-subtle rounded-2xl shadow-xs overflow-hidden">
              <div className="p-5 sm:p-6 border-b border-border-subtle flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-title text-[18px] font-semibold text-deep-navy">
                    {section === 'lost-items' ? 'Lost Item Reports' : 'Found Item Reports'}
                  </h2>
                  <p className="text-[13px] text-secondary-text">
                    Inspect photographs, private reporter/finder contact info, Smart Matches, or
                    update status.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
                  <input
                    type="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search ID, item, location, contact..."
                    className="px-3.5 py-2 rounded-xl border border-border-subtle text-[13px] text-deep-navy w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-primary-blue/20"
                  />
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-border-subtle text-[13px] text-deep-navy bg-surface-white"
                  >
                    <option value="All">All Statuses</option>
                    <option value="Active">Active</option>
                    <option value="Possible Match">Possible Match</option>
                    <option value="Claim Pending">Claim Pending</option>
                    <option value="Returned">Returned</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-canvas-bg border-b border-border-subtle">
                    <tr>
                      <th className="px-5 py-3 text-[12px] font-semibold text-deep-navy uppercase">
                        Item
                      </th>
                      <th className="px-5 py-3 text-[12px] font-semibold text-deep-navy uppercase">
                        Location &amp; Date
                      </th>
                      <th className="px-5 py-3 text-[12px] font-semibold text-deep-navy uppercase">
                        Private Contact
                      </th>
                      <th className="px-5 py-3 text-[12px] font-semibold text-deep-navy uppercase">
                        Status
                      </th>
                      <th className="px-5 py-3 text-[12px] font-semibold text-deep-navy uppercase">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle">
                    {filteredItemsForTab.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-5 py-10 text-center text-[14px] text-secondary-text"
                        >
                          No matching items found.
                        </td>
                      </tr>
                    ) : (
                      filteredItemsForTab.map((item) => {
                        const priv =
                          privateByItemId.get(item.id) ||
                          privateByItemId.get(item.itemId);
                        return (
                          <tr key={item.id} className="hover:bg-canvas-bg/40">
                            <td className="px-5 py-4">
                              <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-xl overflow-hidden bg-canvas-bg border border-border-subtle shrink-0">
                                  <ResilientImage
                                    src={item.imageUrl}
                                    alt={item.itemName}
                                    className="w-full h-full object-cover"
                                    category={item.category}
                                    fallbackLabel={item.itemName}
                                  />
                                </div>
                                <div>
                                  <span className="font-mono text-[11px] font-semibold text-primary-blue">
                                    {item.itemId}
                                  </span>
                                  <p className="text-[14px] font-semibold text-deep-navy">
                                    {item.itemName}
                                  </p>
                                  <p className="text-[12px] text-secondary-text">
                                    {item.category} · {item.colour}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="px-5 py-4 text-[13px] text-secondary-text">
                              <p className="text-deep-navy font-medium">{item.location}</p>
                              <p className="text-[12px]">{formatDisplayDate(item.eventDate)}</p>
                              {item.collectionPointLabel && (
                                <p className="text-[11px] text-primary-blue mt-0.5">
                                  {item.collectionPointLabel}
                                </p>
                              )}
                            </td>
                            <td className="px-5 py-4 text-[12px]">
                              {priv ? (
                                <div className="flex flex-col gap-0.5">
                                  <span className="font-semibold text-deep-navy">
                                    {priv.reporterName}
                                  </span>
                                  <span className="text-secondary-text">{priv.reporterMobile}</span>
                                  {priv.reporterEmail && (
                                    <span className="text-secondary-text truncate max-w-[180px]">
                                      {priv.reporterEmail}
                                    </span>
                                  )}
                                </div>
                              ) : (
                                <span className="text-secondary-text italic">
                                  {item.isDemo ? 'Starter catalog item' : 'No private record'}
                                </span>
                              )}
                            </td>
                            <td className="px-5 py-4">
                              <span
                                className={`px-2.5 py-1 rounded-full text-[12px] font-medium whitespace-nowrap ${
                                  STATUS_BADGE_CLASS[item.status] ||
                                  'bg-primary-soft text-on-primary-soft'
                                }`}
                              >
                                {item.status}
                              </span>
                            </td>
                            <td className="px-5 py-4">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setInspectingItem(item)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-primary-soft text-on-primary-soft hover:bg-primary-blue hover:text-white text-[12px] font-semibold transition-colors"
                                >
                                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>Inspect</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openEditItem(item)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border-subtle text-deep-navy hover:bg-canvas-bg text-[12px] font-semibold transition-colors"
                                >
                                  <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>Edit</span>
                                </button>
                                {confirmDeleteId === item.id ? (
                                  <button
                                    type="button"
                                    disabled={busyId === item.id}
                                    onClick={() => handleDeleteConfirm(item)}
                                    className="px-2.5 py-1.5 rounded-lg bg-danger text-white text-[12px] font-semibold"
                                  >
                                    {busyId === item.id ? 'Removing…' : 'Confirm Delete'}
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(item.id)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border-subtle text-danger hover:bg-danger-soft text-[12px] font-semibold transition-colors"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>Delete</span>
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* CLAIMS QUEUE */}
          {section === 'claims' && (
            <section className="bg-surface-white border border-border-subtle rounded-2xl shadow-xs overflow-hidden">
              <div className="p-5 sm:p-6 border-b border-border-subtle flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-title text-[18px] font-semibold text-deep-navy">
                    Ownership Claims Review &amp; Handover
                  </h2>
                  <p className="text-[13px] text-secondary-text">
                    Inspect confidential proof and finder contacts. Confirm physical handover
                    separately only when the claimant collects the item in person.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
                  <input
                    type="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search claim ID, item, claimant..."
                    className="px-3.5 py-2 rounded-xl border border-border-subtle text-[13px] text-deep-navy w-full sm:w-60 focus:outline-none focus:ring-2 focus:ring-primary-blue/20"
                  />
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-border-subtle text-[13px] text-deep-navy bg-surface-white"
                  >
                    <option value="All">All Statuses</option>
                    <option value="Pending">Pending</option>
                    <option value="Under Verification">Under Verification</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-canvas-bg border-b border-border-subtle">
                    <tr>
                      <th className="px-5 py-3 text-[12px] font-semibold text-deep-navy uppercase">
                        Claim ID
                      </th>
                      <th className="px-5 py-3 text-[12px] font-semibold text-deep-navy uppercase">
                        Item
                      </th>
                      <th className="px-5 py-3 text-[12px] font-semibold text-deep-navy uppercase">
                        Claimant Contact
                      </th>
                      <th className="px-5 py-3 text-[12px] font-semibold text-deep-navy uppercase">
                        Status
                      </th>
                      <th className="px-5 py-3 text-[12px] font-semibold text-deep-navy uppercase">
                        Workflow Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle">
                    {filteredClaims.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-5 py-10 text-center text-[14px] text-secondary-text"
                        >
                          No ownership claims match the current filter.
                        </td>
                      </tr>
                    ) : (
                      filteredClaims.map((claim) => (
                        <tr key={claim.id} className="hover:bg-canvas-bg/40">
                          <td className="px-5 py-4 font-mono text-[12px] font-semibold text-primary-blue">
                            {claim.claimId}
                          </td>
                          <td className="px-5 py-4">
                            <p className="text-[14px] font-semibold text-deep-navy">
                              {claim.itemTitle}
                            </p>
                            <p className="text-[12px] font-mono text-secondary-text">
                              {claim.itemId}
                            </p>
                          </td>
                          <td className="px-5 py-4 text-[13px]">
                            <p className="font-semibold text-deep-navy">{claim.claimantName}</p>
                            <p className="text-[12px] text-secondary-text">
                              {claim.claimantMobile}
                            </p>
                            {claim.claimantEmail && (
                              <p className="text-[12px] text-secondary-text">
                                {claim.claimantEmail}
                              </p>
                            )}
                          </td>
                          <td className="px-5 py-4">
                            <span
                              className={`px-2.5 py-1 rounded-full text-[12px] font-medium whitespace-nowrap ${
                                STATUS_BADGE_CLASS[claim.status] ||
                                'bg-canvas-bg text-deep-navy'
                              }`}
                            >
                              {claim.status}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openClaimReview(claim)}
                                className="px-3.5 py-1.5 rounded-xl bg-primary-blue text-on-primary-blue hover:bg-deep-navy text-[12px] font-semibold whitespace-nowrap transition-colors"
                              >
                                Review Details
                              </button>
                              {claim.status === 'Approved' && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setHandoverTarget(claim);
                                    setHandoverRemarksInput(
                                      claim.adminRemarks ||
                                        'Physical handover verified with ID at Security Desk.',
                                    );
                                  }}
                                  className="px-3.5 py-1.5 rounded-xl bg-success text-white hover:opacity-90 text-[12px] font-semibold whitespace-nowrap"
                                >
                                  Confirm Handover
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* RETURNED ITEMS ARCHIVE */}
          {section === 'returned-items' && (
            <section className="bg-surface-white border border-border-subtle rounded-2xl shadow-xs overflow-hidden">
              <div className="p-5 sm:p-6 border-b border-border-subtle">
                <h2 className="font-title text-[18px] font-semibold text-deep-navy">
                  Returned Items Archive
                </h2>
                <p className="text-[13px] text-secondary-text">
                  Items marked Returned following confirmed physical handover by an administrator.
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-canvas-bg border-b border-border-subtle">
                    <tr>
                      <th className="px-5 py-3 text-[12px] font-semibold text-deep-navy uppercase">
                        Item ID
                      </th>
                      <th className="px-5 py-3 text-[12px] font-semibold text-deep-navy uppercase">
                        Item Name
                      </th>
                      <th className="px-5 py-3 text-[12px] font-semibold text-deep-navy uppercase">
                        Collection Point
                      </th>
                      <th className="px-5 py-3 text-[12px] font-semibold text-deep-navy uppercase">
                        Completed Claim
                      </th>
                      <th className="px-5 py-3 text-[12px] font-semibold text-deep-navy uppercase">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle">
                    {returnedItems.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-5 py-10 text-center text-[14px] text-secondary-text"
                        >
                          No returned items recorded yet.
                        </td>
                      </tr>
                    ) : (
                      returnedItems.map((item) => {
                        const completedClaim = claims.find(
                          (c) =>
                            (c.itemDocId === item.id || c.itemId === item.itemId) &&
                            c.status === 'Completed',
                        );
                        return (
                          <tr key={item.id} className="hover:bg-canvas-bg/40">
                            <td className="px-5 py-4 font-mono text-[12px] font-semibold text-primary-blue">
                              {item.itemId}
                            </td>
                            <td className="px-5 py-4">
                              <p className="text-[14px] font-semibold text-deep-navy">
                                {item.itemName}
                              </p>
                              <p className="text-[12px] text-secondary-text">
                                {item.category} · {item.colour}
                              </p>
                            </td>
                            <td className="px-5 py-4 text-[13px] text-secondary-text">
                              {item.collectionPointLabel || item.location}
                            </td>
                            <td className="px-5 py-4 text-[13px]">
                              {completedClaim ? (
                                <div>
                                  <span className="font-mono text-[12px] font-semibold text-deep-navy">
                                    {completedClaim.claimId}
                                  </span>{' '}
                                  <span className="text-secondary-text">
                                    · {completedClaim.claimantName}
                                  </span>
                                </div>
                              ) : (
                                <span className="text-secondary-text">Desk Verified</span>
                              )}
                            </td>
                            <td className="px-5 py-4">
                              <span className="px-2.5 py-1 rounded-full bg-success-soft text-on-success-soft text-[12px] font-medium">
                                Returned
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* SETTINGS */}
          {section === 'settings' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <section className="bg-surface-white border border-border-subtle rounded-2xl p-6 shadow-xs flex flex-col gap-4">
                <h2 className="font-title text-[17px] font-semibold text-deep-navy">
                  Authorized Admin Allowlist
                </h2>
                <p className="text-[13px] leading-[21px] text-secondary-text">
                  Enforced both by Firebase Authentication ID token verification on the backend (
                  <code className="font-mono text-[12px]">POST /api/admin/verify</code>) and by
                  deployed Firestore Security Rules.
                </p>
                <div className="flex flex-col gap-2">
                  {AUTHORIZED_ADMIN_EMAILS.map((email) => (
                    <div
                      key={email}
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-canvas-bg border border-border-subtle"
                    >
                      <span className="text-[13px] font-mono font-medium text-deep-navy">
                        {email}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-success-soft text-on-success-soft text-[11px] font-semibold">
                        Allowlisted
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="bg-surface-white border border-border-subtle rounded-2xl p-6 shadow-xs flex flex-col gap-4">
                <h2 className="font-title text-[17px] font-semibold text-deep-navy">
                  Cloudinary &amp; Firestore Catalog Controls
                </h2>
                <div className="px-4 py-3 rounded-xl bg-canvas-bg border border-border-subtle flex items-center justify-between">
                  <span className="text-[13px] font-medium text-deep-navy">
                    Cloudinary Image Upload Endpoint
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                      cloudinaryStatus === 'configured'
                        ? 'bg-success-soft text-on-success-soft'
                        : cloudinaryStatus === 'checking'
                          ? 'bg-primary-soft text-on-primary-soft'
                          : 'bg-warning-soft text-on-warning-soft'
                    }`}
                  >
                    {cloudinaryStatus === 'configured'
                      ? 'Configured'
                      : cloudinaryStatus === 'checking'
                        ? 'Checking…'
                        : 'Configure Secrets'}
                  </span>
                </div>

                <div className="px-4 py-3 rounded-xl bg-canvas-bg border border-border-subtle">
                  <p className="text-[13px] font-semibold text-deep-navy mb-1">
                    Smart Item Matching Weights
                  </p>
                  <p className="text-[12px] text-secondary-text">
                    Category (30%) · Item Name &amp; Brand (25%) · Location (20%) · Colour (15%) ·
                    Date Proximity (10%)
                  </p>
                </div>

                <button
                  type="button"
                  disabled={busyId === 'seed'}
                  onClick={handleSeedClick}
                  className="mt-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary-blue text-on-primary-blue hover:bg-deep-navy disabled:opacity-60 transition-colors text-[13px] font-semibold"
                >
                  <CloudUpload className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {busyId === 'seed'
                      ? 'Syncing Catalog to Firestore…'
                      : 'Sync Starter Catalog to Firestore'}
                  </span>
                </button>
              </section>
            </div>
          )}
        </main>
      </div>

      {/* Notifications Slide-Over Drawer */}
      <AnimatePresence>
        {notifDrawerOpen && (
          <motion.div
            initial={prefersReducedMotion ? undefined : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            className="fixed inset-0 z-50 bg-deep-navy/40 flex justify-end"
          >
            <motion.div
              initial={prefersReducedMotion ? undefined : { x: 320 }}
              animate={{ x: 0 }}
              exit={prefersReducedMotion ? undefined : { x: 320 }}
              transition={{ duration: 0.22 }}
              className="w-full max-w-md bg-surface-white h-full shadow-2xl border-l border-border-subtle flex flex-col"
            >
              <div className="px-6 py-4 border-b border-border-subtle flex items-center justify-between">
                <h2 className="font-title text-[17px] font-semibold text-deep-navy">
                  Admin Notifications ({unreadNotifsCount} unread)
                </h2>
                <button
                  type="button"
                  onClick={() => setNotifDrawerOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-canvas-bg text-secondary-text"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto divide-y divide-border-subtle">
                {notifications.length === 0 ? (
                  <p className="p-8 text-center text-[13px] text-secondary-text">
                    No notifications yet.
                  </p>
                ) : (
                  notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        void onMarkNotificationRead(n);
                        setNotifDrawerOpen(false);
                        if (n.relatedItemId) {
                          const target = items.find(
                            (i) => i.id === n.relatedItemId || i.itemId === n.relatedItemId,
                          );
                          if (target) setInspectingItem(target);
                        }
                      }}
                      className={`w-full text-left p-5 hover:bg-canvas-bg transition-colors flex flex-col gap-1 ${
                        !n.isRead ? 'bg-primary-soft/35' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[14px] font-semibold text-deep-navy">{n.title}</span>
                        {!n.isRead && (
                          <span className="w-2 h-2 rounded-full bg-primary-blue shrink-0" />
                        )}
                      </div>
                      <p className="text-[13px] text-secondary-text">{n.message}</p>
                      <span className="text-[11px] text-secondary-text/80 mt-1">
                        {n.createdAtLabel}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Item Inspector Modal (Private Contact Info + Smart Matches) */}
      <AnimatePresence>
        {inspectingItem && (
          <motion.div
            initial={prefersReducedMotion ? undefined : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            className="fixed inset-0 z-50 bg-deep-navy/45 backdrop-blur-[2px] flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96, y: 10 }}
              className="bg-surface-white border border-border-subtle rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-xl"
            >
              <div className="px-6 py-4 border-b border-border-subtle flex items-center justify-between sticky top-0 bg-surface-white z-10">
                <div>
                  <span className="font-mono text-[12px] font-semibold text-primary-blue">
                    {inspectingItem.itemId} · {inspectingItem.type.toUpperCase()}
                  </span>
                  <h2 className="font-title text-[18px] font-semibold text-deep-navy">
                    {inspectingItem.itemName}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectingItem(null)}
                  className="p-1.5 rounded-lg hover:bg-canvas-bg text-secondary-text"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 flex flex-col gap-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-start">
                  <div className="aspect-[4/3] rounded-xl overflow-hidden bg-canvas-bg border border-border-subtle">
                    <ResilientImage
                      src={inspectingItem.imageUrl}
                      alt={inspectingItem.itemName}
                      className="w-full h-full object-cover"
                      category={inspectingItem.category}
                      fallbackLabel={inspectingItem.itemName}
                    />
                  </div>
                  <div className="flex flex-col gap-2 text-[13px]">
                    <p className="text-secondary-text">{inspectingItem.description}</p>
                    <p className="flex items-center gap-1.5 text-deep-navy font-medium mt-1">
                      <MapPin className="w-4 h-4 text-primary-blue" aria-hidden="true" />
                      <span>
                        {inspectingItem.location} · {formatDisplayDate(inspectingItem.eventDate)}
                      </span>
                    </p>
                    {inspectingItem.collectionPointLabel && (
                      <p className="text-[12px] text-primary-blue font-medium">
                        Custody: {inspectingItem.collectionPointLabel}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setInspectingItem(null);
                        navigate(`/items/${inspectingItem.id}`);
                      }}
                      className="mt-2 self-start text-[12px] font-semibold text-primary-blue hover:underline"
                    >
                      Open Public Listing View
                    </button>
                  </div>
                </div>

                {/* Confidential Contact Block */}
                <div className="bg-primary-soft/45 border border-primary-blue/20 rounded-xl p-4">
                  <div className="flex items-center gap-1.5 text-[12px] font-semibold text-primary-blue mb-2">
                    <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      Confidential {inspectingItem.type === 'found' ? 'Finder' : 'Reporter'} Contact
                    </span>
                  </div>
                  {inspectingPrivate ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px]">
                      <div className="flex items-center gap-2 text-deep-navy">
                        <User className="w-4 h-4 text-primary-blue" aria-hidden="true" />
                        <span className="font-semibold">{inspectingPrivate.reporterName}</span>
                      </div>
                      <div className="flex items-center gap-2 text-deep-navy">
                        <Phone className="w-4 h-4 text-primary-blue" aria-hidden="true" />
                        <span className="font-mono">{inspectingPrivate.reporterMobile}</span>
                      </div>
                      {inspectingPrivate.reporterEmail && (
                        <div className="flex items-center gap-2 text-deep-navy sm:col-span-2">
                          <Mail className="w-4 h-4 text-primary-blue" aria-hidden="true" />
                          <span>{inspectingPrivate.reporterEmail}</span>
                        </div>
                      )}
                      {inspectingPrivate.collectionLocationDetails && (
                        <p className="text-[12px] text-secondary-text sm:col-span-2">
                          Location Notes: {inspectingPrivate.collectionLocationDetails}
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="text-[13px] text-secondary-text">
                      No confidential contact record linked to this catalog entry yet.
                    </p>
                  )}
                </div>

                {/* Smart Match Candidates */}
                <div>
                  <h3 className="font-title text-[14px] font-semibold text-deep-navy flex items-center gap-1.5 mb-2.5">
                    <Sparkles className="w-4 h-4 text-primary-blue" aria-hidden="true" />
                    <span>Smart Match Suggestions</span>
                  </h3>
                  {inspectingMatches.length === 0 ? (
                    <p className="text-[13px] text-secondary-text">
                      No opposite-type matches scored above threshold.
                    </p>
                  ) : (
                    <div className="flex flex-col gap-2">
                      {inspectingMatches.map((m) => (
                        <div
                          key={m.item.id}
                          className="p-3 rounded-xl bg-canvas-bg border border-border-subtle flex items-center justify-between gap-3"
                        >
                          <div>
                            <span className="font-mono text-[11px] font-semibold text-primary-blue">
                              {m.item.itemId}
                            </span>
                            <p className="text-[13px] font-semibold text-deep-navy">
                              {m.item.itemName}
                            </p>
                            <p className="text-[12px] text-secondary-text">
                              {m.item.location} · {formatDisplayDate(m.item.eventDate)}
                            </p>
                          </div>
                          <span className="text-[12px] font-semibold text-primary-blue tabular-nums">
                            {m.score}% ({m.label})
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Report Modal */}
      <AnimatePresence>
        {editingItem && editForm && (
          <motion.div
            initial={prefersReducedMotion ? undefined : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            className="fixed inset-0 z-50 bg-deep-navy/45 backdrop-blur-[2px] flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
          >
            <motion.form
              onSubmit={handleSaveEdit}
              initial={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96, y: 10 }}
              className="bg-surface-white border border-border-subtle rounded-2xl max-w-lg w-full shadow-xl overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-border-subtle flex items-center justify-between">
                <h2 className="font-title text-[17px] font-semibold text-deep-navy">
                  Edit Report {editingItem.itemId}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setEditingItem(null);
                    setEditForm(null);
                  }}
                  className="p-1.5 rounded-lg hover:bg-canvas-bg text-secondary-text"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 flex flex-col gap-3.5 max-h-[75vh] overflow-y-auto">
                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-medium text-secondary-text">Item Name</span>
                  <input
                    type="text"
                    required
                    value={editForm.itemName}
                    onChange={(e) => setEditForm({ ...editForm, itemName: e.target.value })}
                    className="px-3.5 py-2 rounded-xl border border-border-subtle text-[14px]"
                  />
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1">
                    <span className="text-[12px] font-medium text-secondary-text">Category</span>
                    <select
                      value={editForm.category}
                      onChange={(e) =>
                        setEditForm({ ...editForm, category: e.target.value as ItemCategory })
                      }
                      className="px-3 py-2 rounded-xl border border-border-subtle text-[14px] bg-surface-white"
                    >
                      {CAMPUS_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-[12px] font-medium text-secondary-text">Status</span>
                    <select
                      value={editForm.status}
                      onChange={(e) =>
                        setEditForm({ ...editForm, status: e.target.value as ItemStatus })
                      }
                      className="px-3 py-2 rounded-xl border border-border-subtle text-[14px] bg-surface-white"
                    >
                      <option value="Active">Active</option>
                      <option value="Possible Match">Possible Match</option>
                      <option value="Claim Pending">Claim Pending</option>
                      <option value="Returned">Returned</option>
                    </select>
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1">
                    <span className="text-[12px] font-medium text-secondary-text">Colour</span>
                    <input
                      type="text"
                      required
                      value={editForm.colour}
                      onChange={(e) => setEditForm({ ...editForm, colour: e.target.value })}
                      className="px-3.5 py-2 rounded-xl border border-border-subtle text-[14px]"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-[12px] font-medium text-secondary-text">Event Date</span>
                    <input
                      type="date"
                      required
                      value={editForm.eventDate}
                      onChange={(e) => setEditForm({ ...editForm, eventDate: e.target.value })}
                      className="px-3.5 py-2 rounded-xl border border-border-subtle text-[14px]"
                    />
                  </label>
                </div>

                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-medium text-secondary-text">Location</span>
                  <input
                    type="text"
                    required
                    value={editForm.location}
                    onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                    className="px-3.5 py-2 rounded-xl border border-border-subtle text-[14px]"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-medium text-secondary-text">
                    Collection Point Label
                  </span>
                  <input
                    type="text"
                    value={editForm.collectionPointLabel}
                    onChange={(e) =>
                      setEditForm({ ...editForm, collectionPointLabel: e.target.value })
                    }
                    className="px-3.5 py-2 rounded-xl border border-border-subtle text-[14px]"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-medium text-secondary-text">Description</span>
                  <textarea
                    rows={3}
                    required
                    value={editForm.description}
                    onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                    className="px-3.5 py-2 rounded-xl border border-border-subtle text-[14px]"
                  />
                </label>
              </div>
              <div className="px-6 py-4 border-t border-border-subtle flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setEditingItem(null);
                    setEditForm(null);
                  }}
                  className="px-4 py-2 rounded-xl border border-border-subtle text-[13px] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busyId === editingItem.id}
                  className="px-5 py-2 rounded-xl bg-primary-blue text-on-primary-blue text-[13px] font-semibold hover:bg-deep-navy"
                >
                  {busyId === editingItem.id ? 'Saving…' : 'Save Changes'}
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Claim Proof Review Modal */}
      <AnimatePresence>
        {reviewingClaim && (
          <motion.div
            initial={prefersReducedMotion ? undefined : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            className="fixed inset-0 z-50 bg-deep-navy/45 backdrop-blur-[2px] flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96, y: 10 }}
              className="bg-surface-white border border-border-subtle rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-xl"
            >
              <div className="px-6 py-4 border-b border-border-subtle flex items-center justify-between sticky top-0 bg-surface-white">
                <div>
                  <h2 className="font-title text-[17px] font-semibold text-deep-navy">
                    Review Ownership Claim
                  </h2>
                  <p className="text-[12px] font-mono text-primary-blue">
                    {reviewingClaim.claimId} · {reviewingClaim.itemId} ({reviewingClaim.status})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setReviewingClaim(null)}
                  className="p-1.5 rounded-lg hover:bg-canvas-bg text-secondary-text"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 flex flex-col gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-canvas-bg border border-border-subtle rounded-xl p-4 text-[13px]">
                  <div>
                    <span className="text-[11px] font-medium text-secondary-text block">
                      Claimant
                    </span>
                    <span className="font-semibold text-deep-navy">
                      {reviewingClaim.claimantName}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] font-medium text-secondary-text block">
                      Claimant Contact
                    </span>
                    <span className="font-mono text-deep-navy">{reviewingClaim.claimantMobile}</span>
                    {reviewingClaim.claimantEmail && (
                      <span className="block text-[12px] text-secondary-text">
                        {reviewingClaim.claimantEmail}
                      </span>
                    )}
                  </div>
                </div>

                <div className="bg-canvas-bg border border-border-subtle rounded-xl p-4 flex flex-col gap-2">
                  <div>
                    <span className="text-[11px] font-semibold text-secondary-text uppercase">
                      Private Proof Description
                    </span>
                    <p className="text-[14px] text-deep-navy mt-0.5">
                      {reviewingClaim.proofDescription}
                    </p>
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-secondary-text uppercase">
                      Unique Identifying Features
                    </span>
                    <p className="text-[13px] text-deep-navy mt-0.5">
                      {reviewingClaim.identifyingFeatures}
                    </p>
                  </div>
                  {reviewingClaim.additionalEvidence && (
                    <div>
                      <span className="text-[11px] font-semibold text-secondary-text uppercase">
                        Additional Evidence
                      </span>
                      <p className="text-[13px] text-deep-navy mt-0.5">
                        {reviewingClaim.additionalEvidence}
                      </p>
                    </div>
                  )}
                </div>

                {reviewingItem && (
                  <div className="bg-primary-soft/45 border border-primary-blue/20 rounded-xl p-4 text-[13px]">
                    <p className="text-[11px] font-semibold text-primary-blue uppercase mb-1">
                      Item Custody &amp; Finder Contact
                    </p>
                    <p className="font-semibold text-deep-navy">
                      {reviewingItem.collectionPointLabel || reviewingItem.location}
                    </p>
                    {reviewingFinderPrivate ? (
                      <p className="text-secondary-text mt-1">
                        Finder: {reviewingFinderPrivate.reporterName} ·{' '}
                        {reviewingFinderPrivate.reporterMobile}
                        {reviewingFinderPrivate.collectionLocationDetails
                          ? ` (${reviewingFinderPrivate.collectionLocationDetails})`
                          : ''}
                      </p>
                    ) : (
                      <p className="text-secondary-text mt-1">
                        Held at {reviewingItem.collectionPointLabel || reviewingItem.location}
                      </p>
                    )}
                  </div>
                )}

                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-medium text-secondary-text">
                    Admin Verification Remarks
                  </span>
                  <textarea
                    rows={2}
                    value={adminRemarksInput}
                    onChange={(e) => setAdminRemarksInput(e.target.value)}
                    placeholder="Record verification notes or collection instructions..."
                    className="px-3.5 py-2 rounded-xl border border-border-subtle text-[14px]"
                  />
                </label>

                <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-border-subtle">
                  {reviewingClaim.status !== 'Completed' && (
                    <>
                      <button
                        type="button"
                        disabled={busyId === reviewingClaim.id}
                        onClick={() =>
                          handleClaimDecision(
                            reviewingClaim,
                            'Rejected',
                            adminRemarksInput || 'Submitted details did not match item record.',
                          )
                        }
                        className="px-4 py-2 rounded-xl bg-danger-soft text-on-danger-soft text-[13px] font-semibold"
                      >
                        Reject Claim
                      </button>
                      {reviewingClaim.status === 'Pending' && (
                        <button
                          type="button"
                          disabled={busyId === reviewingClaim.id}
                          onClick={() =>
                            handleClaimDecision(
                              reviewingClaim,
                              'Under Verification',
                              adminRemarksInput || 'Proof under review by campus desk.',
                            )
                          }
                          className="px-4 py-2 rounded-xl border border-border-subtle text-deep-navy text-[13px] font-semibold"
                        >
                          Mark Under Verification
                        </button>
                      )}
                      {reviewingClaim.status !== 'Approved' && (
                        <button
                          type="button"
                          disabled={busyId === reviewingClaim.id}
                          onClick={() =>
                            handleClaimDecision(
                              reviewingClaim,
                              'Approved',
                              adminRemarksInput ||
                                'Ownership approved. Claimant invited for in-person handover verification.',
                            )
                          }
                          className="px-4 py-2 rounded-xl bg-primary-blue text-on-primary-blue hover:bg-deep-navy text-[13px] font-semibold"
                        >
                          Approve Claim
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Separate Physical Handover Confirmation Modal */}
      <AnimatePresence>
        {handoverTarget && (
          <motion.div
            initial={prefersReducedMotion ? undefined : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            className="fixed inset-0 z-50 bg-deep-navy/45 backdrop-blur-[2px] flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
          >
            <motion.form
              onSubmit={handleConfirmHandoverSubmit}
              initial={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96, y: 10 }}
              className="bg-surface-white border border-border-subtle rounded-2xl max-w-md w-full shadow-xl overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-border-subtle flex items-center justify-between">
                <h2 className="font-title text-[17px] font-semibold text-deep-navy">
                  Confirm Physical Handover
                </h2>
                <button
                  type="button"
                  onClick={() => setHandoverTarget(null)}
                  className="p-1.5 rounded-lg hover:bg-canvas-bg text-secondary-text"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 flex flex-col gap-4">
                <p className="text-[13px] leading-[21px] text-secondary-text">
                  Confirm that <strong className="text-deep-navy">{handoverTarget.claimantName}</strong>{' '}
                  has physically collected{' '}
                  <strong className="text-deep-navy">{handoverTarget.itemTitle}</strong> (
                  <span className="font-mono">{handoverTarget.itemId}</span>). This completes claim{' '}
                  <span className="font-mono">{handoverTarget.claimId}</span> and marks the item{' '}
                  <strong className="text-success">Returned</strong>.
                </p>

                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-medium text-secondary-text">
                    Handover Verification Notes *
                  </span>
                  <textarea
                    rows={2}
                    required
                    value={handoverRemarksInput}
                    onChange={(e) => setHandoverRemarksInput(e.target.value)}
                    placeholder="e.g. Verified student ID card at Main Gate Security Office."
                    className="px-3.5 py-2 rounded-xl border border-border-subtle text-[14px]"
                  />
                </label>

                <div className="flex justify-end gap-2.5 pt-2 border-t border-border-subtle">
                  <button
                    type="button"
                    onClick={() => setHandoverTarget(null)}
                    className="px-4 py-2 rounded-xl border border-border-subtle text-[13px] font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={busyId === handoverTarget.id}
                    className="px-4 py-2 rounded-xl bg-success text-white hover:opacity-90 text-[13px] font-semibold"
                  >
                    {busyId === handoverTarget.id ? 'Completing…' : 'Mark Completed & Returned'}
                  </button>
                </div>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
