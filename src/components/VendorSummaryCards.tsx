import React from 'react';
import { AlertTriangle, SlidersHorizontal, TrendingDown, Check } from 'lucide-react';
import { VENDORS } from '../data/vendors';
import type { AppUserState, VendorId } from '../types/quotation';
import type { VendorCalculationResult } from '../utils/calculator';
import { formatManWon, formatSignedWon, formatWon } from '../utils/format';

interface VendorSummaryCardsProps {
  results: Record<VendorId, VendorCalculationResult>;
  state: AppUserState;
  onSelectVendorForOptions: (vendorId: VendorId) => void;
}

export const VendorSummaryCards: React.FC<VendorSummaryCardsProps> = ({
  results,
  state,
  onSelectVendorForOptions,
}) => {
  const showVat = state.showVatIncludedPrimary;

  // Sort to find lowest price
  const ranked = [...VENDORS]
    .map((v) => ({
      id: v.id,
      price: showVat ? results[v.id].finalIncVat : results[v.id].finalExVat,
    }))
    .sort((a, b) => a.price - b.price);

  const minPrice = ranked[0].price;
  const rankMap = Object.fromEntries(ranked.map((r, idx) => [r.id, idx + 1])) as Record<
    VendorId,
    number
  >;

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
      {VENDORS.map((vendor) => {
        const res = results[vendor.id];
        const primaryPrice = showVat ? res.finalIncVat : res.finalExVat;
        const secondaryPrice = showVat ? res.finalExVat : res.finalIncVat;
        const diffFromMin = primaryPrice - minPrice;
        const rank = rankMap[vendor.id];
        const isLowest = rank === 1;

        const zinoaWindowsUnselected =
          vendor.id === 'zinoa' &&
          !state.applyEqualScope &&
          Number(state.optionValues.zinoa?.['zn-opt-windows'] ?? 0) === 0;

        return (
          <div
            key={vendor.id}
            className={`relative bg-white rounded-2xl border transition-all flex flex-col justify-between overflow-hidden ${
              isLowest
                ? 'border-emerald-400 shadow-md shadow-emerald-500/10 ring-1 ring-emerald-400/30'
                : 'border-slate-200 shadow-sm hover:border-slate-300'
            }`}
          >
            {/* Top color accent bar */}
            <div
              className="h-1.5 w-full"
              style={{ backgroundColor: vendor.accentColor }}
            />

            <div className="p-4 flex-1 flex flex-col">
              {/* Vendor header + Rank */}
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <h2 className="font-bold text-slate-900 text-base leading-tight">
                      {vendor.name}
                    </h2>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {vendor.quoteDate} · {vendor.manager}
                  </p>
                </div>

                {isLowest ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 shrink-0">
                    <TrendingDown className="w-3 h-3" />
                    최저가
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600 tabular-nums shrink-0">
                    {rank}위 ({formatManWon(diffFromMin, true)})
                  </span>
                )}
              </div>

              {/* Main Price Display */}
              <div className="mt-3.5 pb-3 border-b border-slate-100">
                <div className="flex items-baseline justify-between gap-1">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    {showVat ? '최종 금액 (VAT 포함)' : '최종 금액 (VAT 별도)'}
                  </span>
                  {state.applyEqualScope && (
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700">
                      동일조건 보정됨
                    </span>
                  )}
                </div>
                <div className="text-2xl font-extrabold text-slate-900 tabular-nums tracking-tight mt-0.5">
                  {formatWon(primaryPrice)}
                </div>
                <div className="text-xs text-slate-500 tabular-nums mt-0.5 flex items-center justify-between">
                  <span>
                    {showVat ? 'VAT 별도(공급가)' : 'VAT 10% 포함 시'}:{' '}
                    <strong className="text-slate-700 font-semibold">
                      {formatWon(secondaryPrice)}
                    </strong>
                  </span>
                </div>
              </div>

              {/* Compact Waterfall */}
              <div className="mt-3 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-500">
                  <span>원견적 공급가</span>
                  <span className="tabular-nums font-medium text-slate-700">
                    {formatWon(res.baseOfficialExVat)}
                  </span>
                </div>

                <div className="flex justify-between text-slate-500">
                  <span>
                    옵션 변동
                    {res.modifiedOptionCount > 0 && (
                      <span className="ml-1 text-[10px] font-semibold text-blue-600">
                        ({res.modifiedOptionCount}건)
                      </span>
                    )}
                  </span>
                  <span
                    className={`tabular-nums font-semibold ${
                      res.optionDeltaTotal > 0
                        ? 'text-rose-600'
                        : res.optionDeltaTotal < 0
                        ? 'text-emerald-600'
                        : 'text-slate-400'
                    }`}
                  >
                    {formatSignedWon(res.optionDeltaTotal)}
                  </span>
                </div>

                {res.excludedItemCount > 0 && (
                  <div className="flex justify-between text-slate-500">
                    <span>
                      기본 항목 제외
                      <span className="ml-1 text-[10px] font-semibold text-emerald-600">
                        ({res.excludedItemCount}건)
                      </span>
                    </span>
                    <span className="tabular-nums font-semibold text-emerald-600">
                      {formatSignedWon(res.excludedItemsDeltaTotal)}
                    </span>
                  </div>
                )}

                {vendor.overheadRule && res.overheadDelta !== 0 && (
                  <div className="flex justify-between text-slate-500">
                    <span>
                      간접비 연동 ({Math.round(vendor.overheadRule.rate * 100)}%)
                    </span>
                    <span
                      className={`tabular-nums font-semibold ${
                        res.overheadDelta > 0 ? 'text-rose-600' : 'text-emerald-600'
                      }`}
                    >
                      {formatSignedWon(res.overheadDelta)}
                    </span>
                  </div>
                )}

                {res.customAdjustmentTotal !== 0 && (
                  <div className="flex justify-between text-slate-500">
                    <span>커스텀 추가/할인</span>
                    <span
                      className={`tabular-nums font-semibold ${
                        res.customAdjustmentTotal > 0
                          ? 'text-rose-600'
                          : 'text-emerald-600'
                      }`}
                    >
                      {formatSignedWon(res.customAdjustmentTotal)}
                    </span>
                  </div>
                )}

                {state.applyEqualScope && (
                  <div className="flex justify-between text-indigo-700 font-medium pt-1 border-t border-dashed border-indigo-100">
                    <span>동일 조건 보정액</span>
                    <span className="tabular-nums font-bold">
                      {formatSignedWon(res.equalScopeTotal)}
                    </span>
                  </div>
                )}
              </div>

              {/* Alerts / Scope badges */}
              <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-wrap gap-1.5">
                {zinoaWindowsUnselected && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200">
                    <AlertTriangle className="w-3 h-3 shrink-0" />
                    창호 0원 미포함 (옵션/보정 필요)
                  </span>
                )}
                {vendor.id === 'wooa' && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                    거실 비확장 · 붙박이장 별도
                  </span>
                )}
                {vendor.id === 'woosung' && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700">
                    <Check className="w-3 h-3" />
                    거실확장 · 붙박이장 · 청소 포함
                  </span>
                )}
                {vendor.id === 'myhouse' && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md bg-orange-50 text-orange-700">
                    거실 비확장 · 청소/허가/붙박이 별도
                  </span>
                )}
                {vendor.id === 'zinoa' && !zinoaWindowsUnselected && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md bg-violet-50 text-violet-700">
                    <Check className="w-3 h-3" />
                    창호 반영됨 · VAT 필수
                  </span>
                )}
              </div>
            </div>

            {/* Footer button */}
            <button
              type="button"
              onClick={() => onSelectVendorForOptions(vendor.id)}
              className="w-full py-2.5 px-4 bg-slate-50 hover:bg-slate-100 border-t border-slate-100 text-xs font-semibold text-slate-700 flex items-center justify-center gap-1.5 transition-colors cursor-pointer no-print"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
              {vendor.shortName} 옵션 설정 ({vendor.options.length}개)
            </button>
          </div>
        );
      })}
    </section>
  );
};
