import { CATEGORIES } from '../data/categories';
import { EQUAL_SCOPE_ITEMS } from '../data/equalScope';
import { VENDORS } from '../data/vendors';
import type {
  AppUserState,
  CategoryId,
  EqualScopeItem,
  VendorId,
  VendorOption,
  VendorQuotation,
} from '../types/quotation';

export interface OptionDeltaDetail {
  option: VendorOption;
  currentValue: boolean | string | number;
  delta: number;
  isChangedFromDefault: boolean;
  displaySelection: string;
}

export interface EqualScopeLineResult {
  scopeItem: EqualScopeItem;
  targetOn: boolean;
  isSatisfied: boolean;
  satisfiedBy: 'base' | 'option' | 'none' | 'partial';
  adjustment: number;
  isOverridden: boolean;
  reasonLabel: string;
}

export interface VendorCalculationResult {
  vendorId: VendorId;
  /** Official supply total from the vendor's original quotation (VAT excluded) */
  baseOfficialExVat: number;
  /** Sum of original line items by normalized category */
  baseCategoryTotals: Record<CategoryId, number>;
  /** Sum of line items + option deltas (+ overhead delta on etc_overhead) by normalized category */
  adjustedCategoryTotals: Record<CategoryId, number>;
  /** Sum of category totals + equal-scope adjustments (when enabled) */
  finalCategoryTotals: Record<CategoryId, number>;
  /** Detailed deltas for each vendor option */
  optionDetails: OptionDeltaDetail[];
  /** Sum of all option deltas (before overhead scaling) */
  optionDeltaTotal: number;
  /** Sum of option deltas that affect percentage-based overhead */
  overheadEligibleDelta: number;
  /** Auto-scaled indirect cost delta (Zinoa 19%, Wooa 4%) */
  overheadDelta: number;
  /** Sum of enabled custom user adjustments */
  customAdjustmentTotal: number;
  /** Subtotal after vendor options + overhead + custom adjustments (before equal-scope) */
  quoteWithOptionsExVat: number;
  /** Per-item equal-scope breakdown */
  equalScopeDetails: EqualScopeLineResult[];
  /** Sum of equal-scope adjustments (0 if applyEqualScope is false) */
  equalScopeTotal: number;
  /** Final comparison total (VAT excluded) */
  finalExVat: number;
  /** VAT 10% */
  finalVat: number;
  /** Final comparison total (VAT included) */
  finalIncVat: number;
  /** Number of options modified from vendor default */
  modifiedOptionCount: number;
}

export function getDefaultOptionValue(opt: VendorOption): boolean | string | number {
  if (opt.kind === 'toggle') return opt.includedByDefault;
  if (opt.kind === 'choice') return opt.defaultChoiceId;
  return opt.defaultQty;
}

export function createDefaultUserState(): AppUserState {
  const optionValues = {} as AppUserState['optionValues'];
  const vendorMemos = {} as AppUserState['vendorMemos'];
  const checkedItems = {} as AppUserState['checkedItems'];
  const customAdjustments = {} as AppUserState['customAdjustments'];

  for (const vendor of VENDORS) {
    optionValues[vendor.id] = {};
    for (const opt of vendor.options) {
      optionValues[vendor.id][opt.id] = getDefaultOptionValue(opt);
    }
    vendorMemos[vendor.id] = '';
    checkedItems[vendor.id] = {};
    customAdjustments[vendor.id] = [];
  }

  const equalScopeEnabled: Record<string, boolean> = {};
  const equalScopeEstimates: Record<string, number> = {};
  const equalScopeVendorOverrides: Record<string, Record<string, number | null>> = {};

  for (const item of EQUAL_SCOPE_ITEMS) {
    equalScopeEnabled[item.id] = item.defaultTargetOn;
    equalScopeEstimates[item.id] = item.defaultEstimate;
    equalScopeVendorOverrides[item.id] = {};
  }

  return {
    version: 1,
    optionValues,
    linkOverhead: true,
    applyEqualScope: false,
    equalScopeEnabled,
    equalScopeEstimates,
    equalScopeVendorOverrides,
    showVatIncludedPrimary: false, // VAT 별도 기본 표시 (사용자 선택)
    vendorMemos,
    checkedItems,
    customAdjustments,
  };
}

export function computeOptionDelta(
  opt: VendorOption,
  rawValue: boolean | string | number | undefined
): OptionDeltaDetail {
  const currentValue = rawValue !== undefined ? rawValue : getDefaultOptionValue(opt);

  if (opt.kind === 'toggle') {
    const isOn = Boolean(currentValue);
    let delta = 0;
    if (opt.includedByDefault && !isOn) {
      delta = -opt.amount;
    } else if (!opt.includedByDefault && isOn) {
      delta = opt.amount;
    }
    return {
      option: opt,
      currentValue: isOn,
      delta,
      isChangedFromDefault: isOn !== opt.includedByDefault,
      displaySelection: isOn ? '선택됨' : '미선택',
    };
  }

  if (opt.kind === 'choice') {
    const selectedId = String(currentValue);
    const defaultChoice =
      opt.choices.find((c) => c.id === opt.defaultChoiceId) ?? opt.choices[0];
    const selectedChoice =
      opt.choices.find((c) => c.id === selectedId) ?? defaultChoice;
    const delta = selectedChoice.amount - defaultChoice.amount;
    return {
      option: opt,
      currentValue: selectedChoice.id,
      delta,
      isChangedFromDefault: selectedChoice.id !== opt.defaultChoiceId,
      displaySelection: selectedChoice.label,
    };
  }

  // quantity
  const qty = Math.max(opt.minQty, Math.min(opt.maxQty, Number(currentValue) || 0));
  const delta = (qty - opt.defaultQty) * opt.unitPrice;
  return {
    option: opt,
    currentValue: qty,
    delta,
    isChangedFromDefault: qty !== opt.defaultQty,
    displaySelection: `${qty}${opt.unit}`,
  };
}

function isOptionSatisfyingScope(
  opt: VendorOption,
  value: boolean | string | number | undefined
): boolean {
  const v = value !== undefined ? value : getDefaultOptionValue(opt);
  if (opt.kind === 'toggle') return Boolean(v);
  if (opt.kind === 'choice') {
    const bad = opt.unsatisfiedChoiceIds ?? ['none'];
    return !bad.includes(String(v));
  }
  const minRequired = opt.satisfiesMinQty ?? 1;
  return Number(v) >= minRequired;
}

export function calculateVendor(
  vendor: VendorQuotation,
  state: AppUserState
): VendorCalculationResult {
  const baseCategoryTotals = {} as Record<CategoryId, number>;
  const adjustedCategoryTotals = {} as Record<CategoryId, number>;
  const finalCategoryTotals = {} as Record<CategoryId, number>;

  for (const cat of CATEGORIES) {
    baseCategoryTotals[cat.id] = 0;
    adjustedCategoryTotals[cat.id] = 0;
    finalCategoryTotals[cat.id] = 0;
  }

  for (const item of vendor.items) {
    if (item.amount !== null) {
      baseCategoryTotals[item.category] += item.amount;
    }
  }

  for (const cat of CATEGORIES) {
    adjustedCategoryTotals[cat.id] = baseCategoryTotals[cat.id];
  }

  const vendorOptionState = state.optionValues[vendor.id] ?? {};
  const optionDetails: OptionDeltaDetail[] = [];
  let optionDeltaTotal = 0;
  let overheadEligibleDelta = 0;
  let modifiedOptionCount = 0;

  for (const opt of vendor.options) {
    const detail = computeOptionDelta(opt, vendorOptionState[opt.id]);
    optionDetails.push(detail);
    optionDeltaTotal += detail.delta;
    if (opt.affectsOverhead) {
      overheadEligibleDelta += detail.delta;
    }
    if (detail.isChangedFromDefault) {
      modifiedOptionCount += 1;
    }
    adjustedCategoryTotals[opt.category] += detail.delta;
  }

  let overheadDelta = 0;
  if (state.linkOverhead && vendor.overheadRule && overheadEligibleDelta !== 0) {
    overheadDelta = Math.round(overheadEligibleDelta * vendor.overheadRule.rate);
    adjustedCategoryTotals.etc_overhead += overheadDelta;
  }

  const customs = state.customAdjustments[vendor.id] ?? [];
  const customAdjustmentTotal = customs
    .filter((c) => c.enabled)
    .reduce((acc, c) => acc + c.amount, 0);
  adjustedCategoryTotals.etc_overhead += customAdjustmentTotal;

  const quoteWithOptionsExVat =
    vendor.officialTotalExVat + optionDeltaTotal + overheadDelta + customAdjustmentTotal;

  for (const cat of CATEGORIES) {
    finalCategoryTotals[cat.id] = adjustedCategoryTotals[cat.id];
  }

  // Equal-scope calculation
  const equalScopeDetails: EqualScopeLineResult[] = [];
  let rawEqualScopeTotal = 0;

  for (const scopeItem of EQUAL_SCOPE_ITEMS) {
    const targetOn = Boolean(state.equalScopeEnabled[scopeItem.id]);
    const estimate = state.equalScopeEstimates[scopeItem.id] ?? scopeItem.defaultEstimate;
    const vStatus = scopeItem.vendorStatus[vendor.id];
    const override = state.equalScopeVendorOverrides[scopeItem.id]?.[vendor.id];

    // Determine whether this vendor currently satisfies this scope item (taking options into account)
    let isSatisfied = false;
    let satisfiedBy: EqualScopeLineResult['satisfiedBy'] = 'none';

    if (vStatus.linkedOptionId) {
      const linkedOpt = vendor.options.find((o) => o.id === vStatus.linkedOptionId);
      if (linkedOpt) {
        const val = vendorOptionState[linkedOpt.id];
        const active = isOptionSatisfyingScope(linkedOpt, val);
        if (active) {
          isSatisfied = true;
          satisfiedBy =
            linkedOpt.kind === 'toggle' && linkedOpt.includedByDefault ? 'base' : 'option';
        } else {
          isSatisfied = false;
          satisfiedBy = 'none';
        }
      }
    } else if (vStatus.status === 'included') {
      isSatisfied = true;
      satisfiedBy = 'base';
    } else if (vStatus.status === 'partial') {
      isSatisfied = false;
      satisfiedBy = 'partial';
    } else {
      isSatisfied = false;
      satisfiedBy = 'none';
    }

    let autoAdjustment = 0;
    let reasonLabel = '';

    if (targetOn) {
      if (isSatisfied) {
        autoAdjustment = 0;
        reasonLabel = satisfiedBy === 'option' ? '옵션으로 반영됨' : '기본 포함';
      } else if (satisfiedBy === 'partial') {
        autoAdjustment = Math.round(estimate * 0.6);
        reasonLabel = '일부 포함 → 잔여 예상가 보정';
      } else {
        autoAdjustment = estimate;
        reasonLabel = '미포함 → 예상가 합산';
      }
    } else {
      // Target scope is OFF. If vendor currently includes it natively (and user hasn't turned it off in options), deduct includedAmount if known
      if (isSatisfied && satisfiedBy === 'base' && vStatus.includedAmount) {
        autoAdjustment = -vStatus.includedAmount;
        reasonLabel = '목표 제외 → 포함분 차감';
      } else if (satisfiedBy === 'partial' && vStatus.includedAmount) {
        autoAdjustment = -vStatus.includedAmount;
        reasonLabel = '목표 제외 → 일부 포함분 차감';
      } else if (isSatisfied && satisfiedBy === 'option') {
        autoAdjustment = 0;
        reasonLabel = '옵션 탭에서 직접 선택됨';
      } else {
        autoAdjustment = 0;
        reasonLabel = '비교 제외';
      }
    }

    const isOverridden = override !== null && override !== undefined;
    const adjustment = isOverridden ? override : autoAdjustment;

    equalScopeDetails.push({
      scopeItem,
      targetOn,
      isSatisfied,
      satisfiedBy,
      adjustment,
      isOverridden,
      reasonLabel: isOverridden ? '사용자 직접 입력값' : reasonLabel,
    });

    rawEqualScopeTotal += adjustment;
    if (state.applyEqualScope) {
      finalCategoryTotals[scopeItem.category] += adjustment;
    }
  }

  const equalScopeTotal = state.applyEqualScope ? rawEqualScopeTotal : 0;
  const finalExVat = quoteWithOptionsExVat + equalScopeTotal;
  const finalVat = Math.round(finalExVat * 0.1);
  const finalIncVat = finalExVat + finalVat;

  return {
    vendorId: vendor.id,
    baseOfficialExVat: vendor.officialTotalExVat,
    baseCategoryTotals,
    adjustedCategoryTotals,
    finalCategoryTotals,
    optionDetails,
    optionDeltaTotal,
    overheadEligibleDelta,
    overheadDelta,
    customAdjustmentTotal,
    quoteWithOptionsExVat,
    equalScopeDetails,
    equalScopeTotal,
    finalExVat,
    finalVat,
    finalIncVat,
    modifiedOptionCount,
  };
}

export function calculateAllVendors(
  state: AppUserState
): Record<VendorId, VendorCalculationResult> {
  return {
    wooa: calculateVendor(VENDORS[0], state),
    woosung: calculateVendor(VENDORS[1], state),
    zinoa: calculateVendor(VENDORS[2], state),
    myhouse: calculateVendor(VENDORS[3], state),
  };
}
