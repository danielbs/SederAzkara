import type { TraditionConfig, TraditionId } from '../../types';
import ashkenaz from './ashkenaz.json';
import sephardi from './sephardi.json';

export const TRADITIONS: Record<TraditionId, TraditionConfig> = {
  ashkenaz: ashkenaz as TraditionConfig,
  sephardi: sephardi as TraditionConfig,
};
