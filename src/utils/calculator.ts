import { CATEGORIES } from '../data/categories';
import { EQUAL_SCOPE_ITEMS } from '../data/equalScope';
import { VENDORS } from '../data/vendors';
import type {
  AppUserState,
  CategoryId,
  EqualScopeItem,
  LineItem,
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
  /** True if the underlying base item(s) were turned OFF in the full line-item list */
  overriddenByLineExclusion: boolean;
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
  /** Sum of line items + option deltas + excluded base items (+ overhead delta) by category */
  adjustedCategoryTotals: Record<CategoryId, number>;
  /** Sum of category totals + equal-scope adjustments (when enabled) */
  finalCategoryTotals: Record<CategoryId, number>;
  /** Detailed deltas for each vendor option */
  optionDetails: OptionDeltaDetail[];
  /** Sum of all vendor option deltas (before overhead scaling) */
  optionDeltaTotal: number;
  /** Excluded base line items (excluding any already handled by a turned-off ToggleOption) */
  excludedItems: LineItem[];
  /** Sum of deductions from excluded base line items (always <= 0) */
  excludedItemsDeltaTotal: number;
  /** Sum of deltas (options + excluded direct items) that affect percentage-based overhead */
  overheadEligibleDelta: number;
  /** Auto-scaled indirect cost delta (Zinoa 19%, Wooa 4%) */
  overheadDelta: number;
  /** Sum of enabled custom user adjustments */
  customAdjustmentTotal: number;
  /** Subtotal after vendor options + excluded base items + overhead + custom adjustments (before equal-scope) */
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
  /** Number of base line items turned OFF */
  excludedItemCount: number;
}

export function getDefaultOptionValue(opt: VendorOption): boolean | string | number {
  if (opt.kind === 'toggle') return opt.includedByDefault;
  if (opt.kind === 'choice') return opt.defaultChoiceId;
  return opt.defaultQty;
}

export function createDefaultUserState(): AppUserState {
  const optionValues = {} as AppUserState['optionValues'];
  const excludedLineItems = {} as AppUserState['excludedLineItems'];
  const vendorMemos = {} as AppUserState['vendorMemos'];
  const checkedItems = {} as AppUserState['checkedItems'];
  const customAdjustments = {} as AppUserState['customAdjustments'];

  for (const vendor of VENDORS) {
    optionValues[vendor.id] = {};
    for (const opt of vendor.options) {
      optionValues[vendor.id][opt.id] = getDefaultOptionValue(opt);
    }
    excludedLineItems[vendor.id] = {};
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
    version: 2,
    optionValues,
    excludedLineItems,
    linkOverhead: true,
    applyEqualScope: false,
    equalScopeEnabled,
    equalScopeEstimates,
    equalScopeVendorOverrides,
    showVatIncludedPrimary: false, // VAT 별도 기본 표시
    vendorMemos,
    checkedItems,
    customAdjustments,
  };
}

export function computeOptionDelta(
  opt: VendorOption,
  rawValue: boolean | string | number | undefined,
  excludedMap: Record<string, boolean>
): OptionDeltaDetail {
  const currentValue = rawValue !== undefined ? rawValue : getDefaultOptionValue(opt);

  // If a ChoiceOption's underlying base item(s) were turned OFF in the base item list,
  // don't also apply an upgrade/downgrade delta on top of an excluded item.
  if (opt.kind === 'choice' && opt.linkedItemIds && opt.linkedItemIds.length > 0) {
    const allExcluded = opt.linkedItemIds.every((id) => Boolean(excludedMap[id]));
    if (allExcluded) {
      return {
        option: opt,
        currentValue,
        delta: 0,
        isChangedFromDefault: false,
        displaySelection: '기본 항목 제외됨',
        overriddenByLineExclusion: true,
      };
    }
  }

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
      overriddenByLineExclusion: false,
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
      overriddenByLineExclusion: false,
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
    overriddenByLineExclusion: false,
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

  const itemById = new Map<string, LineItem>();
  for (const item of vendor.items) {
    itemById.set(item.id, item);
    if (item.amount !== null) {
      baseCategoryTotals[item.category] += item.amount;
    }
  }

  for (const cat of CATEGORIES) {
    adjustedCategoryTotals[cat.id] = baseCategoryTotals[cat.id];
  }

  const vendorOptionState = state.optionValues[vendor.id] ?? {};
  const excludedMap = state.excludedLineItems[vendor.id] ?? {};

  // Track which base LineItem IDs are ALREADY turned OFF by a vendor ToggleOption (includedByDefault: true)
  const itemIdsExcludedByToggleOption = new Set<string>();
  const optionDetails: OptionDeltaDetail[] = [];
  let optionDeltaTotal = 0;
  let overheadEligibleDelta = 0;
  let modifiedOptionCount = 0;

  for (const opt of vendor.options) {
    const detail = computeOptionDelta(opt, vendorOptionState[opt.id], excludedMap);
    optionDetails.push(detail);
    optionDeltaTotal += detail.delta;
    if (opt.affectsOverhead) {
      overheadEligibleDelta += detail.delta;
    }
    if (detail.isChangedFromDefault) {
      modifiedOptionCount += 1;
    }
    adjustedCategoryTotals[opt.category] += detail.delta;

    if (
      opt.kind === 'toggle' &&
      opt.includedByDefault &&
      !Boolean(detail.currentValue) &&
      opt.linkedItemIds
    ) {
      for (const id of opt.linkedItemIds) {
        itemIdsExcludedByToggleOption.add(id);
      }
    }
  }

  // Apply base LineItem exclusions (guarding against double-counting with turned-off ToggleOptions)
  const excludedItems: LineItem[] = [];
  let excludedItemsDeltaTotal = 0;

  for (const item of vendor.items) {
    if (item.amount === null || item.amount === 0) continue;
    const isExcluded = Boolean(excludedMap[item.id]);
    if (!isExcluded) continue;
    if (itemIdsExcludedByToggleOption.has(item.id)) {
      // Already subtracted via the linked ToggleOption
      continue;
    }
    excludedItems.push(item);
    excludedItemsDeltaTotal -= item.amount;
    adjustedCategoryTotals[item.category] -= item.amount;
    if (!item.isOverhead) {
      overheadEligibleDelta -= item.amount;
    }
  }

  // Percentage-based indirect overhead scaling (Zinoa 19%, Wooa 4%)
  // If the user explicitly turned off ALL overhead line items themselves, don't scale overhead.
  const overheadLineItems = vendor.items.filter((it) => it.isOverhead && (it.amount ?? 0) > 0);
  const allOverheadTurnedOff =
    overheadLineItems.length > 0 &&
    overheadLineItems.every((it) => Boolean(excludedMap[it.id]));

  let overheadDelta = 0;
  if (
    state.linkOverhead &&
    vendor.overheadRule &&
    overheadEligibleDelta !== 0 &&
    !allOverheadTurnedOff
  ) {
    overheadDelta = Math.round(overheadEligibleDelta * vendor.overheadRule.rate);
    adjustedCategoryTotals.etc_overhead += overheadDelta;
  }

  const customs = state.customAdjustments[vendor.id] ?? [];
  const customAdjustmentTotal = customs
    .filter((c) => c.enabled)
    .reduce((acc, c) => acc + c.amount, 0);
  adjustedCategoryTotals.etc_overhead += customAdjustmentTotal;

  const quoteWithOptionsExVat =
    vendor.officialTotalExVat +
    optionDeltaTotal +
    excludedItemsDeltaTotal +
    overheadDelta +
    customAdjustmentTotal;

  for (const cat of CATEGORIES) {
    finalCategoryTotals[cat.id] = adjustedCategoryTotals[cat.id];
  }

  // Equal-scope calculation across ALL 42 normalized scope items
  const equalScopeDetails: EqualScopeLineResult[] = [];
  let rawEqualScopeTotal = 0;

  for (const scopeItem of EQUAL_SCOPE_ITEMS) {
    const targetOn = Boolean(state.equalScopeEnabled[scopeItem.id]);
    const estimate = state.equalScopeEstimates[scopeItem.id] ?? scopeItem.defaultEstimate;
    const vStatus = scopeItem.vendorStatus[vendor.id];
    const override = state.equalScopeVendorOverrides[scopeItem.id]?.[vendor.id];

    // Calculate how much of this scope's base items are STILL ACTIVE (not excluded in OptionSimulator)
    let activeLinkedBaseAmount: number | null = null;
    let allLinkedExcluded = false;

    if (vStatus.linkedItemIds && vStatus.linkedItemIds.length > 0) {
      let activeSum = 0;
      let totalLinkedSum = 0;
      let excludedCount = 0;
      for (const id of vStatus.linkedItemIds) {
        const it = itemById.get(id);
        const amt = it?.amount ?? 0;
        totalLinkedSum += amt;
        const isOut = Boolean(excludedMap[id]) || itemIdsExcludedByToggleOption.has(id);
        if (isOut) {
          excludedCount += 1;
        } else {
          activeSum += amt;
        }
      }
      allLinkedExcluded = excludedCount === vStatus.linkedItemIds.length;
      // If vendor's includedAmount is larger than linkedItemIds (e.g., Zinoa shared bath items),
      // scale remaining deduction proportionally when some linked items are excluded.
      if (vStatus.includedAmount !== undefined && vStatus.includedAmount > totalLinkedSum) {
        activeLinkedBaseAmount = allLinkedExcluded
          ? 0
          : vStatus.includedAmount - (totalLinkedSum - activeSum);
      } else {
        activeLinkedBaseAmount = activeSum;
      }
    }

    // Determine whether this vendor currently satisfies this scope item
    let isSatisfied = false;
    let satisfiedBy: EqualScopeLineResult['satisfiedBy'] = 'none';

    if (vStatus.linkedOptionId) {
      const linkedOpt = vendor.options.find((o) => o.id === vStatus.linkedOptionId);
      if (linkedOpt) {
        const val = vendorOptionState[linkedOpt.id];
        const active = isOptionSatisfyingScope(linkedOpt, val) && !allLinkedExcluded;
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
      if (allLinkedExcluded) {
        isSatisfied = false;
        satisfiedBy = 'none';
      } else {
        isSatisfied = true;
        satisfiedBy = 'base';
      }
    } else if (vStatus.status === 'partial') {
      if (allLinkedExcluded) {
        isSatisfied = false;
        satisfiedBy = 'none';
      } else {
        isSatisfied = false;
        satisfiedBy = 'partial';
      }
    } else {
      isSatisfied = false;
      satisfiedBy = 'none';
    }

    const deductibleAmount =
      activeLinkedBaseAmount !== null ? activeLinkedBaseAmount : (vStatus.includedAmount ?? 0);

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
        reasonLabel = allLinkedExcluded ? '항목 꺼짐 → 예상가 보정' : '미포함 → 예상가 합산';
      }
    } else {
      // Target scope is OFF: deduct the vendor's remaining active allocated price
      if (isSatisfied && satisfiedBy === 'base' && deductibleAmount > 0) {
        autoAdjustment = -deductibleAmount;
        reasonLabel = '목표 제외 → 포함분 차감';
      } else if (satisfiedBy === 'partial' && deductibleAmount > 0) {
        autoAdjustment = -deductibleAmount;
        reasonLabel = '목표 제외 → 일부 포함분 차감';
      } else if (isSatisfied && satisfiedBy === 'base' && deductibleAmount === 0) {
        autoAdjustment = 0;
        reasonLabel = '타 공정 통합 (분리 금액 없음)';
      } else if (isSatisfied && satisfiedBy === 'option') {
        autoAdjustment = 0;
        reasonLabel = '옵션 탭에서 직접 선택됨';
      } else {
        autoAdjustment = 0;
        reasonLabel = allLinkedExcluded ? '이미 제외됨' : '비교 제외';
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
    excludedItems,
    excludedItemsDeltaTotal,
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
    excludedItemCount: excludedItems.length,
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
