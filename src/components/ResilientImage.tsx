import React, { useState } from 'react';
import {
  Briefcase,
  CreditCard,
  KeyRound,
  Laptop,
  Package,
  Shirt,
  BookOpen,
  Wallet,
  Watch,
} from 'lucide-react';
import { ItemCategory } from '../types';

interface ResilientImageProps {
  src?: string;
  alt: string;
  className?: string;
  category?: ItemCategory;
  fallbackLabel?: string;
}

function getCategoryIcon(category?: ItemCategory) {
  switch (category) {
    case 'Electronics':
      return Laptop;
    case 'Bags':
      return Briefcase;
    case 'Documents / ID Cards':
      return CreditCard;
    case 'Keys':
      return KeyRound;
    case 'Wallets':
      return Wallet;
    case 'Clothing':
      return Shirt;
    case 'Books / Stationery':
      return BookOpen;
    case 'Accessories':
      return Watch;
    default:
      return Package;
  }
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = '',
  category,
  fallbackLabel,
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    const Icon = getCategoryIcon(category);
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-primary-soft via-canvas-bg to-border-subtle/50 text-deep-navy p-4 text-center ${className}`}
      >
        <div className="w-11 h-11 rounded-xl bg-surface-white shadow-xs flex items-center justify-center mb-2 text-primary-blue">
          <Icon className="w-5 h-5" aria-hidden="true" />
        </div>
        <span className="text-[12px] font-medium text-secondary-text line-clamp-1 max-w-[180px]">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
