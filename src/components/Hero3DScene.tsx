import React from 'react';
import { ItemCategory } from '../types';
import { Hero3DFallback } from './Hero3DFallback';

interface Hero3DSceneProps {
  onSelectCategory?: (category: ItemCategory) => void;
}

export const Hero3DScene: React.FC<Hero3DSceneProps> = ({ onSelectCategory }) => {
  return <Hero3DFallback onSelectCategory={onSelectCategory} />;
};

