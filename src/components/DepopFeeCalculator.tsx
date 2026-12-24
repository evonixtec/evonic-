import React from 'react';
import { MarketplaceFeeCalculator } from './tools/MarketplaceFeeCalculator';

export const DepopFeeCalculator: React.FC = () => (
  <MarketplaceFeeCalculator marketplace="depop" />
);

export default DepopFeeCalculator;
