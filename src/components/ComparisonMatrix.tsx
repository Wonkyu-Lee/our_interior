import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Info, BarChart3, Layers, Sparkles } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { VENDORS } from '../data/vendors';
import type { AppUserState, CategoryId, KeySpecSummary, VendorId } from '../types/quotation';
import type { VendorCalculationResult } from '../utils/calculator';
import { formatManWon, formatNum, formatSignedWon, formatWon } from '../utils/format';

interface ComparisonMatrixProps {
  results: Record<VendorId, VendorCalculationResult>;
  state: AppUserState;
}

const SPEC_ROWS: { key: keyof KeySpecSummary; label: string }[] = [
  { key: 'livingRoomExt', label: '거실 확장' },
  { key: 'kidRoomExt', label: '아이방(작은방) 확장' },
  { key: 'windows', label: '창호 (샷시)' },
  { key: 'flooring', label: '바닥 (마루)' },
  { key: 'wallpaper', label: '도배 (벽지)' },
  { key: 'bathrooms', label: '거실 · 안방 욕실' },
  { key: 'kitchen', label: '주방 가구 (싱크대)' },
  { key: 'storage', label: '수납 · 붙박이장' },
  { key: 'doors', label: '도어 · 문선 · 중문' },
  { key: 'lighting', label: '전기 · 조명 · 실링팬' },
];

export const ComparisonMatrix: React.FC<ComparisonMatrixProps> = ({ results, state }) => {
  const [expandedCat, setExpandedCat] = useState<CategoryId | null>(null);
  const [showAdjustedInTable, setShowAdjustedInTable] = useState(true);

  const showVat = state.showVatIncludedPrimary;

  // Bar chart max value
  const chartRows = VENDORS.map((vendor) => {
    const res = results[vendor.id];
    const base = res.baseOfficialExVat;
    const optAndCustom =
      res.optionDeltaTotal +
      res.excludedItemsDeltaTotal +
      res.overheadDelta +
      res.customAdjustmentTotal;
    const eq = res.equalScopeTotal;
    const finalEx = res.finalExVat;
    const finalDisplay = showVat ? res.finalIncVat : finalEx;
    return { vendor, base, optAndCustom, eq, finalEx, finalDisplay };
  });

  const maxTotal = Math.max(...chartRows.map((r) => Math.max(r.finalDisplay, r.base)), 1);

  // Tile + Bathroom combined subtotal helper (for apples-to-apples comparison)
  const getCatAmount = (vendorId: VendorId, catId: CategoryId) => {
    const res = results[vendorId];
    if (!showAdjustedInTable) return res.baseCategoryTotals[catId];
    return state.applyEqualScope
      ? res.finalCategoryTotals[catId]
      : res.adjustedCategoryTotals[catId];
  };

  return (
    <div className="space-y-6">
      {/* 1. Total Price Visual Bar Chart */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-600" />
            <h3 className="text-base font-bold text-slate-900">
              업체별 총 견적 비교 ({showVat ? 'VAT 포함 기준' : 'VAT 별도 기준'}
              {state.applyEqualScope ? ' · 동일 조건 보정 적용' : ''})
            </h3>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-slate-700 inline-block" />
              최종 합계
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-slate-200 border border-slate-300 inline-block" />
              원견적(공급가)
            </span>
          </div>
        </div>

        <div className="space-y-4">
          {chartRows.map(({ vendor, base, optAndCustom, eq, finalDisplay }) => {
            const pct = Math.max(6, Math.min(100, (finalDisplay / maxTotal) * 100));
            const basePct = Math.max(6, Math.min(100, (base / maxTotal) * 100));
            return (
              <div key={vendor.id} className="space-y-1.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: vendor.accentColor }}
                    />
                    <span className="font-bold text-slate-900">{vendor.name}</span>
                    {optAndCustom !== 0 && (
                      <span
                        className={`text-xs font-semibold tabular-nums ${
                          optAndCustom > 0 ? 'text-rose-600' : 'text-emerald-600'
                        }`}
                      >
                        옵션 {formatManWon(optAndCustom, true)}
                      </span>
                    )}
                    {state.applyEqualScope && eq !== 0 && (
                      <span className="text-xs font-semibold text-indigo-600 tabular-nums">
                        보정 {formatManWon(eq, true)}
                      </span>
                    )}
                  </div>
                  <div className="tabular-nums font-bold text-slate-900">
                    {formatWon(finalDisplay)}
                    <span className="text-xs font-normal text-slate-400 ml-1.5">
                      ({formatManWon(finalDisplay)})
                    </span>
                  </div>
                </div>

                {/* Stacked/layered comparison track */}
                <div className="relative h-6 bg-slate-100 rounded-lg overflow-hidden">
                  {/* Base marker ghost bar */}
                  <div
                    className="absolute inset-y-0 left-0 bg-slate-200/80 border-r-2 border-dashed border-slate-400 transition-all duration-300"
                    style={{ width: `${basePct}%` }}
                    title={`원견적 공급가: ${formatWon(base)}`}
                  />
                  {/* Final active bar */}
                  <div
                    className="absolute inset-y-1 left-0 rounded-r-md transition-all duration-300 flex items-center justify-end pr-2"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: vendor.accentColor,
                      opacity: 0.9,
                    }}
                  >
                    <span className="text-[11px] font-bold text-white tabular-nums drop-shadow-sm">
                      {formatManWon(finalDisplay)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Normalized 12-Category Comparison Matrix */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-blue-600" />
              <h3 className="text-base font-bold text-slate-900">
                공통 12개 대공정 비용 비교표 (공급가 · VAT 별도)
              </h3>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              각 대공정 행을 클릭하면 4개 업체의 세부 내역을 나란히 펼쳐서 비교할 수 있습니다.
            </p>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg text-xs shrink-0 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setShowAdjustedInTable(true)}
              className={`px-2.5 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
                showAdjustedInTable
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              옵션·보정 반영가
            </button>
            <button
              type="button"
              onClick={() => setShowAdjustedInTable(false)}
              className={`px-2.5 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
                !showAdjustedInTable
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              원견적 금액만
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse min-w-[760px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="text-left py-3 px-4 font-semibold w-[220px]">공통 대공정</th>
                {VENDORS.map((v) => (
                  <th key={v.id} className="text-right py-3 px-4 font-bold text-slate-900">
                    <div className="inline-flex items-center gap-1.5">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: v.accentColor }}
                      />
                      {v.shortName}
                    </div>
                  </th>
                ))}
                <th className="text-right py-3 px-4 font-semibold text-slate-500 w-[115px]">
                  최대 편차
                </th>
              </tr>
            </thead>
            <tbody>
              {CATEGORIES.map((cat) => {
                const amounts = VENDORS.map((v) => getCatAmount(v.id, cat.id));
                const positiveAmounts = amounts.filter((a) => a > 0);
                const minVal =
                  positiveAmounts.length > 0 ? Math.min(...positiveAmounts) : 0;
                const maxVal = Math.max(...amounts, 0);
                const spread = maxVal - Math.min(...amounts);
                const isExpanded = expandedCat === cat.id;

                return (
                  <React.Fragment key={cat.id}>
                    <tr
                      onClick={() => setExpandedCat(isExpanded ? null : cat.id)}
                      className={`border-b border-slate-100 hover:bg-blue-50/40 cursor-pointer transition-colors ${
                        isExpanded ? 'bg-blue-50/60' : ''
                      }`}
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          {isExpanded ? (
                            <ChevronDown className="w-4 h-4 text-blue-600 shrink-0" />
                          ) : (
                            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                          )}
                          <div>
                            <div className="font-semibold text-slate-900">
                              {cat.order}. {cat.name}
                            </div>
                            <div className="text-[11px] text-slate-400 line-clamp-1">
                              {cat.description}
                            </div>
                          </div>
                        </div>
                      </td>

                      {VENDORS.map((v, idx) => {
                        const val = amounts[idx];
                        const baseVal = results[v.id].baseCategoryTotals[cat.id];
                        const delta = val - baseVal;
                        const isMin = val > 0 && val === minVal && positiveAmounts.length > 1;
                        const isMax = val > 0 && val === maxVal && maxVal !== minVal;
                        const note = v.categoryNotes[cat.id];

                        return (
                          <td
                            key={v.id}
                            className={`py-3 px-4 text-right tabular-nums align-top ${
                              val === 0
                                ? 'bg-amber-50/50'
                                : isMin
                                ? 'bg-emerald-50/40'
                                : isMax
                                ? 'bg-rose-50/30'
                                : ''
                            }`}
                          >
                            <div
                              className={`font-semibold ${
                                val === 0
                                  ? 'text-amber-700'
                                  : isMin
                                  ? 'text-emerald-700'
                                  : isMax
                                  ? 'text-rose-700'
                                  : 'text-slate-800'
                              }`}
                            >
                              {formatNum(val)}원
                            </div>
                            {showAdjustedInTable && delta !== 0 && (
                              <div className="text-[11px] font-medium text-indigo-600 mt-0.5">
                                ({formatSignedWon(delta)})
                              </div>
                            )}
                            {note && (
                              <div className="text-[10px] text-slate-500 mt-0.5 leading-snug text-right">
                                {note.length > 26 ? note.slice(0, 26) + '…' : note}
                              </div>
                            )}
                          </td>
                        );
                      })}

                      <td className="py-3 px-4 text-right tabular-nums text-xs text-slate-500 font-medium">
                        {formatManWon(spread)}
                      </td>
                    </tr>

                    {/* Special helpful reference row right after Bathroom: Tile + Bathroom combined */}
                    {cat.id === 'bathroom' && (
                      <tr className="bg-slate-50/80 border-b border-slate-200 text-xs">
                        <td className="py-2 px-4 pl-10 text-slate-600 font-semibold">
                          ↳ [참고] 타일 + 욕실 합산 비교
                          <span className="block text-[10px] font-normal text-slate-400">
                            우성·MYHOUSE는 욕실 타일이 욕실에 통합되어 있어 합산 비교가 정확합니다
                          </span>
                        </td>
                        {VENDORS.map((v) => {
                          const combined =
                            getCatAmount(v.id, 'tile') + getCatAmount(v.id, 'bathroom');
                          return (
                            <td
                              key={v.id}
                              className="py-2 px-4 text-right tabular-nums font-bold text-slate-700"
                            >
                              {formatWon(combined)}
                            </td>
                          );
                        })}
                        <td className="py-2 px-4 text-right tabular-nums text-slate-400">-</td>
                      </tr>
                    )}

                    {/* Expanded Drilldown Row */}
                    {isExpanded && (
                      <tr className="bg-slate-50/90 border-b border-slate-200">
                        <td colSpan={6} className="p-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
                            {VENDORS.map((v) => {
                              const catItems = v.items.filter((it) => it.category === cat.id);
                              const catNote = v.categoryNotes[cat.id];
                              return (
                                <div
                                  key={v.id}
                                  className="bg-white rounded-xl border border-slate-200 p-3 flex flex-col"
                                >
                                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
                                    <span className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                                      <span
                                        className="w-2 h-2 rounded-full"
                                        style={{ backgroundColor: v.accentColor }}
                                      />
                                      {v.shortName} ({catItems.length}건)
                                    </span>
                                    <span className="text-xs font-bold tabular-nums text-slate-700">
                                      {formatWon(getCatAmount(v.id, cat.id))}
                                    </span>
                                  </div>
                                  {catNote && (
                                    <div className="mb-2 text-[11px] bg-amber-50 text-amber-800 rounded-md px-2 py-1 border border-amber-100 flex items-start gap-1">
                                      <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                                      <span>{catNote}</span>
                                    </div>
                                  )}
                                  <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
                                    {catItems.length === 0 ? (
                                      <p className="text-xs text-slate-400 italic py-2">
                                        해당 공정 항목 없음
                                      </p>
                                    ) : (
                                      catItems.map((it) => (
                                        <div
                                          key={it.id}
                                          className={`text-xs p-1.5 rounded-lg ${
                                            it.isOptionalNote
                                              ? 'bg-amber-50/70 border border-amber-100'
                                              : 'bg-slate-50/70'
                                          }`}
                                        >
                                          <div className="flex justify-between gap-2">
                                            <span className="font-semibold text-slate-800">
                                              {it.name}
                                            </span>
                                            <span className="tabular-nums font-bold text-slate-900 shrink-0">
                                              {it.amount !== null ? formatNum(it.amount) : '확인'}
                                            </span>
                                          </div>
                                          <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                                            {it.spec}
                                          </div>
                                        </div>
                                      ))
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}

              {/* Summary Footer Rows */}
              <tr className="bg-slate-100 border-t-2 border-slate-300 font-bold text-slate-900">
                <td className="py-3.5 px-4">
                  최종 공급가 합계 (VAT 별도)
                  <span className="block text-[11px] font-normal text-slate-500">
                    {showAdjustedInTable
                      ? state.applyEqualScope
                        ? '절사·옵션·간접비·동일조건 보정 포함'
                        : '절사·옵션·간접비 연동 포함'
                      : '원견적 공식 합계 (절사 후)'}
                  </span>
                </td>
                {VENDORS.map((v) => {
                  const res = results[v.id];
                  const val = showAdjustedInTable ? res.finalExVat : res.baseOfficialExVat;
                  return (
                    <td
                      key={v.id}
                      className="py-3.5 px-4 text-right tabular-nums text-base font-extrabold"
                    >
                      {formatWon(val)}
                    </td>
                  );
                })}
                <td className="py-3.5 px-4 text-right tabular-nums text-xs text-slate-600">
                  {formatManWon(
                    Math.max(
                      ...VENDORS.map((v) =>
                        showAdjustedInTable
                          ? results[v.id].finalExVat
                          : results[v.id].baseOfficialExVat
                      )
                    ) -
                      Math.min(
                        ...VENDORS.map((v) =>
                          showAdjustedInTable
                            ? results[v.id].finalExVat
                            : results[v.id].baseOfficialExVat
                        )
                      )
                  )}
                </td>
              </tr>
              <tr className="bg-slate-50 text-slate-600 text-xs">
                <td className="py-2.5 px-4 font-semibold">VAT 10% 포함 총액 (보조)</td>
                {VENDORS.map((v) => {
                  const res = results[v.id];
                  const val = showAdjustedInTable
                    ? res.finalIncVat
                    : Math.round(res.baseOfficialExVat * 1.1);
                  return (
                    <td key={v.id} className="py-2.5 px-4 text-right tabular-nums font-bold">
                      {formatWon(val)}
                    </td>
                  );
                })}
                <td className="py-2.5 px-4" />
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Key Material & Specification Matrix */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-blue-600" />
          <h3 className="text-base font-bold text-slate-900">
            업체별 핵심 자재 · 시공 사양 한눈에 비교
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm border-collapse min-w-[760px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="text-left py-3 px-4 font-semibold w-[160px]">비교 항목</th>
                {VENDORS.map((v) => (
                  <th key={v.id} className="text-left py-3 px-4 font-bold text-slate-900">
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
              {SPEC_ROWS.map((row) => (
                <tr key={row.key} className="border-b border-slate-100 hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-semibold text-slate-700 bg-slate-50/40">
                    {row.label}
                  </td>
                  {VENDORS.map((v) => {
                    const txt = v.keySpecs[row.key];
                    const isMissing =
                      txt.includes('미포함') || txt.includes('0원') || txt.includes('별도');
                    return (
                      <td key={v.id} className="py-3 px-4 text-slate-700 leading-relaxed align-top">
                        <span
                          className={
                            isMissing ? 'text-amber-800 font-medium' : 'text-slate-700'
                          }
                        >
                          {txt}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
