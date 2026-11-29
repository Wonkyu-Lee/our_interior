import React, { useState } from 'react';
import {
  SlidersHorizontal,
  RotateCcw,
  Percent,
  Plus,
  Trash2,
  Minus,
  Check,
  Receipt,
  Sparkles,
} from 'lucide-react';
import { CATEGORY_MAP } from '../data/categories';
import { VENDORS, VENDOR_MAP } from '../data/vendors';
import type { AppUserState, VendorId, VendorOption } from '../types/quotation';
import type { VendorCalculationResult } from '../utils/calculator';
import { formatManWon, formatSignedWon, formatWon } from '../utils/format';

interface OptionSimulatorProps {
  selectedVendorId: VendorId;
  onSelectVendor: (id: VendorId) => void;
  state: AppUserState;
  results: Record<VendorId, VendorCalculationResult>;
  onChangeOption: (vendorId: VendorId, optionId: string, value: boolean | string | number) => void;
  onResetVendorOptions: (vendorId: VendorId) => void;
  onToggleLinkOverhead: () => void;
  onAddCustomAdjustment: (vendorId: VendorId, name: string, amount: number) => void;
  onToggleCustomAdjustment: (vendorId: VendorId, adjId: string) => void;
  onRemoveCustomAdjustment: (vendorId: VendorId, adjId: string) => void;
}

const TAG_STYLES: Record<string, string> = {
  '제시 옵션': 'bg-blue-50 text-blue-700 border-blue-200',
  '자재 등급 선택': 'bg-violet-50 text-violet-700 border-violet-200',
  '수량 옵션': 'bg-cyan-50 text-cyan-700 border-cyan-200',
  '포함 항목 조정': 'bg-slate-100 text-slate-700 border-slate-200',
  '페이백 이벤트': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  '확인 필요': 'bg-amber-50 text-amber-800 border-amber-200',
};

export const OptionSimulator: React.FC<OptionSimulatorProps> = ({
  selectedVendorId,
  onSelectVendor,
  state,
  results,
  onChangeOption,
  onResetVendorOptions,
  onToggleLinkOverhead,
  onAddCustomAdjustment,
  onToggleCustomAdjustment,
  onRemoveCustomAdjustment,
}) => {
  const [customName, setCustomName] = useState('');
  const [customAmountMan, setCustomAmountMan] = useState('');

  const vendor = VENDOR_MAP[selectedVendorId];
  const res = results[selectedVendorId];
  const customs = state.customAdjustments[selectedVendorId] ?? [];

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customName.trim();
    const manVal = Number(customAmountMan);
    if (!trimmed || Number.isNaN(manVal) || manVal === 0) return;
    onAddCustomAdjustment(selectedVendorId, trimmed, Math.round(manVal * 10000));
    setCustomName('');
    setCustomAmountMan('');
  };

  const renderOptionControl = (opt: VendorOption) => {
    const detail = res.optionDetails.find((d) => d.option.id === opt.id)!;
    const cat = CATEGORY_MAP[opt.category];

    return (
      <div
        key={opt.id}
        className={`rounded-xl border p-4 transition-all ${
          detail.isChangedFromDefault
            ? 'border-blue-300 bg-blue-50/30 shadow-sm'
            : 'border-slate-200 bg-white hover:border-slate-300'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                  TAG_STYLES[opt.tag] ?? 'bg-slate-100 text-slate-700 border-slate-200'
                }`}
              >
                {opt.tag}
              </span>
              <span className="text-[11px] font-medium text-slate-400">
                {cat.shortName}
              </span>
              {opt.affectsOverhead && vendor.overheadRule && state.linkOverhead && (
                <span className="text-[10px] font-medium text-violet-600 bg-violet-50 px-1.5 py-0.5 rounded">
                  간접비 +{Math.round(vendor.overheadRule.rate * 100)}% 연동
                </span>
              )}
            </div>
            <h4 className="font-bold text-slate-900 text-sm">{opt.name}</h4>
            <p className="text-xs text-slate-500 leading-relaxed">{opt.description}</p>
          </div>

          <div className="text-left sm:text-right shrink-0">
            <div
              className={`text-sm font-extrabold tabular-nums ${
                detail.delta > 0
                  ? 'text-rose-600'
                  : detail.delta < 0
                  ? 'text-emerald-600'
                  : 'text-slate-400'
              }`}
            >
              {detail.delta === 0 ? '변동 없음' : formatSignedWon(detail.delta)}
            </div>
            {detail.delta !== 0 &&
              opt.affectsOverhead &&
              vendor.overheadRule &&
              state.linkOverhead && (
                <div className="text-[11px] text-slate-500 tabular-nums">
                  간접비 포함{' '}
                  {formatSignedWon(Math.round(detail.delta * (1 + vendor.overheadRule.rate)))}
                </div>
              )}
          </div>
        </div>

        {/* Control body by kind */}
        <div className="mt-3 pt-3 border-t border-slate-100">
          {opt.kind === 'toggle' && (
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-slate-600">
                {opt.includedByDefault
                  ? `원견적 기본 포함 (${formatWon(opt.amount)})`
                  : `원견적 미포함 (적용 시 ${formatSignedWon(opt.amount)})`}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={Boolean(detail.currentValue)}
                onClick={() =>
                  onChangeOption(selectedVendorId, opt.id, !Boolean(detail.currentValue))
                }
                className={`relative inline-flex h-7 w-14 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                  Boolean(detail.currentValue) ? 'bg-blue-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                    Boolean(detail.currentValue) ? 'translate-x-8' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          )}

          {opt.kind === 'choice' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {opt.choices.map((ch) => {
                const isSelected = String(detail.currentValue) === ch.id;
                const defaultChoice = opt.choices.find(
                  (c) => c.id === opt.defaultChoiceId
                )!;
                const diffFromDefault = ch.amount - defaultChoice.amount;

                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => onChangeOption(selectedVendorId, opt.id, ch.id)}
                    className={`text-left p-2.5 rounded-lg border transition-all cursor-pointer ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/70 ring-1 ring-blue-600/30'
                        : 'border-slate-200 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1.5">
                      <span
                        className={`text-xs font-bold leading-snug ${
                          isSelected ? 'text-blue-900' : 'text-slate-800'
                        }`}
                      >
                        {ch.label}
                      </span>
                      {isSelected && (
                        <Check className="w-4 h-4 text-blue-600 shrink-0" />
                      )}
                    </div>
                    {ch.detail && (
                      <div className="text-[11px] text-slate-500 mt-1">{ch.detail}</div>
                    )}
                    <div className="text-[11px] font-semibold tabular-nums mt-1.5 text-slate-700">
                      {diffFromDefault === 0
                        ? '기본가 (변동 0원)'
                        : `기본 대비 ${formatSignedWon(diffFromDefault)}`}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {opt.kind === 'quantity' && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onChangeOption(
                      selectedVendorId,
                      opt.id,
                      Math.max(opt.minQty, Number(detail.currentValue) - (opt.step ?? 1))
                    )
                  }
                  className="w-8 h-8 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 flex items-center justify-center cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min={opt.minQty}
                    max={opt.maxQty}
                    value={Number(detail.currentValue)}
                    onChange={(e) => {
                      const n = Math.max(
                        opt.minQty,
                        Math.min(opt.maxQty, Number(e.target.value) || 0)
                      );
                      onChangeOption(selectedVendorId, opt.id, n);
                    }}
                    className="w-16 text-center py-1 px-2 border border-slate-300 rounded-lg text-sm font-bold tabular-nums bg-white"
                  />
                  <span className="text-xs font-semibold text-slate-600">{opt.unit}</span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onChangeOption(
                      selectedVendorId,
                      opt.id,
                      Math.min(opt.maxQty, Number(detail.currentValue) + (opt.step ?? 1))
                    )
                  }
                  className="w-8 h-8 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 flex items-center justify-center cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
                <span className="text-xs text-slate-500 ml-1 tabular-nums">
                  (단가 {formatWon(opt.unitPrice)}/{opt.unit})
                </span>
              </div>

              {opt.presets && (
                <div className="flex flex-wrap gap-1.5">
                  {opt.presets.map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => onChangeOption(selectedVendorId, opt.id, p.value)}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                        Number(detail.currentValue) === p.value
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Top Vendor Sub-tabs + Overhead Link Toggle */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {VENDORS.map((v) => {
            const vRes = results[v.id];
            const isSelected = v.id === selectedVendorId;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => onSelectVendor(v.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer border ${
                  isSelected
                    ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: v.accentColor }}
                />
                {v.shortName}
                <span
                  className={`text-[11px] px-1.5 py-0.5 rounded-full tabular-nums ${
                    isSelected
                      ? 'bg-white/20 text-white'
                      : vRes.modifiedOptionCount > 0
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {vRes.modifiedOptionCount > 0
                    ? `${vRes.modifiedOptionCount}건 변경`
                    : `${v.options.length}개`}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleLinkOverhead}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
              state.linkOverhead
                ? 'bg-violet-50 text-violet-800 border-violet-300'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
            title="지노아(일반경비·보험·현장관리·이윤 19%) 및 우아(공과잡비 4%)에서 옵션 변경 시 간접비도 자동 비례 계산합니다"
          >
            <Percent className="w-3.5 h-3.5" />
            간접비 자동 연동 (지노아 19%·우아 4%): {state.linkOverhead ? 'ON' : 'OFF'}
          </button>

          <button
            type="button"
            onClick={() => onResetVendorOptions(selectedVendorId)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {vendor.shortName} 옵션 초기화
          </button>
        </div>
      </div>

      {/* Main 2-column layout: Options list (left) + Live Receipt (right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-blue-600" />
              {vendor.name} 제시 옵션 & 항목 조정 ({vendor.options.length}건)
            </h3>
          </div>

          {vendor.options.map((opt) => renderOptionControl(opt))}

          {/* Custom User Adjustments (Negotiation Discount / Extra Work) */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <h4 className="font-bold text-sm text-slate-900">
                커스텀 항목 추가 (협상 할인 / 실측 추가 시공)
              </h4>
            </div>
            <p className="text-xs text-slate-500">
              상담 중 협의된 할인 금액(음수, 예: -100)이나 추가 시공비(양수, 예: 50)를 만원 단위로 입력해 시뮬레이션할 수 있습니다.
            </p>

            <form onSubmit={handleAddCustom} className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="항목명 (예: 계약 할인, 안방 창고 단열 추가)"
                className="flex-1 px-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  step="1"
                  value={customAmountMan}
                  onChange={(e) => setCustomAmountMan(e.target.value)}
                  placeholder="금액 (만원)"
                  className="w-28 px-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-lg text-right tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-xs font-semibold text-slate-500 shrink-0">만원</span>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg cursor-pointer shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  추가
                </button>
              </div>
            </form>

            {customs.length > 0 && (
              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                {customs.map((adj) => (
                  <div
                    key={adj.id}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                  >
                    <label className="flex items-center gap-2 cursor-pointer flex-1">
                      <input
                        type="checkbox"
                        checked={adj.enabled}
                        onChange={() => onToggleCustomAdjustment(selectedVendorId, adj.id)}
                        className="rounded border-slate-300 text-blue-600"
                      />
                      <span
                        className={`font-semibold ${
                          adj.enabled ? 'text-slate-800' : 'line-through text-slate-400'
                        }`}
                      >
                        {adj.name}
                      </span>
                    </label>
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-bold tabular-nums ${
                          adj.amount > 0 ? 'text-rose-600' : 'text-emerald-600'
                        }`}
                      >
                        {formatSignedWon(adj.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onRemoveCustomAdjustment(selectedVendorId, adj.id)}
                        className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sticky Live Calculation Receipt */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden lg:sticky lg:top-24">
          <div
            className="px-4 py-3.5 text-white flex items-center justify-between"
            style={{ backgroundColor: vendor.accentColor }}
          >
            <div className="flex items-center gap-2">
              <Receipt className="w-4 h-4" />
              <span className="font-bold text-sm">{vendor.name} 실시간 계산서</span>
            </div>
            <span className="text-[11px] bg-white/20 px-2 py-0.5 rounded-full font-semibold">
              {res.modifiedOptionCount}건 변경
            </span>
          </div>

          <div className="p-4 space-y-3 text-xs">
            <div className="flex justify-between items-center pb-2.5 border-b border-slate-100">
              <span className="text-slate-600 font-medium">원견적 공식 공급가</span>
              <span className="font-bold text-slate-900 tabular-nums text-sm">
                {formatWon(res.baseOfficialExVat)}
              </span>
            </div>

            {/* Changed options list */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                선택/변경된 옵션 내역
              </div>
              {res.optionDetails.filter((d) => d.isChangedFromDefault).length === 0 ? (
                <p className="text-slate-400 py-1">원견적 기본 구성 그대로입니다.</p>
              ) : (
                res.optionDetails
                  .filter((d) => d.isChangedFromDefault)
                  .map((d) => (
                    <div key={d.option.id} className="flex justify-between gap-2 py-0.5">
                      <span className="text-slate-700 leading-snug">
                        {d.option.name}
                        <span className="block text-[10px] text-slate-400">
                          → {d.displaySelection}
                        </span>
                      </span>
                      <span
                        className={`font-bold tabular-nums shrink-0 ${
                          d.delta > 0 ? 'text-rose-600' : 'text-emerald-600'
                        }`}
                      >
                        {formatSignedWon(d.delta)}
                      </span>
                    </div>
                  ))
              )}
            </div>

            {/* Overhead auto-scaling breakdown */}
            {vendor.overheadRule && (
              <div className="pt-2.5 border-t border-slate-100 space-y-1">
                <div className="flex justify-between items-center">
                  <span className="text-slate-600 font-medium">
                    {vendor.overheadRule.label}
                  </span>
                  <span
                    className={`font-bold tabular-nums ${
                      res.overheadDelta > 0
                        ? 'text-rose-600'
                        : res.overheadDelta < 0
                        ? 'text-emerald-600'
                        : 'text-slate-400'
                    }`}
                  >
                    {state.linkOverhead ? formatSignedWon(res.overheadDelta) : '미연동 (0원)'}
                  </span>
                </div>
                {state.linkOverhead && res.overheadDelta !== 0 && (
                  <div className="pl-2 space-y-0.5 text-[11px] text-slate-400">
                    {vendor.overheadRule.breakdown.map((b) => (
                      <div key={b.name} className="flex justify-between">
                        <span>
                          · {b.name} ({Math.round(b.rate * 100)}%)
                        </span>
                        <span className="tabular-nums">
                          {formatSignedWon(Math.round(res.overheadEligibleDelta * b.rate))}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Custom adjustments */}
            {res.customAdjustmentTotal !== 0 && (
              <div className="pt-2 border-t border-slate-100 flex justify-between">
                <span className="text-slate-600 font-medium">커스텀 추가/할인</span>
                <span
                  className={`font-bold tabular-nums ${
                    res.customAdjustmentTotal > 0 ? 'text-rose-600' : 'text-emerald-600'
                  }`}
                >
                  {formatSignedWon(res.customAdjustmentTotal)}
                </span>
              </div>
            )}

            {/* Equal scope */}
            {state.applyEqualScope && (
              <div className="pt-2 border-t border-dashed border-indigo-200 flex justify-between text-indigo-700 font-semibold">
                <span>동일 조건 보정액</span>
                <span className="tabular-nums">{formatSignedWon(res.equalScopeTotal)}</span>
              </div>
            )}

            {/* Final totals */}
            <div className="pt-3 border-t-2 border-slate-200 space-y-2">
              <div className="flex justify-between items-baseline">
                <span className="font-bold text-slate-900 text-sm">최종 공급가 (VAT 별도)</span>
                <span className="font-extrabold text-slate-900 text-lg tabular-nums">
                  {formatWon(res.finalExVat)}
                </span>
              </div>
              <div className="flex justify-between items-center text-slate-500">
                <span>부가세 (VAT 10%)</span>
                <span className="tabular-nums font-medium">{formatWon(res.finalVat)}</span>
              </div>
              <div className="flex justify-between items-baseline bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                <span className="font-bold text-slate-700">VAT 포함 총액</span>
                <span className="font-extrabold text-blue-700 text-base tabular-nums">
                  {formatWon(res.finalIncVat)}
                </span>
              </div>
              <div className="text-[11px] text-slate-500 text-right">
                원견적 대비{' '}
                <strong
                  className={
                    res.finalExVat - res.baseOfficialExVat > 0
                      ? 'text-rose-600'
                      : 'text-emerald-600'
                  }
                >
                  {formatManWon(res.finalExVat - res.baseOfficialExVat, true)}
                </strong>{' '}
                (VAT 별도 기준)
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
