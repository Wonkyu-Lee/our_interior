import React from 'react';
import { Scale, CheckCircle2, XCircle, AlertCircle, Sparkles, RotateCcw } from 'lucide-react';
import { EQUAL_SCOPE_ITEMS } from '../data/equalScope';
import { VENDORS } from '../data/vendors';
import type { AppUserState, VendorId } from '../types/quotation';
import type { VendorCalculationResult } from '../utils/calculator';
import { formatManWon, formatSignedWon, formatWon } from '../utils/format';

interface EqualScopePanelProps {
  state: AppUserState;
  results: Record<VendorId, VendorCalculationResult>;
  onToggleApplyEqualScope: () => void;
  onToggleScopeTarget: (scopeId: string) => void;
  onChangeScopeEstimate: (scopeId: string, amountWon: number) => void;
  onChangeVendorOverride: (scopeId: string, vendorId: VendorId, amountWon: number | null) => void;
  onApplyPreset: (preset: 'kid_only' | 'both_ext' | 'minimal') => void;
  onResetOverrides: () => void;
}

export const EqualScopePanel: React.FC<EqualScopePanelProps> = ({
  state,
  results,
  onToggleApplyEqualScope,
  onToggleScopeTarget,
  onChangeScopeEstimate,
  onChangeVendorOverride,
  onApplyPreset,
  onResetOverrides,
}) => {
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
                  동일 조건 보정 비교 (사과 대 사과 · Apple-to-Apple)
                </h3>
                <p className="text-xs text-slate-500">
                  창호(지노아 0원), 거실 확장(우성·지노아 포함), 붙박이장, 입주청소, 확장신고 등 업체별 누락·차이 항목을 같은 조건으로 맞춰 실제 총액을 비교합니다.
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
              ① 아이방만 확장 + 필수항목 맞춤 (추천)
            </button>
            <button
              type="button"
              onClick={() => onApplyPreset('both_ext')}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 cursor-pointer"
            >
              ② 거실+아이방 모두 확장 + 풀옵션 맞춤
            </button>
            <button
              type="button"
              onClick={() => onApplyPreset('minimal')}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 cursor-pointer"
            >
              ③ 핵심 누락만 (창호·중문·청소·허가)
            </button>
          </div>

          <button
            type="button"
            onClick={onResetOverrides}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            예상가 기본값 복원
          </button>
        </div>
      </div>

      {/* Main Matrix Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm border-collapse min-w-[920px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-3 px-3 text-center w-[72px] font-semibold">목표 포함</th>
                <th className="py-3 px-3 text-left w-[220px] font-semibold">차이 발생 항목</th>
                <th className="py-3 px-3 text-right w-[135px] font-semibold">
                  미포함 시 예상가
                  <span className="block text-[10px] font-normal text-slate-400">
                    (만원 단위 수정 가능)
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
              {EQUAL_SCOPE_ITEMS.map((item) => {
                const targetOn = Boolean(state.equalScopeEnabled[item.id]);
                const estimateWon =
                  state.equalScopeEstimates[item.id] ?? item.defaultEstimate;
                const estimateMan = Math.round(estimateWon / 10000);

                return (
                  <tr
                    key={item.id}
                    className={`border-b border-slate-100 transition-colors ${
                      targetOn ? 'bg-white' : 'bg-slate-50/50'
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
                      <div className="font-bold text-slate-900">{item.name}</div>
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
                      const override = state.equalScopeVendorOverrides[item.id]?.[v.id];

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
                                    onClick={() => onChangeVendorOverride(item.id, v.id, null)}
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

              {/* Summary Comparison Rows */}
              <tr className="bg-slate-100 border-t-2 border-slate-300 font-semibold text-slate-700">
                <td colSpan={3} className="py-3 px-4">
                  보정 전 합계 (원견적 + 선택 옵션 + 간접비 · VAT 별도)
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
                      <div className="text-base font-extrabold">{formatWon(equalizedExVat)}</div>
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
