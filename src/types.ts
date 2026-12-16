export type ItemType = 'lost' | 'found';

export type ItemCategory =
  | 'Electronics'
  | 'Documents / ID Cards'
  | 'Bags'
  | 'Wallets'
  | 'Keys'
  | 'Clothing'
  | 'Books / Stationery'
  | 'Accessories'
  | 'Other';

export type ItemStatus = 'Active' | 'Possible Match' | 'Claim Pending' | 'Returned';

export type CollectionOption =
  | 'lost_report'
  | 'with_finder'
  | 'security_office'
  | 'other_approved';

export type ClaimStatus =
  | 'Pending'
  | 'Under Verification'
  | 'Approved'
  | 'Rejected'
  | 'Completed';

export interface ItemReport {
  id: string;
  itemId: string;
  type: ItemType;
  itemName: string;
  category: ItemCategory;
  brand: string;
  colour: string;
  description: string;
  imageUrl: string;
  location: string;
  eventDate: string;
  collectionOption: CollectionOption;
  collectionPointLabel: string;
  status: ItemStatus;
  createdAtMs?: number;
  isDemo?: boolean;
}

export interface PrivateReportRecord {
  id: string;
  itemDocId: string;
  itemId: string;
  reporterName: string;
  reporterMobile: string;
  reporterEmail: string;
  collectionLocationDetails: string;
  privateDescription: string;
  createdAtLabel: string;
  isDemo?: boolean;
}

export interface ClaimRecord {
  id: string;
  claimId: string;
  itemDocId: string;
  itemId: string;
  itemTitle: string;
  claimantName: string;
  claimantMobile: string;
  claimantEmail: string;
  proofDescription: string;
  identifyingFeatures: string;
  additionalEvidence: string;
  status: ClaimStatus;
  adminRemarks: string;
  reviewedBy: string;
  reviewedAtIso: string;
  completedAtIso: string;
  handoverConfirmed: boolean;
  createdAtLabel: string;
  isDemo?: boolean;
}

export interface NotificationItem {
  id: string;
  notificationId: string;
  title: string;
  message: string;
  recipientContact: string;
  relatedItemId: string;
  isRead: boolean;
  createdAtLabel: string;
}

export type AdminSection =
  | 'overview'
  | 'lost-items'
  | 'found-items'
  | 'claims'
  | 'returned-items'
  | 'settings';

export interface SmartMatchResult {
  item: ItemReport;
  score: number;
  label: 'High Match' | 'Possible Match' | 'Low Match';
  breakdown: {
    category: number;
    name: number;
    colour: number;
    location: number;
    date: number;
  };
}
