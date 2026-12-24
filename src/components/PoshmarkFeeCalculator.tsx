import React from 'react';
import { MarketplaceFeeCalculator } from './tools/MarketplaceFeeCalculator';

export const PoshmarkFeeCalculator: React.FC = () => (
  <MarketplaceFeeCalculator marketplace="poshmark" />
);

export default PoshmarkFeeCalculator;
