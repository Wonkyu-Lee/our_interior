import { wooaQuotation } from './wooa';
import { woosungQuotation } from './woosung';
import { zinoaQuotation } from './zinoa';
import { myhouseQuotation } from './myhouse';
import type { VendorId, VendorQuotation } from '../../types/quotation';

export const VENDORS: VendorQuotation[] = [
  wooaQuotation,
  woosungQuotation,
  zinoaQuotation,
  myhouseQuotation,
];

export const VENDOR_MAP: Record<VendorId, VendorQuotation> = {
  wooa: wooaQuotation,
  woosung: woosungQuotation,
  zinoa: zinoaQuotation,
  myhouse: myhouseQuotation,
};
