import {
  ClaimRecord,
  ItemCategory,
  ItemReport,
  PrivateReportRecord,
  SmartMatchResult,
} from '../types';

export const ITEM_IMAGE_URLS = {
  backpack: '/src/assets/images/item_laptop_backpack_1797432521860.jpg',
  airpods: '/src/assets/images/item_wireless_earbuds_1797432523376.jpg',
  wallet: '/src/assets/images/item_leather_wallet_1797432523181.jpg',
  keys: '/src/assets/images/item_hostel_keys_1797432523578.jpg',
};

export const CAMPUS_CATEGORIES: ItemCategory[] = [
  'Electronics',
  'Documents / ID Cards',
  'Bags',
  'Wallets',
  'Keys',
  'Clothing',
  'Books / Stationery',
  'Accessories',
  'Other',
];

export const CAMPUS_LOCATIONS: string[] = [
  'Central Library',
  'Block A Cafeteria',
  'Block B Seminar Hall',
  'Block C Parking Lot',
  'Main Gate Security',
  'Sports Complex',
  'Exam Hall 3',
  'Computer Lab 2',
];

export const INITIAL_ITEMS: ItemReport[] = [
  {
    id: 'item-cgc-lst-1001',
    itemId: 'CGC-LST-1001',
    type: 'lost',
    itemName: 'Navy Dell Laptop Backpack',
    category: 'Bags',
    brand: 'Dell',
    colour: 'Navy Blue',
    description:
      'Navy blue Dell laptop backpack with reflective front trim and dual mesh side pockets, last seen near the 2nd floor study tables in Central Library.',
    imageUrl: ITEM_IMAGE_URLS.backpack,
    location: 'Central Library, 2nd Floor',
    eventDate: '2026-12-14',
    collectionOption: 'lost_report',
    collectionPointLabel: '',
    status: 'Active',
    createdAtMs: Date.parse('2026-12-14T10:30:00Z'),
    isDemo: true,
  },
  {
    id: 'item-cgc-fnd-1001',
    itemId: 'CGC-FND-1001',
    type: 'found',
    itemName: 'Wireless Earbuds in Charging Case',
    category: 'Electronics',
    brand: 'Apple',
    colour: 'White',
    description:
      'White wireless earbuds inside a MagSafe charging case, found near the north seating area of Block A Cafeteria after the afternoon break.',
    imageUrl: ITEM_IMAGE_URLS.airpods,
    location: 'Block A Cafeteria',
    eventDate: '2026-12-15',
    collectionOption: 'security_office',
    collectionPointLabel: 'College Security Office (Main Gate)',
    status: 'Claim Pending',
    createdAtMs: Date.parse('2026-12-15T14:20:00Z'),
    isDemo: true,
  },
  {
    id: 'item-cgc-fnd-1002',
    itemId: 'CGC-FND-1002',
    type: 'found',
    itemName: 'Dark Brown Leather Bifold Wallet',
    category: 'Wallets',
    brand: 'Woodland',
    colour: 'Dark Brown',
    description:
      'Stitched dark brown leather bifold wallet recovered near the Main Gate pedestrian walkway and deposited safely at the security counter.',
    imageUrl: ITEM_IMAGE_URLS.wallet,
    location: 'Main Gate Security',
    eventDate: '2026-12-15',
    collectionOption: 'security_office',
    collectionPointLabel: 'College Security Office (Main Gate)',
    status: 'Active',
    createdAtMs: Date.parse('2026-12-15T11:10:00Z'),
    isDemo: true,
  },
  {
    id: 'item-cgc-lst-1002',
    itemId: 'CGC-LST-1002',
    type: 'lost',
    itemName: 'Hostel Room Keys & Royal Blue Lanyard',
    category: 'Keys',
    brand: '',
    colour: 'Silver & Blue',
    description:
      'Set of three silver hostel and locker keys on a royal blue woven campus lanyard, misplaced near the Sports Complex bleachers.',
    imageUrl: ITEM_IMAGE_URLS.keys,
    location: 'Sports Complex',
    eventDate: '2026-12-16',
    collectionOption: 'lost_report',
    collectionPointLabel: '',
    status: 'Active',
    createdAtMs: Date.parse('2026-12-16T08:00:00Z'),
    isDemo: true,
  },
  {
    id: 'item-cgc-lst-1003',
    itemId: 'CGC-LST-1003',
    type: 'lost',
    itemName: 'Brown Stitched Leather Wallet',
    category: 'Wallets',
    brand: 'Woodland',
    colour: 'Dark Brown',
    description:
      'Dark brown stitched leather wallet containing college library card and transit pass, lost near Block C Parking Lot.',
    imageUrl: ITEM_IMAGE_URLS.wallet,
    location: 'Block C Parking Lot',
    eventDate: '2026-12-14',
    collectionOption: 'lost_report',
    collectionPointLabel: '',
    status: 'Possible Match',
    createdAtMs: Date.parse('2026-12-14T16:15:00Z'),
    isDemo: true,
  },
  {
    id: 'item-cgc-fnd-1003',
    itemId: 'CGC-FND-1003',
    type: 'found',
    itemName: 'Navy Blue Laptop Backpack',
    category: 'Bags',
    brand: 'Dell',
    colour: 'Navy Blue',
    description:
      'Navy Dell backpack handed in at the Central Library reception desk after evening study table inspection.',
    imageUrl: ITEM_IMAGE_URLS.backpack,
    location: 'Central Library',
    eventDate: '2026-12-14',
    collectionOption: 'other_approved',
    collectionPointLabel: 'Central Library Front Desk',
    status: 'Possible Match',
    createdAtMs: Date.parse('2026-12-14T18:05:00Z'),
    isDemo: true,
  },
  {
    id: 'item-cgc-fnd-1004',
    itemId: 'CGC-FND-1004',
    type: 'found',
    itemName: 'Casio fx-991EX Scientific Calculator',
    category: 'Electronics',
    brand: 'Casio',
    colour: 'Black',
    description:
      'Black scientific calculator found at desk row 4 of Exam Hall 3 following the morning mathematics assessment.',
    imageUrl: '',
    location: 'Exam Hall 3',
    eventDate: '2026-12-10',
    collectionOption: 'other_approved',
    collectionPointLabel: 'Academic Block B Desk',
    status: 'Returned',
    createdAtMs: Date.parse('2026-12-10T13:30:00Z'),
    isDemo: true,
  },
];

export const INITIAL_PRIVATE_REPORTS: PrivateReportRecord[] = [
  {
    id: 'item-cgc-lst-1001',
    itemDocId: 'item-cgc-lst-1001',
    itemId: 'CGC-LST-1001',
    reporterName: 'Aarav Kapoor',
    reporterMobile: '+91 98765 41022',
    reporterEmail: 'aarav.kapoor@cgc.edu.in',
    collectionLocationDetails: '',
    privateDescription: 'Includes a blue spiral notebook inside inner sleeve.',
    createdAtLabel: 'Dec 14, 2026',
    isDemo: true,
  },
  {
    id: 'item-cgc-fnd-1001',
    itemDocId: 'item-cgc-fnd-1001',
    itemId: 'CGC-FND-1001',
    reporterName: 'Meera Nair',
    reporterMobile: '+91 98220 55412',
    reporterEmail: 'meera.nair@cgc.edu.in',
    collectionLocationDetails: 'College Security Office (Main Gate) — Counter 2',
    privateDescription: 'Handed directly to Duty Officer Sharma.',
    createdAtLabel: 'Dec 15, 2026',
    isDemo: true,
  },
];

export const INITIAL_CLAIMS: ClaimRecord[] = [
  {
    id: 'claim-2041',
    claimId: 'CLM-2041',
    itemDocId: 'item-cgc-fnd-1001',
    itemId: 'CGC-FND-1001',
    itemTitle: 'Wireless Earbuds in Charging Case',
    claimantName: 'Riya Sharma',
    claimantMobile: '+91 98112 73019',
    claimantEmail: 'riya.sharma@cgc.edu.in',
    proofDescription:
      'Bluetooth pairing name shows "Riya AirPods Pro" and serial ends in L9K4.',
    identifyingFeatures: 'Small scuff near the USB-C charging port lip',
    additionalEvidence: 'Apple receipt email available on phone at desk',
    status: 'Under Verification',
    adminRemarks: '',
    reviewedBy: '',
    reviewedAtIso: '',
    completedAtIso: '',
    handoverConfirmed: false,
    createdAtLabel: 'Dec 15, 2026',
    isDemo: true,
  },
  {
    id: 'claim-2039',
    claimId: 'CLM-2039',
    itemDocId: 'item-cgc-fnd-1002',
    itemId: 'CGC-FND-1002',
    itemTitle: 'Dark Brown Leather Bifold Wallet',
    claimantName: 'Karan Mehta',
    claimantMobile: '+91 99104 62140',
    claimantEmail: 'karan.mehta@cgc.edu.in',
    proofDescription:
      'Contains CGC Library Card #LB-4421, a blue metro smartcard, and a folded BookZone receipt.',
    identifyingFeatures: 'Stitched corner fold on inner bill pocket',
    additionalEvidence: '',
    status: 'Approved',
    adminRemarks:
      'Library card number verified. Ready for physical handover at Main Gate Desk.',
    reviewedBy: 'admin-preview',
    reviewedAtIso: '2026-12-15T15:10:00Z',
    completedAtIso: '',
    handoverConfirmed: false,
    createdAtLabel: 'Dec 15, 2026',
    isDemo: true,
  },
  {
    id: 'claim-2034',
    claimId: 'CLM-2034',
    itemDocId: 'item-cgc-fnd-1004',
    itemId: 'CGC-FND-1004',
    itemTitle: 'Casio fx-991EX Scientific Calculator',
    claimantName: 'Aarav Kapoor',
    claimantMobile: '+91 98765 41022',
    claimantEmail: 'aarav.kapoor@cgc.edu.in',
    proofDescription:
      'Initials "A.K." engraved lightly inside the sliding protective cover.',
    identifyingFeatures: 'Small label residue on battery door',
    additionalEvidence: '',
    status: 'Completed',
    adminRemarks: 'Physical handover confirmed with Student ID at Block B Desk.',
    reviewedBy: 'admin-preview',
    reviewedAtIso: '2026-12-11T10:00:00Z',
    completedAtIso: '2026-12-12T11:20:00Z',
    handoverConfirmed: true,
    createdAtLabel: 'Dec 11, 2026',
    isDemo: true,
  },
];

export function formatDisplayDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

function tokenize(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length > 1),
  );
}

function jaccardSimilarity(a: string, b: string): number {
  const setA = tokenize(a);
  const setB = tokenize(b);
  if (setA.size === 0 || setB.size === 0) return 0;
  let intersection = 0;
  setA.forEach((token) => {
    if (setB.has(token)) intersection += 1;
  });
  const union = new Set([...setA, ...setB]).size;
  return union === 0 ? 0 : intersection / union;
}

/**
 * Smart Match Engine:
 * Category (30%) + Item Name (25%) + Colour (15%) + Location (20%) + Date Proximity (10%)
 */
export function computeSmartMatches(
  target: ItemReport,
  allItems: ItemReport[],
): SmartMatchResult[] {
  const oppositeType = target.type === 'found' ? 'lost' : 'found';
  const candidates = allItems.filter(
    (item) => item.id !== target.id && item.type === oppositeType && item.status !== 'Returned',
  );

  return candidates
    .map((candidate) => {
      const categoryScore = candidate.category === target.category ? 30 : 0;

      const nameSim = Math.max(
        jaccardSimilarity(target.itemName, candidate.itemName),
        jaccardSimilarity(
          `${target.itemName} ${target.brand} ${target.description}`,
          `${candidate.itemName} ${candidate.brand} ${candidate.description}`,
        ),
      );
      const nameScore = Math.round(Math.min(1, nameSim * 1.45) * 25);

      const colourSim = jaccardSimilarity(target.colour, candidate.colour);
      const colourScore = Math.round(
        (target.colour.toLowerCase() === candidate.colour.toLowerCase() ? 1 : colourSim) * 15,
      );

      const locSim = jaccardSimilarity(target.location, candidate.location);
      const locationScore = Math.round(
        (target.location.toLowerCase().includes(candidate.location.toLowerCase()) ||
        candidate.location.toLowerCase().includes(target.location.toLowerCase())
          ? 1
          : Math.min(1, locSim * 1.5)) * 20,
      );

      const d1 = new Date(`${target.eventDate}T00:00:00`).getTime();
      const d2 = new Date(`${candidate.eventDate}T00:00:00`).getTime();
      const daysDiff = Number.isNaN(d1) || Number.isNaN(d2) ? 14 : Math.abs(d1 - d2) / 86400000;
      const dateScore = Math.round(Math.max(0, 1 - daysDiff / 14) * 10);

      const total = Math.min(
        99,
        categoryScore + nameScore + colourScore + locationScore + dateScore,
      );

      const label: SmartMatchResult['label'] =
        total >= 75 ? 'High Match' : total >= 48 ? 'Possible Match' : 'Low Match';

      return {
        item: candidate,
        score: total,
        label,
        breakdown: {
          category: categoryScore,
          name: nameScore,
          colour: colourScore,
          location: locationScore,
          date: dateScore,
        },
      };
    })
    .filter((res) => res.score >= 30)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}
