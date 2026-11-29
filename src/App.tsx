import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BarChart3, SlidersHorizontal, Scale, FileSpreadsheet } from 'lucide-react';
import { Header } from './components/Header';
import { VendorSummaryCards } from './components/VendorSummaryCards';
import { ComparisonMatrix } from './components/ComparisonMatrix';
import { OptionSimulator } from './components/OptionSimulator';
import { EqualScopePanel } from './components/EqualScopePanel';
import { DetailLedger } from './components/DetailLedger';
import { EQUAL_SCOPE_ITEMS } from './data/equalScope';
import { VENDOR_MAP } from './data/vendors';
import type { AppUserState, VendorId } from './types/quotation';
import {
  calculateAllVendors,
  createDefaultUserState,
  getDefaultOptionValue,
} from './utils/calculator';
import {
  exportStateAsJson,
  loadUserState,
  parseImportedState,
  saveUserState,
} from './utils/storage';

type TabId = 'compare' | 'options' | 'equal-scope' | 'details';

const TABS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'compare', label: '공정별 비교 · 차트', icon: BarChart3 },
  { id: 'options', label: '옵션 선택 · 자동 계산', icon: SlidersHorizontal },
  { id: 'equal-scope', label: '동일 조건 보정 비교', icon: Scale },
  { id: 'details', label: '상세 견적서 · 메모', icon: FileSpreadsheet },
];

export function App() {
  const [state, setState] = useState<AppUserState>(() => loadUserState());
  const [activeTab, setActiveTab] = useState<TabId>('compare');
  const [selectedVendorId, setSelectedVendorId] = useState<VendorId>('zinoa');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; message: string } | null>(null);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    saveUserState(state);
    setSavedNotice('자동 저장됨');
    const t = window.setTimeout(() => setSavedNotice(null), 2000);
    return () => window.clearTimeout(t);
  }, [state]);

  const showToast = (type: 'ok' | 'err', message: string) => {
    setToast({ type, message });
    window.setTimeout(() => setToast(null), 3500);
  };

  const results = useMemo(() => calculateAllVendors(state), [state]);

  const handleToggleEqualScope = () => {
    setState((prev) => ({ ...prev, applyEqualScope: !prev.applyEqualScope }));
  };

  const handleToggleVatPrimary = () => {
    setState((prev) => ({ ...prev, showVatIncludedPrimary: !prev.showVatIncludedPrimary }));
  };

  const handleChangeOption = (
    vendorId: VendorId,
    optionId: string,
    value: boolean | string | number
  ) => {
    setState((prev) => ({
      ...prev,
      optionValues: {
        ...prev.optionValues,
        [vendorId]: {
          ...prev.optionValues[vendorId],
          [optionId]: value,
        },
      },
    }));
  };

  const handleResetVendorOptions = (vendorId: VendorId) => {
    const vendor = VENDOR_MAP[vendorId];
    const defaults: Record<string, boolean | string | number> = {};
    for (const opt of vendor.options) {
      defaults[opt.id] = getDefaultOptionValue(opt);
    }
    setState((prev) => ({
      ...prev,
      optionValues: {
        ...prev.optionValues,
        [vendorId]: defaults,
      },
    }));
    showToast('ok', `${vendor.name} 옵션을 기본값으로 초기화했습니다.`);
  };

  const handleToggleLinkOverhead = () => {
    setState((prev) => ({ ...prev, linkOverhead: !prev.linkOverhead }));
  };

  const handleAddCustomAdjustment = (vendorId: VendorId, name: string, amount: number) => {
    setState((prev) => ({
      ...prev,
      customAdjustments: {
        ...prev.customAdjustments,
        [vendorId]: [
          ...(prev.customAdjustments[vendorId] ?? []),
          { id: `adj-${Date.now()}`, name, amount, enabled: true },
        ],
      },
    }));
  };

  const handleToggleCustomAdjustment = (vendorId: VendorId, adjId: string) => {
    setState((prev) => ({
      ...prev,
      customAdjustments: {
        ...prev.customAdjustments,
        [vendorId]: (prev.customAdjustments[vendorId] ?? []).map((a) =>
          a.id === adjId ? { ...a, enabled: !a.enabled } : a
        ),
      },
    }));
  };

  const handleRemoveCustomAdjustment = (vendorId: VendorId, adjId: string) => {
    setState((prev) => ({
      ...prev,
      customAdjustments: {
        ...prev.customAdjustments,
        [vendorId]: (prev.customAdjustments[vendorId] ?? []).filter((a) => a.id !== adjId),
      },
    }));
  };

  const handleToggleScopeTarget = (scopeId: string) => {
    setState((prev) => ({
      ...prev,
      equalScopeEnabled: {
        ...prev.equalScopeEnabled,
        [scopeId]: !prev.equalScopeEnabled[scopeId],
      },
    }));
  };

  const handleChangeScopeEstimate = (scopeId: string, amountWon: number) => {
    setState((prev) => ({
      ...prev,
      equalScopeEstimates: {
        ...prev.equalScopeEstimates,
        [scopeId]: amountWon,
      },
    }));
  };

  const handleChangeVendorOverride = (
    scopeId: string,
    vendorId: VendorId,
    amountWon: number | null
  ) => {
    setState((prev) => ({
      ...prev,
      equalScopeVendorOverrides: {
        ...prev.equalScopeVendorOverrides,
        [scopeId]: {
          ...(prev.equalScopeVendorOverrides[scopeId] ?? {}),
          [vendorId]: amountWon,
        },
      },
    }));
  };

  const handleApplyEqualScopePreset = (preset: 'kid_only' | 'both_ext' | 'minimal') => {
    const nextEnabled: Record<string, boolean> = {};
    for (const item of EQUAL_SCOPE_ITEMS) {
      if (preset === 'kid_only') {
        nextEnabled[item.id] = ![
          'living_ext',
          'ceiling_fan',
          'intercom',
        ].includes(item.id);
      } else if (preset === 'both_ext') {
        nextEnabled[item.id] = true;
      } else {
        nextEnabled[item.id] = [
          'windows',
          'middle_door',
          'cleaning',
          'ext_permit',
        ].includes(item.id);
      }
    }
    setState((prev) => ({
      ...prev,
      applyEqualScope: true,
      equalScopeEnabled: nextEnabled,
    }));
    const labelMap = {
      kid_only: '① 아이방만 확장 + 필수항목 맞춤',
      both_ext: '② 거실+아이방 모두 확장 + 풀옵션',
      minimal: '③ 핵심 누락만 (창호·중문·청소·허가)',
    };
    showToast('ok', `시나리오 적용 완료: ${labelMap[preset]}`);
  };

  const handleResetEqualScopeOverrides = () => {
    const estimates: Record<string, number> = {};
    const overrides: Record<string, Record<string, number | null>> = {};
    for (const item of EQUAL_SCOPE_ITEMS) {
      estimates[item.id] = item.defaultEstimate;
      overrides[item.id] = {};
    }
    setState((prev) => ({
      ...prev,
      equalScopeEstimates: estimates,
      equalScopeVendorOverrides: overrides,
    }));
    showToast('ok', '동일 조건 예상가를 기본값으로 복원했습니다.');
  };

  const handleChangeMemo = (vendorId: VendorId, memo: string) => {
    setState((prev) => ({
      ...prev,
      vendorMemos: {
        ...prev.vendorMemos,
        [vendorId]: memo,
      },
    }));
  };

  const handleToggleCheckItem = (vendorId: VendorId, idx: number) => {
    const key = String(idx);
    setState((prev) => ({
      ...prev,
      checkedItems: {
        ...prev.checkedItems,
        [vendorId]: {
          ...(prev.checkedItems[vendorId] ?? {}),
          [key]: !prev.checkedItems[vendorId]?.[key],
        },
      },
    }));
  };

  const handleExportJson = () => {
    exportStateAsJson(state);
    showToast('ok', '현재 옵션 선택과 메모를 JSON 파일로 내보냈습니다.');
  };

  const handleImportJson = async (file: File) => {
    try {
      const text = await file.text();
      const imported = parseImportedState(text);
      setState(imported);
      showToast('ok', `불러오기 완료: ${file.name}`);
    } catch (err) {
      showToast(
        'err',
        err instanceof Error ? err.message : 'JSON 파일을 불러오지 못했습니다.'
      );
    }
  };

  const handleResetAll = () => {
    if (!window.confirm('선택한 옵션, 동일 조건 보정, 메모를 모두 초기화할까요?')) return;
    setState(createDefaultUserState());
    showToast('ok', '모든 설정을 초기 상태로 되돌렸습니다.');
  };

  const handleSelectVendorForOptions = (vendorId: VendorId) => {
    setSelectedVendorId(vendorId);
    setActiveTab('options');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header
        state={state}
        savedNotice={savedNotice}
        onToggleEqualScope={handleToggleEqualScope}
        onToggleVatPrimary={handleToggleVatPrimary}
        onExportJson={handleExportJson}
        onImportJson={handleImportJson}
        onResetAll={handleResetAll}
      />

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 no-print">
          <div
            className={`px-4 py-2.5 rounded-xl shadow-lg text-xs sm:text-sm font-semibold border ${
              toast.type === 'ok'
                ? 'bg-slate-900 text-white border-slate-700'
                : 'bg-rose-600 text-white border-rose-500'
            }`}
          >
            {toast.message}
          </div>
        </div>
      )}

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 space-y-5 flex-1">
        {/* Top 4-Vendor Summary Cards */}
        <VendorSummaryCards
          results={results}
          state={state}
          onSelectVendorForOptions={handleSelectVendorForOptions}
        />

        {/* Main Navigation Tabs */}
        <nav className="flex flex-wrap gap-1.5 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm no-print">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {tab.id === 'equal-scope' && state.applyEqualScope && (
                  <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-indigo-500 text-white">
                    ON
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Active View */}
        <div>
          {activeTab === 'compare' && (
            <ComparisonMatrix results={results} state={state} />
          )}

          {activeTab === 'options' && (
            <OptionSimulator
              selectedVendorId={selectedVendorId}
              onSelectVendor={setSelectedVendorId}
              state={state}
              results={results}
              onChangeOption={handleChangeOption}
              onResetVendorOptions={handleResetVendorOptions}
              onToggleLinkOverhead={handleToggleLinkOverhead}
              onAddCustomAdjustment={handleAddCustomAdjustment}
              onToggleCustomAdjustment={handleToggleCustomAdjustment}
              onRemoveCustomAdjustment={handleRemoveCustomAdjustment}
            />
          )}

          {activeTab === 'equal-scope' && (
            <EqualScopePanel
              state={state}
              results={results}
              onToggleApplyEqualScope={handleToggleEqualScope}
              onToggleScopeTarget={handleToggleScopeTarget}
              onChangeScopeEstimate={handleChangeScopeEstimate}
              onChangeVendorOverride={handleChangeVendorOverride}
              onApplyPreset={handleApplyEqualScopePreset}
              onResetOverrides={handleResetEqualScopeOverrides}
            />
          )}

          {activeTab === 'details' && (
            <DetailLedger
              selectedVendorId={selectedVendorId}
              onSelectVendor={setSelectedVendorId}
              state={state}
              results={results}
              onChangeMemo={handleChangeMemo}
              onToggleCheckItem={handleToggleCheckItem}
            />
          )}
        </div>
      </main>

      <footer className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 text-center text-xs text-slate-400">
        정든마을 우성 6단지 609동 103호 인테리어 견적 비교 앱 · 모든 변경사항은 브라우저에 자동 저장됩니다.
      </footer>
    </div>
  );
}

export default App;
