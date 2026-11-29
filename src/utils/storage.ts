import type { AppUserState, VendorId } from '../types/quotation';
import { createDefaultUserState } from './calculator';

const STORAGE_KEY = 'our_interior_quotation_state_v1';

export function loadUserState(): AppUserState {
  const defaults = createDefaultUserState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<AppUserState>;
    return mergeWithDefaults(defaults, parsed);
  } catch {
    return defaults;
  }
}

export function saveUserState(state: AppUserState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function mergeWithDefaults(
  defaults: AppUserState,
  incoming: Partial<AppUserState>
): AppUserState {
  const vendorIds: VendorId[] = ['wooa', 'woosung', 'zinoa', 'myhouse'];
  const optionValues = { ...defaults.optionValues };
  const excludedLineItems = { ...defaults.excludedLineItems };
  const vendorMemos = { ...defaults.vendorMemos };
  const checkedItems = { ...defaults.checkedItems };
  const customAdjustments = { ...defaults.customAdjustments };

  for (const vid of vendorIds) {
    optionValues[vid] = {
      ...defaults.optionValues[vid],
      ...(incoming.optionValues?.[vid] ?? {}),
    };
    excludedLineItems[vid] = {
      ...defaults.excludedLineItems[vid],
      ...(incoming.excludedLineItems?.[vid] ?? {}),
    };
    vendorMemos[vid] =
      typeof incoming.vendorMemos?.[vid] === 'string'
        ? incoming.vendorMemos[vid]
        : defaults.vendorMemos[vid];
    checkedItems[vid] = {
      ...defaults.checkedItems[vid],
      ...(incoming.checkedItems?.[vid] ?? {}),
    };
    customAdjustments[vid] = Array.isArray(incoming.customAdjustments?.[vid])
      ? incoming.customAdjustments[vid]
      : defaults.customAdjustments[vid];
  }

  return {
    version: defaults.version,
    optionValues,
    excludedLineItems,
    linkOverhead:
      typeof incoming.linkOverhead === 'boolean'
        ? incoming.linkOverhead
        : defaults.linkOverhead,
    applyEqualScope:
      typeof incoming.applyEqualScope === 'boolean'
        ? incoming.applyEqualScope
        : defaults.applyEqualScope,
    equalScopeEnabled: {
      ...defaults.equalScopeEnabled,
      ...(incoming.equalScopeEnabled ?? {}),
    },
    equalScopeEstimates: {
      ...defaults.equalScopeEstimates,
      ...(incoming.equalScopeEstimates ?? {}),
    },
    equalScopeVendorOverrides: {
      ...defaults.equalScopeVendorOverrides,
      ...(incoming.equalScopeVendorOverrides ?? {}),
    },
    showVatIncludedPrimary:
      typeof incoming.showVatIncludedPrimary === 'boolean'
        ? incoming.showVatIncludedPrimary
        : defaults.showVatIncludedPrimary,
    vendorMemos,
    checkedItems,
    customAdjustments,
  };
}

export function exportStateAsJson(state: AppUserState): void {
  const payload = {
    exportedAt: new Date().toISOString(),
    project: '정든마을 우성 6단지 609동 103호 인테리어 견적 비교',
    state,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const dateStr = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `interior-comparison-${dateStr}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function parseImportedState(text: string): AppUserState {
  const parsed = JSON.parse(text);
  const rawState = parsed?.state ?? parsed;
  if (!rawState || typeof rawState !== 'object' || !rawState.optionValues) {
    throw new Error('올바른 견적 비교 JSON 파일 형식이 아닙니다.');
  }
  return mergeWithDefaults(createDefaultUserState(), rawState as Partial<AppUserState>);
}
