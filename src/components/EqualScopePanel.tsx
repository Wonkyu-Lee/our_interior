import React, { useMemo, useState } from 'react';
import {
  Scale,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Sparkles,
  RotateCcw,
  Search,
} from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { EQUAL_SCOPE_ITEMS } from '../data/equalScope';
import { VENDORS } from '../data/vendors';
import type { AppUserState, CategoryId, EqualScopeItem, VendorId } from '../types/quotation';
import type { VendorCalculationResult } from '../utils/calculator';
import { formatManWon, formatSignedWon, formatWon } from '../utils/format';

interface EqualScopePanelProps {
  state: AppUserState;
  results: Record<VendorId, VendorCalculationResult>;
  onToggleApplyEqualScope: () => void;
  onToggleScopeTarget: (scopeId: string) => void;
  onToggleScopeCategory: (categoryId: CategoryId, enabled: boolean) => void;
  onChangeScopeEstimate: (scopeId: string, amountWon: number) => void;
  onChangeVendorOverride: (
    scopeId: string,
    vendorId: VendorId,
    amountWon: number | null
  ) => void;
  onApplyPreset: (preset: 'kid_only' | 'both_ext' | 'minimal' | 'all_on') => void;
  onResetOverrides: () => void;
}

function hasVendorScopeDifference(item: EqualScopeItem): boolean {
  const statuses = VENDORS.map((v) => item.vendorStatus[v.id].status);
  return new Set(statuses).size > 1;
}

export const EqualScopePanel: React.FC<EqualScopePanelProps> = ({
  state,
  results,
  onToggleApplyEqualScope,
  onToggleScopeTarget,
  onToggleScopeCategory,
  onChangeScopeEstimate,
  onChangeVendorOverride,
  onApplyPreset,
  onResetOverrides,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryId | 'ALL'>('ALL');
  const [scopeFilter, setScopeFilter] = useState<'ALL' | 'DIFF' | 'OFF'>('ALL');

  const diffCount = useMemo(
    () => EQUAL_SCOPE_ITEMS.filter(hasVendorScopeDifference).length,
    []
  );
  const offCount = useMemo(
    () => EQUAL_SCOPE_ITEMS.filter((it) => !state.equalScopeEnabled[it.id]).length,
    [state.equalScopeEnabled]
  );

  const grouped = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CATEGORIES.map((cat) => {
      if (categoryFilter !== 'ALL' && cat.id !== categoryFilter) {
        return { cat, items: [], allCatItems: [] };
      }
      const allCatItems = EQUAL_SCOPE_ITEMS.filter((it) => it.category === cat.id);
      const items = allCatItems.filter((it) => {
        if (scopeFilter === 'DIFF' && !hasVendorScopeDifference(it)) return false;
        if (scopeFilter === 'OFF' && Boolean(state.equalScopeEnabled[it.id])) return false;
        if (!q) return true;
        const notes = VENDORS.map((v) => it.vendorStatus[v.id].note).join(' ');
        return (cat.name + ' ' + it.name + ' ' + it.description + ' ' + notes)
          .toLowerCase()
          .includes(q);
      });
      return { cat, items, allCatItems };
    }).filter((g) => g.items.length > 0);
  }, [searchQuery, categoryFilter, scopeFilter, state.equalScopeEnabled]);

  return (
    <div className="space-y-5">
      {/* Banner & Presets */}
      <div className="bg-white rounded-2xl border border-indigo-200 shadow-sm p-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                <Scale className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  전 항목 동일 조건 보정 비교 (12개 대공정 · {EQUAL_SCOPE_ITEMS.length}개 전 항목)
                </h3>
                <p className="text-xs text-slate-500">
                  목표 포함(ON) 시 미포함 업체에 예상가가 합산되고, 목표 제외(OFF) 시 각 견적서에 할당된 실제 금액이 그대로 차감됩니다. 대공정 단위로 통째로 끄고 켤 수도 있습니다.
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleApplyEqualScope}
            className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer shrink-0 flex items-center gap-2 ${
              state.applyEqualScope
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/25 hover:bg-indigo-700'
                : 'bg-slate-900 text-white hover:bg-slate-800'
            }`}
          >
            <Scale className="w-4 h-4" />
            {state.applyEqualScope ? '동일 조건 보정 적용 중 (끄기)' : '동일 조건 보정 켜기'}
          </button>
        </div>

        {/* Scenario Presets */}
        <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
              빠른 비교 시나리오:
            </span>
            <button
              type="button"
              onClick={() => onApplyPreset('kid_only')}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 cursor-pointer"
            >
              ① 아이방만 확장 + 기본 전항목 (추천)
            </button>
            <button
              type="button"
              onClick={() => onApplyPreset('both_ext')}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 cursor-pointer"
            >
              ② 거실+아이방 모두 확장 + 풀옵션
            </button>
            <button
              type="button"
              onClick={() => onApplyPreset('minimal')}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 cursor-pointer"
            >
              ③ 창호 제외 비교 (나머지 기본)
            </button>
            <button
              type="button"
              onClick={() => onApplyPreset('all_on')}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 cursor-pointer"
            >
              ④ 42개 전 항목 모두 켜기
            </button>
          </div>

          <button
            type="button"
            onClick={onResetOverrides}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            예상가·직접보정 초기화
          </button>
        </div>

        {/* Search & Filter Bar */}
        <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="항목명 또는 업체별 사양 검색 (예: 창호, 욕실, 타일, 도배, 붙박이장...)"
              className="w-full pl-8 pr-3 py-1.5 text-xs sm:text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as CategoryId | 'ALL')}
            className="px-2.5 py-1.5 text-xs sm:text-sm border border-slate-300 rounded-lg bg-white"
          >
            <option value="ALL">전체 12개 대공정 ({EQUAL_SCOPE_ITEMS.length}개)</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.order}. {c.name}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg text-xs">
            <button
              type="button"
              onClick={() => setScopeFilter('ALL')}
              className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                scopeFilter === 'ALL'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              전 항목 ({EQUAL_SCOPE_ITEMS.length})
            </button>
            <button
              type="button"
              onClick={() => setScopeFilter('DIFF')}
              className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                scopeFilter === 'DIFF'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              포함 차이 항목만 ({diffCount})
            </button>
            <button
              type="button"
              onClick={() => setScopeFilter('OFF')}
              className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                scopeFilter === 'OFF'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              제외(OFF)만 ({offCount})
            </button>
          </div>
        </div>
      </div>

      {/* Main Matrix Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm border-collapse min-w-[960px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-3 px-3 text-center w-[76px] font-semibold">목표 포함</th>
                <th className="py-3 px-3 text-left w-[230px] font-semibold">항목명 / 비교 설명</th>
                <th className="py-3 px-3 text-right w-[130px] font-semibold">
                  미포함 예상가
                  <span className="block text-[10px] font-normal text-slate-400">
                    (만원 수정 가능)
                  </span>
                </th>
                {VENDORS.map((v) => (
                  <th key={v.id} className="py-3 px-3 text-left font-bold text-slate-900">
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: v.accentColor }}
                      />
                      {v.shortName}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {grouped.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    검색 조건에 해당하는 항목이 없습니다.
                  </td>
                </tr>
              ) : (
                grouped.map(({ cat, items, allCatItems }) => {
                  const allOn = allCatItems.every((it) =>
                    Boolean(state.equalScopeEnabled[it.id])
                  );
                  const allOff = allCatItems.every(
                    (it) => !Boolean(state.equalScopeEnabled[it.id])
                  );

                  return (
                    <React.Fragment key={cat.id}>
                      {/* Category Group Header with Whole-Category On/Off */}
                      <tr className="bg-slate-100/90 border-y border-slate-200">
                        <td className="py-2 px-3 text-center">
                          <button
                            type="button"
                            onClick={() => onToggleScopeCategory(cat.id, allOff)}
                            title={
                              allOff
                                ? `${cat.name} 전체 포함(ON)`
                                : `${cat.name} 전체 제외(OFF)`
                            }
                            className={`px-2 py-0.5 rounded text-[10px] font-bold border cursor-pointer transition-colors ${
                              allOff
                                ? 'bg-white text-slate-600 border-slate-300 hover:bg-indigo-50 hover:text-indigo-700'
                                : allOn
                                ? 'bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-700'
                                : 'bg-amber-500 text-white border-amber-500 hover:bg-amber-600'
                            }`}
                          >
                            {allOff ? '전체 켜기' : '전체 끄기'}
                          </button>
                        </td>
                        <td colSpan={6} className="py-2 px-3">
                          <span className="font-extrabold text-slate-900 text-xs sm:text-sm">
                            {cat.order}. {cat.name}
                          </span>
                          <span className="ml-2 text-[11px] text-slate-500">
                            ({items.length}개 항목 표시 · {cat.description})
                          </span>
                        </td>
                      </tr>

                      {items.map((item) => {
                        const targetOn = Boolean(state.equalScopeEnabled[item.id]);
                        const estimateWon =
                          state.equalScopeEstimates[item.id] ?? item.defaultEstimate;
                        const estimateMan = Math.round(estimateWon / 10000);
                        const isDiff = hasVendorScopeDifference(item);

                        return (
                          <tr
                            key={item.id}
                            className={`border-b border-slate-100 transition-colors ${
                              targetOn ? 'bg-white' : 'bg-rose-50/25'
                            }`}
                          >
                            <td className="py-3 px-3 text-center align-top">
                              <button
                                type="button"
                                role="switch"
                                aria-checked={targetOn}
                                onClick={() => onToggleScopeTarget(item.id)}
                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer mt-0.5 ${
                                  targetOn ? 'bg-indigo-600' : 'bg-slate-300'
                                }`}
                              >
                                <span
                                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                                    targetOn ? 'translate-x-6' : 'translate-x-1'
                                  }`}
                                />
                              </button>
                              <div className="text-[10px] font-semibold mt-1 text-slate-500">
                                {targetOn ? '포함 기준' : '제외 기준'}
                              </div>
                            </td>

                            <td className="py-3 px-3 align-top">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-bold text-slate-900">{item.name}</span>
                                {isDiff && (
                                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                                    범위 차이
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                                {item.description}
                              </div>
                            </td>

                            <td className="py-3 px-3 text-right align-top">
                              <div className="inline-flex items-center gap-1">
                                <input
                                  type="number"
                                  step={5}
                                  min={0}
                                  value={estimateMan}
                                  onChange={(e) =>
                                    onChangeScopeEstimate(
                                      item.id,
                                      Math.max(0, Number(e.target.value) || 0) * 10000
                                    )
                                  }
                                  className="w-20 text-right py-1 px-2 border border-slate-300 rounded-lg text-xs font-bold tabular-nums bg-white"
                                />
                                <span className="text-xs text-slate-500">만원</span>
                              </div>
                            </td>

                            {VENDORS.map((v) => {
                              const lineRes = results[v.id].equalScopeDetails.find(
                                (d) => d.scopeItem.id === item.id
                              )!;
                              const vStatus = item.vendorStatus[v.id];
                              const override =
                                state.equalScopeVendorOverrides[item.id]?.[v.id];

                              return (
                                <td key={v.id} className="py-3 px-3 align-top">
                                  <div className="flex items-start gap-1.5">
                                    {lineRes.isSatisfied ? (
                                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                                    ) : lineRes.satisfiedBy === 'partial' ? (
                                      <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                                    ) : (
                                      <XCircle className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />
                                    )}
                                    <div className="flex-1 min-w-0">
                                      <div className="text-[11px] text-slate-600 leading-snug">
                                        {vStatus.note}
                                      </div>
                                      <div className="mt-1 flex items-center justify-between gap-1 flex-wrap">
                                        <span
                                          className={`text-xs font-bold tabular-nums ${
                                            lineRes.adjustment > 0
                                              ? 'text-rose-600'
                                              : lineRes.adjustment < 0
                                              ? 'text-emerald-600'
                                              : 'text-slate-400'
                                          }`}
                                        >
                                          {lineRes.adjustment === 0
                                            ? '보정 0원'
                                            : formatSignedWon(lineRes.adjustment)}
                                        </span>
                                        <span className="text-[10px] text-slate-400">
                                          {lineRes.reasonLabel}
                                        </span>
                                      </div>

                                      {/* Optional inline custom override */}
                                      <div className="mt-1.5 flex items-center gap-1">
                                        <input
                                          type="number"
                                          placeholder="직접보정(만)"
                                          value={
                                            override !== null && override !== undefined
                                              ? Math.round(override / 10000)
                                              : ''
                                          }
                                          onChange={(e) => {
                                            if (e.target.value === '') {
                                              onChangeVendorOverride(item.id, v.id, null);
                                            } else {
                                              onChangeVendorOverride(
                                                item.id,
                                                v.id,
                                                Number(e.target.value) * 10000
                                              );
                                            }
                                          }}
                                          className="w-24 px-1.5 py-0.5 text-[11px] border border-slate-200 rounded text-right tabular-nums bg-slate-50 focus:bg-white focus:border-indigo-400 focus:outline-none"
                                        />
                                        {override !== null && override !== undefined && (
                                          <button
                                            type="button"
                                            onClick={() =>
                                              onChangeVendorOverride(item.id, v.id, null)
                                            }
                                            className="text-[10px] text-indigo-600 hover:underline cursor-pointer"
                                          >
                                            자동
                                          </button>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                </td>
                              );
                            })}
                          </tr>
                        );
                      })}
                    </React.Fragment>
                  );
                })
              )}

              {/* Summary Comparison Rows */}
              <tr className="bg-slate-100 border-t-2 border-slate-300 font-semibold text-slate-700">
                <td colSpan={3} className="py-3 px-4">
                  보정 전 합계 (원견적 + 선택 옵션 + 제외 항목 + 간접비 · VAT 별도)
                </td>
                {VENDORS.map((v) => (
                  <td key={v.id} className="py-3 px-3 tabular-nums font-bold text-slate-800">
                    {formatWon(results[v.id].quoteWithOptionsExVat)}
                  </td>
                ))}
              </tr>

              <tr className="bg-indigo-50/70 font-bold text-indigo-900">
                <td colSpan={3} className="py-3 px-4">
                  동일 조건 보정액 합계
                  {!state.applyEqualScope && (
                    <span className="ml-2 text-[11px] font-normal text-indigo-600">
                      (현재 보정 OFF 상태 — 상단 버튼을 켜면 총액에 합산됩니다)
                    </span>
                  )}
                </td>
                {VENDORS.map((v) => {
                  const rawSum = results[v.id].equalScopeDetails.reduce(
                    (acc, d) => acc + d.adjustment,
                    0
                  );
                  return (
                    <td key={v.id} className="py-3 px-3 tabular-nums">
                      {formatSignedWon(rawSum)}
                      <span className="block text-[11px] font-normal text-indigo-600">
                        ({formatManWon(rawSum, true)})
                      </span>
                    </td>
                  );
                })}
              </tr>

              <tr className="bg-slate-900 text-white font-bold">
                <td colSpan={3} className="py-4 px-4 text-sm">
                  동일 조건 최종 비교 금액 (VAT 별도)
                  <span className="block text-[11px] font-normal text-slate-400">
                    아래 회색 숫자는 VAT 10% 포함 금액
                  </span>
                </td>
                {VENDORS.map((v) => {
                  const rawSum = results[v.id].equalScopeDetails.reduce(
                    (acc, d) => acc + d.adjustment,
                    0
                  );
                  const equalizedExVat = results[v.id].quoteWithOptionsExVat + rawSum;
                  const equalizedIncVat = Math.round(equalizedExVat * 1.1);
                  return (
                    <td key={v.id} className="py-4 px-3 tabular-nums">
                      <div className="text-base font-extrabold">
                        {formatWon(equalizedExVat)}
                      </div>
                      <div className="text-[11px] font-normal text-slate-300 mt-0.5">
                        VAT 포함 {formatWon(equalizedIncVat)}
                      </div>
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
