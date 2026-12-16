import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { CheckCircle2 } from 'lucide-react';
import {
  AdminDashboardView,
  AdminItemUpdatePayload,
} from './components/AdminDashboardView';
import { AdminLoginPage } from './components/AdminLoginPage';
import { BrowseItemsView } from './components/BrowseItemsView';
import { HomeView } from './components/HomeView';
import { ItemDetailsView } from './components/ItemDetailsView';
import { PublicFooter } from './components/PublicFooter';
import { PublicHeader } from './components/PublicHeader';
import { PublicReportPayload, ReportFormPage } from './components/ReportFormPage';
import { AboutPage, ContactPage, HowItWorksPage } from './components/StaticPages';
import { PublicClaimPayload, SubmitClaimPage } from './components/SubmitClaimPage';
import {
  INITIAL_CLAIMS,
  INITIAL_ITEMS,
  INITIAL_PRIVATE_REPORTS,
  computeSmartMatches,
} from './data/seedData';
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isAllowlistedAdminEmail,
} from './firebase';
import {
  AdminSection,
  ClaimRecord,
  ClaimStatus,
  CollectionOption,
  ItemCategory,
  ItemReport,
  ItemStatus,
  NotificationItem,
  PrivateReportRecord,
} from './types';

function makeSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

function getCollectionPointLabel(
  option: CollectionOption,
  details: string,
): string {
  if (option === 'lost_report') return '';
  if (option === 'security_office') return 'College Security Office (Main Gate)';
  if (option === 'with_finder') return 'Held by Finder (Admin Coordinated)';
  return details.slice(0, 140);
}

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
};

interface AdminProtectedRouteProps {
  authReady: boolean;
  isAdmin: boolean;
  children: React.ReactNode;
}

const AdminProtectedRoute: React.FC<AdminProtectedRouteProps> = ({
  authReady,
  isAdmin,
  children,
}) => {
  if (!authReady) {
    return (
      <div className="min-h-screen bg-canvas-bg flex items-center justify-center text-secondary-text text-[14px]">
        Verifying administrator session…
      </div>
    );
  }
  if (!isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }
  return <>{children}</>;
};

interface PublicShellProps {
  isAdmin: boolean;
  children: React.ReactNode;
}

const PublicShell: React.FC<PublicShellProps> = ({ isAdmin, children }) => (
  <div className="min-h-screen flex flex-col bg-canvas-bg text-deep-navy">
    <PublicHeader isAdmin={isAdmin} />
    <main className="flex-1">{children}</main>
    <PublicFooter />
  </div>
);

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [adminAuthChecking, setAdminAuthChecking] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');
  const [adminAuthError, setAdminAuthError] = useState('');

  const [itemsLoading, setItemsLoading] = useState(true);
  const [firestoreItems, setFirestoreItems] = useState<ItemReport[]>([]);
  const [hiddenDemoItemIds, setHiddenDemoItemIds] = useState<Set<string>>(new Set());
  const [firestorePrivateReports, setFirestorePrivateReports] = useState<
    PrivateReportRecord[]
  >([]);
  const [firestoreClaims, setFirestoreClaims] = useState<ClaimRecord[]>([]);
  const [firestoreNotifications, setFirestoreNotifications] = useState<
    NotificationItem[]
  >([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const loadPublicItems = useCallback(async () => {
    try {
      const q = query(
        collection(db, 'items'),
        where('status', 'in', ['Active', 'Possible Match', 'Claim Pending', 'Returned']),
        limit(100),
      );
      const snap = await getDocs(q);
      const loaded: ItemReport[] = snap.docs.map((d) => {
        const data = d.data();
        const createdAtMs =
          data.createdAt && typeof data.createdAt.toMillis === 'function'
            ? data.createdAt.toMillis()
            : Date.parse(String(data.eventDate || '2026-12-16'));
        return {
          id: d.id,
          itemId: String(data.itemId || ''),
          type: data.type === 'found' ? 'found' : 'lost',
          itemName: String(data.itemName || ''),
          category: (data.category as ItemCategory) || 'Other',
          brand: String(data.brand || ''),
          colour: String(data.colour || ''),
          description: String(data.description || ''),
          imageUrl: String(data.imageUrl || ''),
          location: String(data.location || ''),
          eventDate: String(data.eventDate || '2026-12-16'),
          collectionOption:
            (data.collectionOption as CollectionOption) || 'lost_report',
          collectionPointLabel: String(data.collectionPointLabel || ''),
          status: (data.status as ItemStatus) || 'Active',
          createdAtMs,
          isDemo: false,
        };
      });
      setFirestoreItems(loaded);
    } catch (error) {
      console.warn('Unable to load public Firestore items:', error);
    } finally {
      setItemsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPublicItems();
  }, [loadPublicItems]);

  const loadAdminData = useCallback(async () => {
    try {
      const [privSnap, claimsSnap, notifsSnap] = await Promise.all([
        getDocs(query(collection(db, 'privateReports'), limit(100))),
        getDocs(
          query(collection(db, 'claims'), orderBy('createdAt', 'desc'), limit(100)),
        ),
        getDocs(
          query(
            collection(db, 'notifications'),
            orderBy('createdAt', 'desc'),
            limit(50),
          ),
        ),
      ]);

      setFirestorePrivateReports(
        privSnap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            itemDocId: String(data.itemDocId || d.id),
            itemId: String(data.itemId || ''),
            reporterName: String(data.reporterName || ''),
            reporterMobile: String(data.reporterMobile || ''),
            reporterEmail: String(data.reporterEmail || ''),
            collectionLocationDetails: String(data.collectionLocationDetails || ''),
            privateDescription: String(data.privateDescription || ''),
            createdAtLabel:
              data.createdAt && typeof data.createdAt.toDate === 'function'
                ? data.createdAt.toDate().toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })
                : 'Recent',
            isDemo: false,
          };
        }),
      );

      setFirestoreClaims(
        claimsSnap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            claimId: String(data.claimId || ''),
            itemDocId: String(data.itemDocId || ''),
            itemId: String(data.itemId || ''),
            itemTitle: String(data.itemTitle || ''),
            claimantName: String(data.claimantName || ''),
            claimantMobile: String(data.claimantMobile || ''),
            claimantEmail: String(data.claimantEmail || ''),
            proofDescription: String(data.proofDescription || ''),
            identifyingFeatures: String(data.identifyingFeatures || ''),
            additionalEvidence: String(data.additionalEvidence || ''),
            status: (data.status as ClaimStatus) || 'Pending',
            adminRemarks: String(data.adminRemarks || ''),
            reviewedBy: String(data.reviewedBy || ''),
            reviewedAtIso: String(data.reviewedAtIso || ''),
            completedAtIso: String(data.completedAtIso || ''),
            handoverConfirmed: Boolean(data.handoverConfirmed),
            createdAtLabel:
              data.createdAt && typeof data.createdAt.toDate === 'function'
                ? data.createdAt.toDate().toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })
                : 'Recent',
            isDemo: false,
          };
        }),
      );

      setFirestoreNotifications(
        notifsSnap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            notificationId: String(data.notificationId || d.id),
            title: String(data.title || ''),
            message: String(data.message || ''),
            recipientContact: String(data.recipientContact || ''),
            relatedItemId: String(data.relatedItemId || ''),
            isRead: Boolean(data.isRead),
            createdAtLabel:
              data.createdAt && typeof data.createdAt.toDate === 'function'
                ? data.createdAt.toDate().toLocaleString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit',
                  })
                : 'Recent',
          };
        }),
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'admin-collections');
    }
  }, []);

  const verifyAdminSession = useCallback(async (user: User): Promise<boolean> => {
    try {
      const idToken = await user.getIdToken();
      const res = await fetch('/api/admin/verify', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
      });
      const data = (await res.json()) as {
        authorized?: boolean;
        email?: string;
        error?: string;
      };
      if (!res.ok || !data.authorized) {
        setAdminAuthError(
          data.error ||
            'Access denied. Only the two authorized CGC FINDHUB administrators may access this dashboard.',
        );
        return false;
      }
      setAdminEmail(data.email || user.email || '');
      setAdminAuthError('');
      return true;
    } catch {
      const fallbackAllow =
        Boolean(user.emailVerified) && isAllowlistedAdminEmail(user.email);
      if (!fallbackAllow) {
        setAdminAuthError(
          'Access denied. Only authorized CGC FINDHUB administrator accounts may sign in.',
        );
      }
      return fallbackAllow;
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setFirebaseUser(null);
        setIsAdmin(false);
        setAdminEmail('');
        setFirestorePrivateReports([]);
        setFirestoreClaims([]);
        setFirestoreNotifications([]);
        setAdminAuthChecking(false);
        setAuthReady(true);
        return;
      }

      setAdminAuthChecking(true);
      const authorized = await verifyAdminSession(user);
      if (!authorized) {
        setFirebaseUser(null);
        setIsAdmin(false);
        setAdminEmail('');
        await signOut(auth);
        setAdminAuthChecking(false);
        setAuthReady(true);
        return;
      }

      setFirebaseUser(user);
      setIsAdmin(true);
      await loadAdminData();
      setAdminAuthChecking(false);
      setAuthReady(true);
    });

    return () => unsubscribe();
  }, [verifyAdminSession, loadAdminData]);

  const allItems = useMemo(() => {
    const byId = new Map<string, ItemReport>();
    for (const item of INITIAL_ITEMS) {
      if (!hiddenDemoItemIds.has(item.id)) {
        byId.set(item.id, item);
      }
    }
    for (const item of firestoreItems) {
      byId.set(item.id, item);
    }
    return Array.from(byId.values()).sort(
      (a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0),
    );
  }, [firestoreItems, hiddenDemoItemIds]);

  const allPrivateReports = useMemo(() => {
    if (!isAdmin) return [];
    const byId = new Map<string, PrivateReportRecord>();
    for (const pr of INITIAL_PRIVATE_REPORTS) {
      if (!hiddenDemoItemIds.has(pr.itemDocId)) {
        byId.set(pr.itemDocId, pr);
      }
    }
    for (const pr of firestorePrivateReports) {
      byId.set(pr.itemDocId, pr);
    }
    return Array.from(byId.values());
  }, [isAdmin, firestorePrivateReports, hiddenDemoItemIds]);

  const allClaims = useMemo(() => {
    if (!isAdmin) return [];
    const byId = new Map<string, ClaimRecord>();
    for (const c of INITIAL_CLAIMS) {
      byId.set(c.id, c);
    }
    for (const c of firestoreClaims) {
      byId.set(c.id, c);
    }
    return Array.from(byId.values());
  }, [isAdmin, firestoreClaims]);

  const handleGoogleAdminSignIn = async () => {
    setAdminAuthError('');
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    if (!user) return;
    const authorized = await verifyAdminSession(user);
    if (!authorized) {
      await signOut(auth);
      throw new Error(
        'Access denied. Only the two authorized CGC FINDHUB administrator Gmail accounts are permitted.',
      );
    }
    showToast('Signed in to CGC FINDHUB Admin Desk.');
  };

  const handleAdminSignOut = async () => {
    await signOut(auth);
    setAdminAuthError('');
    showToast('Signed out of Admin Desk.');
  };

  const handleSubmitReport = async (
    payload: PublicReportPayload,
  ): Promise<ItemReport> => {
    const valRes = await fetch('/api/public/validate-report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        itemName: payload.itemName,
        colour: payload.colour,
        location: payload.location,
        description: payload.description,
        reporterName: payload.reporterName,
        reporterMobile: payload.reporterMobile,
        reporterEmail: payload.reporterEmail,
      }),
    });
    const valJson = (await valRes.json()) as { valid?: boolean; error?: string };
    if (!valRes.ok || !valJson.valid) {
      throw new Error(valJson.error || 'Please verify all required report fields.');
    }

    const itemDocId = makeSafeId('item');
    const numSuffix = Math.floor(1100 + Math.random() * 8800);
    const itemId = `CGC-${payload.type === 'lost' ? 'LST' : 'FND'}-${numSuffix}`;
    const collectionPointLabel = getCollectionPointLabel(
      payload.collectionOption,
      payload.collectionLocationDetails,
    );

    const candidateItem: ItemReport = {
      id: itemDocId,
      itemId,
      type: payload.type,
      itemName: payload.itemName.slice(0, 120),
      category: payload.category,
      brand: payload.brand.slice(0, 80),
      colour: payload.colour.slice(0, 40),
      description: payload.description.slice(0, 1000),
      imageUrl: payload.imageUrl.slice(0, 600),
      location: payload.location.slice(0, 120),
      eventDate: payload.eventDate,
      collectionOption: payload.collectionOption,
      collectionPointLabel,
      status: 'Active',
      createdAtMs: Date.now(),
      isDemo: false,
    };

    const matches = computeSmartMatches(candidateItem, allItems);
    if (matches.length > 0 && matches[0].score >= 70) {
      candidateItem.status = 'Possible Match';
    }

    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'items', itemDocId), {
        itemId: candidateItem.itemId,
        type: candidateItem.type,
        itemName: candidateItem.itemName,
        category: candidateItem.category,
        brand: candidateItem.brand,
        colour: candidateItem.colour,
        description: candidateItem.description,
        imageUrl: candidateItem.imageUrl,
        location: candidateItem.location,
        eventDate: candidateItem.eventDate,
        collectionOption: candidateItem.collectionOption,
        collectionPointLabel: candidateItem.collectionPointLabel,
        status: candidateItem.status,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'privateReports', itemDocId), {
        itemDocId,
        itemId: candidateItem.itemId,
        reporterName: payload.reporterName.slice(0, 80),
        reporterMobile: payload.reporterMobile.slice(0, 25),
        reporterEmail: payload.reporterEmail.slice(0, 120),
        collectionLocationDetails: payload.collectionLocationDetails.slice(0, 240),
        privateDescription: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      await loadPublicItems();
      if (isAdmin) {
        await loadAdminData();
      }
      showToast(`Report ${candidateItem.itemId} published.`);
      return candidateItem;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `items/${itemDocId}`);
    }
  };

  const handleSubmitClaim = async (
    payload: PublicClaimPayload,
  ): Promise<ClaimRecord> => {
    const valRes = await fetch('/api/public/validate-claim', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        itemDocId: payload.itemDocId,
        claimantName: payload.claimantName,
        claimantMobile: payload.claimantMobile,
        claimantEmail: payload.claimantEmail,
        proofDescription: payload.proofDescription,
        identifyingFeatures: payload.identifyingFeatures,
      }),
    });
    const valJson = (await valRes.json()) as { valid?: boolean; error?: string };
    if (!valRes.ok || !valJson.valid) {
      throw new Error(valJson.error || 'Please review your claim submission details.');
    }

    const claimDocId = makeSafeId('claim');
    const claimId = `CLM-${Math.floor(2100 + Math.random() * 7800)}`;

    try {
      // Ensure target item exists in Firestore (important if claiming a starter catalog item)
      const itemRef = doc(db, 'items', payload.itemDocId);
      const itemSnap = await getDoc(itemRef);
      if (!itemSnap.exists()) {
        const starter = allItems.find((i) => i.id === payload.itemDocId);
        if (!starter || starter.status === 'Returned') {
          throw new Error('Target item is not eligible for ownership claims.');
        }
        await setDoc(itemRef, {
          itemId: starter.itemId,
          type: starter.type,
          itemName: starter.itemName.slice(0, 120),
          category: starter.category,
          brand: starter.brand.slice(0, 80),
          colour: starter.colour.slice(0, 40),
          description: starter.description.slice(0, 1000),
          imageUrl: starter.imageUrl.slice(0, 600),
          location: starter.location.slice(0, 120),
          eventDate: starter.eventDate,
          collectionOption: starter.collectionOption,
          collectionPointLabel: starter.collectionPointLabel.slice(0, 140),
          status: starter.status === 'Possible Match' ? 'Possible Match' : 'Active',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      await setDoc(doc(db, 'claims', claimDocId), {
        claimId,
        itemDocId: payload.itemDocId,
        itemId: payload.itemId,
        itemTitle: payload.itemTitle.slice(0, 120),
        claimantName: payload.claimantName.slice(0, 80),
        claimantMobile: payload.claimantMobile.slice(0, 25),
        claimantEmail: payload.claimantEmail.slice(0, 120),
        proofDescription: payload.proofDescription.slice(0, 1000),
        identifyingFeatures: payload.identifyingFeatures.slice(0, 500),
        additionalEvidence: payload.additionalEvidence.slice(0, 500),
        status: 'Pending',
        adminRemarks: '',
        reviewedBy: '',
        reviewedAtIso: '',
        completedAtIso: '',
        handoverConfirmed: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await loadPublicItems();
      if (isAdmin) {
        await loadAdminData();
      }
      showToast(`Claim ${claimId} submitted for admin review.`);

      return {
        id: claimDocId,
        claimId,
        itemDocId: payload.itemDocId,
        itemId: payload.itemId,
        itemTitle: payload.itemTitle,
        claimantName: payload.claimantName,
        claimantMobile: payload.claimantMobile,
        claimantEmail: payload.claimantEmail,
        proofDescription: payload.proofDescription,
        identifyingFeatures: payload.identifyingFeatures,
        additionalEvidence: payload.additionalEvidence,
        status: 'Pending',
        adminRemarks: '',
        reviewedBy: '',
        reviewedAtIso: '',
        completedAtIso: '',
        handoverConfirmed: false,
        createdAtLabel: 'Just now',
        isDemo: false,
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `claims/${claimDocId}`);
    }
  };

  const ensureItemInFirestore = async (item: ItemReport) => {
    const itemRef = doc(db, 'items', item.id);
    const snap = await getDoc(itemRef);
    if (!snap.exists()) {
      await setDoc(itemRef, {
        itemId: item.itemId,
        type: item.type,
        itemName: item.itemName.slice(0, 120),
        category: item.category,
        brand: item.brand.slice(0, 80),
        colour: item.colour.slice(0, 40),
        description: item.description.slice(0, 1000),
        imageUrl: item.imageUrl.slice(0, 600),
        location: item.location.slice(0, 120),
        eventDate: item.eventDate,
        collectionOption: item.collectionOption,
        collectionPointLabel: item.collectionPointLabel.slice(0, 140),
        status: item.status === 'Possible Match' ? 'Possible Match' : 'Active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return itemRef;
  };

  const handleAdminUpdateItem = async (
    item: ItemReport,
    updates: AdminItemUpdatePayload,
  ) => {
    if (!firebaseUser || !isAdmin) return;
    try {
      const itemRef = await ensureItemInFirestore(item);
      await updateDoc(itemRef, {
        itemName: updates.itemName.trim().slice(0, 120),
        category: updates.category,
        brand: updates.brand.trim().slice(0, 80),
        colour: updates.colour.trim().slice(0, 40),
        location: updates.location.trim().slice(0, 120),
        eventDate: updates.eventDate,
        status: updates.status,
        collectionPointLabel: updates.collectionPointLabel.trim().slice(0, 140),
        description: updates.description.trim().slice(0, 1000),
        updatedAt: serverTimestamp(),
      });
      await loadPublicItems();
      showToast(`Saved updates for ${item.itemId}.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `items/${item.id}`);
    }
  };

  const handleAdminDeleteItem = async (item: ItemReport) => {
    if (!firebaseUser || !isAdmin) return;
    try {
      const itemRef = doc(db, 'items', item.id);
      const itemSnap = await getDoc(itemRef);
      if (itemSnap.exists()) {
        await deleteDoc(itemRef);
      }
      const privRef = doc(db, 'privateReports', item.id);
      const privSnap = await getDoc(privRef);
      if (privSnap.exists()) {
        await deleteDoc(privRef);
      }
      if (item.isDemo) {
        setHiddenDemoItemIds((prev) => new Set(prev).add(item.id));
      }
      await loadPublicItems();
      await loadAdminData();
      showToast(`Deleted report ${item.itemId}.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `items/${item.id}`);
    }
  };

  const ensureClaimInFirestore = async (claim: ClaimRecord) => {
    const claimRef = doc(db, 'claims', claim.id);
    const snap = await getDoc(claimRef);
    if (!snap.exists()) {
      const targetItem = allItems.find(
        (i) => i.id === claim.itemDocId || i.itemId === claim.itemId,
      );
      if (targetItem) {
        await ensureItemInFirestore(targetItem);
      }
      await setDoc(claimRef, {
        claimId: claim.claimId,
        itemDocId: claim.itemDocId,
        itemId: claim.itemId,
        itemTitle: claim.itemTitle.slice(0, 120),
        claimantName: claim.claimantName.slice(0, 80),
        claimantMobile: claim.claimantMobile.slice(0, 25),
        claimantEmail: claim.claimantEmail.slice(0, 120),
        proofDescription: claim.proofDescription.slice(0, 1000),
        identifyingFeatures: claim.identifyingFeatures.slice(0, 500),
        additionalEvidence: claim.additionalEvidence.slice(0, 500),
        status: 'Pending',
        adminRemarks: '',
        reviewedBy: '',
        reviewedAtIso: '',
        completedAtIso: '',
        handoverConfirmed: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return claimRef;
  };

  const handleAdminUpdateClaimStatus = async (
    claim: ClaimRecord,
    nextStatus: ClaimStatus,
    adminRemarks: string,
  ) => {
    if (!firebaseUser || !isAdmin) return;
    if (nextStatus === 'Completed') return; // Enforced exclusively via handleAdminConfirmHandover

    try {
      const claimRef = await ensureClaimInFirestore(claim);
      const nowIso = new Date().toISOString();

      await updateDoc(claimRef, {
        status: nextStatus,
        adminRemarks: adminRemarks.slice(0, 500),
        reviewedBy: firebaseUser.uid,
        reviewedAtIso: nowIso,
        updatedAt: serverTimestamp(),
      });

      const itemRef = doc(db, 'items', claim.itemDocId);
      const itemSnap = await getDoc(itemRef);
      if (itemSnap.exists()) {
        await updateDoc(itemRef, {
          status:
            nextStatus === 'Approved' || nextStatus === 'Under Verification'
              ? 'Claim Pending'
              : 'Active',
          updatedAt: serverTimestamp(),
        });
      }

      if (nextStatus === 'Approved' || nextStatus === 'Rejected') {
        const notifId = makeSafeId('notif');
        await setDoc(doc(db, 'notifications', notifId), {
          notificationId: notifId,
          title:
            nextStatus === 'Approved'
              ? `Claim ${claim.claimId} Approved`
              : `Claim ${claim.claimId} Rejected`,
          message: `${claim.claimantName} — ${claim.itemTitle} (${claim.itemId}): ${adminRemarks.slice(0, 160)}`,
          recipientContact: claim.claimantMobile,
          relatedItemId: claim.itemDocId,
          isRead: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      await loadPublicItems();
      await loadAdminData();
      showToast(`Claim ${claim.claimId} updated to ${nextStatus}.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `claims/${claim.id}`);
    }
  };

  const handleAdminConfirmHandover = async (
    claim: ClaimRecord,
    handoverRemarks: string,
  ) => {
    if (!firebaseUser || !isAdmin) return;
    try {
      const claimRef = await ensureClaimInFirestore(claim);
      const nowIso = new Date().toISOString();

      await updateDoc(claimRef, {
        status: 'Completed',
        handoverConfirmed: true,
        adminRemarks: handoverRemarks.slice(0, 500),
        reviewedBy: firebaseUser.uid,
        completedAtIso: nowIso,
        updatedAt: serverTimestamp(),
      });

      const itemRef = doc(db, 'items', claim.itemDocId);
      const itemSnap = await getDoc(itemRef);
      if (itemSnap.exists()) {
        await updateDoc(itemRef, {
          status: 'Returned',
          updatedAt: serverTimestamp(),
        });
      }

      const notifId = makeSafeId('notif');
      await setDoc(doc(db, 'notifications', notifId), {
        notificationId: notifId,
        title: `Physical Handover Completed (${claim.itemId})`,
        message: `${claim.itemTitle} physically handed over to ${claim.claimantName} (${claim.claimId}).`,
        recipientContact: claim.claimantMobile,
        relatedItemId: claim.itemDocId,
        isRead: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await loadPublicItems();
      await loadAdminData();
      showToast(`Handover confirmed for ${claim.itemId}.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `claims/${claim.id}`);
    }
  };

  const handleMarkNotificationRead = async (notification: NotificationItem) => {
    if (!firebaseUser || !isAdmin || notification.isRead) return;
    try {
      await updateDoc(doc(db, 'notifications', notification.id), {
        isRead: true,
        updatedAt: serverTimestamp(),
      });
      await loadAdminData();
    } catch (error) {
      handleFirestoreError(
        error,
        OperationType.UPDATE,
        `notifications/${notification.id}`,
      );
    }
  };

  const handleSyncSeedData = async () => {
    if (!firebaseUser || !isAdmin) return;
    try {
      const batch = writeBatch(db);
      for (const item of INITIAL_ITEMS) {
        batch.set(doc(db, 'items', item.id), {
          itemId: item.itemId,
          type: item.type,
          itemName: item.itemName,
          category: item.category,
          brand: item.brand,
          colour: item.colour,
          description: item.description,
          imageUrl: item.imageUrl,
          location: item.location,
          eventDate: item.eventDate,
          collectionOption: item.collectionOption,
          collectionPointLabel: item.collectionPointLabel,
          status: item.status,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const pr of INITIAL_PRIVATE_REPORTS) {
        batch.set(doc(db, 'privateReports', pr.itemDocId), {
          itemDocId: pr.itemDocId,
          itemId: pr.itemId,
          reporterName: pr.reporterName,
          reporterMobile: pr.reporterMobile,
          reporterEmail: pr.reporterEmail,
          collectionLocationDetails: pr.collectionLocationDetails,
          privateDescription: pr.privateDescription,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      await loadPublicItems();
      await loadAdminData();
      showToast('Starter campus catalog synced to Cloud Firestore.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'items');
    }
  };

  const renderAdminRoute = (section: AdminSection) => (
    <AdminProtectedRoute authReady={authReady} isAdmin={isAdmin}>
      <AdminDashboardView
        section={section}
        adminEmail={adminEmail || firebaseUser?.email || ''}
        items={allItems}
        privateReports={allPrivateReports}
        claims={allClaims}
        notifications={firestoreNotifications}
        loading={itemsLoading}
        onUpdateItem={handleAdminUpdateItem}
        onDeleteItem={handleAdminDeleteItem}
        onUpdateClaimStatus={handleAdminUpdateClaimStatus}
        onConfirmHandover={handleAdminConfirmHandover}
        onMarkNotificationRead={handleMarkNotificationRead}
        onSyncSeedData={handleSyncSeedData}
        onSignOut={handleAdminSignOut}
      />
    </AdminProtectedRoute>
  );

  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        {/* Public Routes (Zero Login Required) */}
        <Route
          path="/"
          element={
            <PublicShell isAdmin={isAdmin}>
              <HomeView items={allItems} loading={itemsLoading} />
            </PublicShell>
          }
        />
        <Route
          path="/lost-items"
          element={
            <PublicShell isAdmin={isAdmin}>
              <BrowseItemsView mode="lost" items={allItems} loading={itemsLoading} />
            </PublicShell>
          }
        />
        <Route
          path="/found-items"
          element={
            <PublicShell isAdmin={isAdmin}>
              <BrowseItemsView mode="found" items={allItems} loading={itemsLoading} />
            </PublicShell>
          }
        />
        <Route
          path="/items/:id"
          element={
            <PublicShell isAdmin={isAdmin}>
              <ItemDetailsView items={allItems} />
            </PublicShell>
          }
        />
        <Route
          path="/report-lost"
          element={
            <PublicShell isAdmin={isAdmin}>
              <ReportFormPage
                mode="lost"
                allItems={allItems}
                onSubmitReport={handleSubmitReport}
              />
            </PublicShell>
          }
        />
        <Route
          path="/report-found"
          element={
            <PublicShell isAdmin={isAdmin}>
              <ReportFormPage
                mode="found"
                allItems={allItems}
                onSubmitReport={handleSubmitReport}
              />
            </PublicShell>
          }
        />
        <Route
          path="/submit-claim"
          element={
            <PublicShell isAdmin={isAdmin}>
              <SubmitClaimPage items={allItems} onSubmitClaim={handleSubmitClaim} />
            </PublicShell>
          }
        />
        <Route
          path="/submit-claim/:itemId"
          element={
            <PublicShell isAdmin={isAdmin}>
              <SubmitClaimPage items={allItems} onSubmitClaim={handleSubmitClaim} />
            </PublicShell>
          }
        />
        <Route
          path="/how-it-works"
          element={
            <PublicShell isAdmin={isAdmin}>
              <HowItWorksPage />
            </PublicShell>
          }
        />
        <Route
          path="/about"
          element={
            <PublicShell isAdmin={isAdmin}>
              <AboutPage />
            </PublicShell>
          }
        />
        <Route
          path="/contact"
          element={
            <PublicShell isAdmin={isAdmin}>
              <ContactPage />
            </PublicShell>
          }
        />

        {/* Private Admin Routes (Strictly Restricted to Two Authorized Gmail Accounts) */}
        <Route
          path="/admin"
          element={
            <Navigate to={isAdmin ? '/admin/dashboard' : '/admin/login'} replace />
          }
        />
        <Route
          path="/admin/login"
          element={
            <AdminLoginPage
              isAdmin={isAdmin}
              authChecking={adminAuthChecking}
              authError={adminAuthError}
              onGoogleAdminSignIn={handleGoogleAdminSignIn}
            />
          }
        />
        <Route path="/admin/dashboard" element={renderAdminRoute('overview')} />
        <Route path="/admin/lost-items" element={renderAdminRoute('lost-items')} />
        <Route path="/admin/found-items" element={renderAdminRoute('found-items')} />
        <Route path="/admin/claims" element={renderAdminRoute('claims')} />
        <Route
          path="/admin/returned-items"
          element={renderAdminRoute('returned-items')}
        />
        <Route path="/admin/settings" element={renderAdminRoute('settings')} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 bg-deep-navy text-on-deep-navy px-4 py-3 rounded-xl shadow-lg text-[13px] font-medium flex items-center gap-2.5 max-w-sm"
        >
          <CheckCircle2 className="w-4 h-4 text-success shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </BrowserRouter>
  );
}
