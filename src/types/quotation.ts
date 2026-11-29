export type CategoryId =
  | 'demolition'
  | 'plumbing_ext'
  | 'windows'
  | 'carpentry_door'
  | 'tile'
  | 'bathroom'
  | 'film_paint'
  | 'wallpaper'
  | 'flooring'
  | 'furniture'
  | 'electrical'
  | 'etc_overhead';

export type VendorId = 'wooa' | 'woosung' | 'zinoa' | 'myhouse';

export interface CategoryMeta {
  id: CategoryId;
  order: number;
  name: string;
  shortName: string;
  description: string;
}

export interface LineItem {
  id: string;
  category: CategoryId;
  originalCategory: string;
  name: string;
  spec: string;
  unit?: string;
  qty?: number | null;
  unitPrice?: number | null;
  amount: number | null;
  note?: string;
  /** True if item is an optional/unpriced confirmation note or 0-qty option line */
  isOptionalNote?: boolean;
  /** True if this item is percentage-based overhead/margin */
  isOverhead?: boolean;
}

export interface ToggleOption {
  id: string;
  kind: 'toggle';
  category: CategoryId;
  name: string;
  description: string;
  /** Full item amount (positive for cost, negative for discount/cashback) */
  amount: number;
  /** True if already included in the vendor's base quote */
  includedByDefault: boolean;
  /** True if changing this option affects percentage-based indirect overhead */
  affectsOverhead: boolean;
  /** Optional tag like '제시 옵션', '포함 항목 조정', '페이백 이벤트', '확인 필요' */
  tag: '제시 옵션' | '포함 항목 조정' | '페이백 이벤트' | '확인 필요';
  /** Links to an equal-scope item if turning this on satisfies that scope */
  satisfiesScopeId?: string;
  /** Base LineItem IDs controlled by this option (prevents double subtraction) */
  linkedItemIds?: string[];
}

export interface ChoiceSubOption {
  id: string;
  label: string;
  detail?: string;
  /** Total cost of this choice in the quote */
  amount: number;
}

export interface ChoiceOption {
  id: string;
  kind: 'choice';
  category: CategoryId;
  name: string;
  description: string;
  choices: ChoiceSubOption[];
  defaultChoiceId: string;
  affectsOverhead: boolean;
  tag: '제시 옵션' | '자재 등급 선택';
  satisfiesScopeId?: string;
  /** Choice IDs that do NOT satisfy the scope (e.g. 'none') */
  unsatisfiedChoiceIds?: string[];
  /** Base LineItem IDs controlled by this option */
  linkedItemIds?: string[];
}

export interface QuantityOption {
  id: string;
  kind: 'quantity';
  category: CategoryId;
  name: string;
  description: string;
  unit: string;
  unitPrice: number;
  defaultQty: number;
  minQty: number;
  maxQty: number;
  step?: number;
  /** Quick preset buttons (e.g., 0, 5, 31) */
  presets?: { label: string; value: number }[];
  affectsOverhead: boolean;
  tag: '제시 옵션' | '수량 옵션';
  satisfiesScopeId?: string;
  /** Minimum qty required to consider scope satisfied */
  satisfiesMinQty?: number;
}

export type VendorOption = ToggleOption | ChoiceOption | QuantityOption;

export interface VendorOverheadRule {
  /** Combined rate applied to direct cost delta (e.g. 0.19 for Zinoa, 0.04 for Wooa) */
  rate: number;
  label: string;
  breakdown: { name: string; rate: number }[];
  baseDirectCost: number;
}

export interface KeySpecSummary {
  livingRoomExt: string;
  kidRoomExt: string;
  windows: string;
  flooring: string;
  wallpaper: string;
  bathrooms: string;
  kitchen: string;
  storage: string;
  doors: string;
  lighting: string;
}

export interface PaymentTerm {
  stage: string;
  ratio: string;
  note?: string;
}

export interface VendorQuotation {
  id: VendorId;
  name: string;
  shortName: string;
  accentColor: string;
  badgeBg: string;
  badgeText: string;
  borderAccent: string;
  quoteDate: string;
  sourceFile: string;
  manager: string;
  phone: string;
  address?: string;
  schedule?: string;
  /** Official supply total (VAT excluded) stated on the quotation */
  officialTotalExVat: number;
  /** Sum of line items before rounding/truncation */
  lineItemSum: number;
  /** Rounding adjustment (e.g., -25000 for Wooa, -1000 for MYHOUSE, -2784 for Zinoa) */
  roundingAdjustment: number;
  vatPolicyNote: string;
  /** Bundled category notes (e.g., bathroom includes bathroom tiles) */
  categoryNotes: Partial<Record<CategoryId, string>>;
  overheadRule?: VendorOverheadRule;
  keySpecs: KeySpecSummary;
  items: LineItem[];
  options: VendorOption[];
  warnings: string[];
  checkItems: string[];
  paymentTerms?: PaymentTerm[];
}

export type ScopeStatus = 'included' | 'excluded' | 'optional' | 'partial';

export interface EqualScopeItem {
  id: string;
  name: string;
  category: CategoryId;
  description: string;
  defaultEstimate: number;
  /** Whether this scope item is active in the target "desired equal scope" by default */
  defaultTargetOn: boolean;
  vendorStatus: Record<
    VendorId,
    {
      status: ScopeStatus;
      note: string;
      /** If already included and user disables target scope, optional deduction amount */
      includedAmount?: number;
      /** If vendor has an option that directly covers this scope */
      linkedOptionId?: string;
      /** Base LineItem IDs belonging to this scope (used to prevent double-deduction if excluded in OptionSimulator) */
      linkedItemIds?: string[];
    }
  >;
}

/** User interactive state persisted to localStorage and JSON export */
export interface AppUserState {
  version: number;
  /** Selected option values per vendor: vendorId -> optionId -> boolean | string | number */
  optionValues: Record<VendorId, Record<string, boolean | string | number>>;
  /** Base line items toggled OFF per vendor: vendorId -> itemId -> true if excluded */
  excludedLineItems: Record<VendorId, Record<string, boolean>>;
  /** Whether overhead percentages (19% / 4%) auto-scale with option deltas */
  linkOverhead: boolean;
  /** Whether equal-scope adjustments are added to vendor totals */
  applyEqualScope: boolean;
  /** Which equal-scope items are enabled in the target baseline */
  equalScopeEnabled: Record<string, boolean>;
  /** Custom estimated price for each equal-scope item (used when a vendor lacks it) */
  equalScopeEstimates: Record<string, number>;
  /** Per-vendor override for equal-scope adjustment (optional custom amount per vendor+scope) */
  equalScopeVendorOverrides: Record<string, Record<string, number | null>>;
  /** Primary display mode: false = VAT 별도 기본 (user choice), true = VAT 포함 기본 */
  showVatIncludedPrimary: boolean;
  /** Free-form memos per vendor */
  vendorMemos: Record<VendorId, string>;
  /** Checked state for each vendor's inspection/confirmation checklist */
  checkedItems: Record<VendorId, Record<string, boolean>>;
  /** Custom extra items (negotiation discount or added cost) per vendor */
  customAdjustments: Record<
    VendorId,
    { id: string; name: string; amount: number; enabled: boolean }[]
  >;
}
