import React, { useState } from 'react';
import {
  Search,
  AlertTriangle,
  ClipboardCheck,
  StickyNote,
  Phone,
  FileText,
  Calendar,
  CreditCard,
} from 'lucide-react';
import { CATEGORIES, CATEGORY_MAP } from '../data/categories';
import { VENDORS, VENDOR_MAP } from '../data/vendors';
import type { AppUserState, CategoryId, VendorId } from '../types/quotation';
import type { VendorCalculationResult } from '../utils/calculator';
import { formatNum, formatWon } from '../utils/format';

interface DetailLedgerProps {
  selectedVendorId: VendorId;
  onSelectVendor: (id: VendorId) => void;
  state: AppUserState;
  results: Record<VendorId, VendorCalculationResult>;
  onChangeMemo: (vendorId: VendorId, memo: string) => void;
  onToggleCheckItem: (vendorId: VendorId, idx: number) => void;
}

export const DetailLedger: React.FC<DetailLedgerProps> = ({
  selectedVendorId,
  onSelectVendor,
  state,
  results,
  onChangeMemo,
  onToggleCheckItem,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryId | 'ALL'>('ALL');
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'COST' | 'OPT'>('ALL');

  const vendor = VENDOR_MAP[selectedVendorId];
  const res = results[selectedVendorId];
  const checkedMap = state.checkedItems[selectedVendorId] ?? {};
  const memo = state.vendorMemos[selectedVendorId] ?? '';

  const q = searchQuery.trim().toLowerCase();

  // Group items by normalized category
  const grouped = CATEGORIES.map((cat) => {
    if (categoryFilter !== 'ALL' && cat.id !== categoryFilter) {
      return { cat, items: [], subtotal: 0 };
    }
    const items = vendor.items.filter((it) => {
      if (it.category !== cat.id) return false;
      if (typeFilter === 'COST' && (it.amount === null || it.amount === 0)) return false;
      if (typeFilter === 'OPT' && !it.isOptionalNote) return false;
      if (!q) return true;
      return (
        cat.name +
        ' ' +
        it.originalCategory +
        ' ' +
        it.name +
        ' ' +
        it.spec
      )
        .toLowerCase()
        .includes(q);
    });
    const subtotal = items.reduce((acc, it) => acc + (it.amount ?? 0), 0);
    return { cat, items, subtotal };
  }).filter((g) => g.items.length > 0);

  return (
    <div className="space-y-5">
      {/* Vendor Selector */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {VENDORS.map((v) => {
            const isSelected = v.id === selectedVendorId;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => onSelectVendor(v.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer border ${
                  isSelected
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: v.accentColor }}
                />
                {v.name}
              </button>
            );
          })}
        </div>

        <div className="text-xs text-slate-500 flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <Phone className="w-3.5 h-3.5 text-slate-400" />
            {vendor.manager} ({vendor.phone})
          </span>
          <span className="inline-flex items-center gap-1">
            <FileText className="w-3.5 h-3.5 text-slate-400" />
            {vendor.sourceFile}
          </span>
        </div>
      </div>

      {/* Info + Warnings + Checklist + Memo Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Warnings & Contract Info */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3">
          <div className="flex items-center gap-2 font-bold text-sm text-amber-800">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            주요 주의사항 · 누락 체크
          </div>
          <ul className="space-y-2 text-xs text-slate-700">
            {vendor.warnings.map((w, i) => (
              <li
                key={i}
                className="p-2.5 rounded-lg bg-amber-50/70 border border-amber-100 leading-relaxed"
              >
                {w}
              </li>
            ))}
          </ul>

          <div className="pt-2 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
            <div className="flex items-start gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
              <span>{vendor.schedule ?? vendor.quoteDate}</span>
            </div>
            <div className="flex items-start gap-1.5">
              <CreditCard className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
              <span>{vendor.vatPolicyNote}</span>
            </div>
          </div>

          {vendor.paymentTerms && (
            <div className="pt-2 border-t border-slate-100">
              <div className="text-[11px] font-bold text-slate-500 mb-1.5">정산 비율 안내</div>
              <div className="space-y-1 text-xs">
                {vendor.paymentTerms.map((pt) => (
                  <div key={pt.stage} className="flex justify-between gap-2 text-slate-600">
                    <span className="font-semibold text-slate-800">
                      {pt.stage} ({pt.ratio})
                    </span>
                    <span className="text-[11px] text-slate-500 text-right">{pt.note}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Interactive Checklist */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-sm text-slate-900">
              <ClipboardCheck className="w-4 h-4 text-blue-600" />
              실측 · 상담 확인 체크리스트
            </div>
            <span className="text-[11px] font-semibold text-slate-500">
              {Object.values(checkedMap).filter(Boolean).length} / {vendor.checkItems.length} 완료
            </span>
          </div>
          <div className="space-y-2">
            {vendor.checkItems.map((item, idx) => {
              const checked = Boolean(checkedMap[String(idx)]);
              return (
                <label
                  key={idx}
                  className={`flex items-start gap-2.5 p-2.5 rounded-lg border cursor-pointer transition-colors text-xs leading-relaxed ${
                    checked
                      ? 'bg-emerald-50/50 border-emerald-200 text-slate-400 line-through'
                      : 'bg-slate-50/70 border-slate-200 text-slate-700 hover:bg-slate-100/70'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleCheckItem(selectedVendorId, idx)}
                    className="mt-0.5 rounded border-slate-300 text-emerald-600"
                  />
                  <span>{item}</span>
                </label>
              );
            })}
          </div>
        </div>

        {/* Free-form Vendor Memo */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-col space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-sm text-slate-900">
              <StickyNote className="w-4 h-4 text-amber-500" />
              {vendor.shortName} 상담 메모 (자동 저장)
            </div>
            <span className="text-[11px] text-slate-400">JSON 공유에 포함됨</span>
          </div>
          <textarea
            value={memo}
            onChange={(e) => onChangeMemo(selectedVendorId, e.target.value)}
            placeholder={`${vendor.name} 상담 느낌, 협상 조건, 담당자 소통 태도, A/S 조건, 추가 확인 사항 등을 자유롭게 적어두세요.`}
            className="flex-1 min-h-[210px] w-full p-3 text-xs sm:text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 leading-relaxed resize-y"
          />
        </div>
      </div>

      {/* Normalized Full Line-Item Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h3 className="font-bold text-base text-slate-900">
              {vendor.name} 공통 포맷 상세 견적 내역 ({vendor.items.length}개 항목)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              원견적 항목 합계 {formatWon(vendor.lineItemSum)}
              {vendor.roundingAdjustment !== 0 &&
                ` (절사 ${formatNum(vendor.roundingAdjustment)}원 → 공식 공급가 ${formatWon(
                  vendor.officialTotalExVat
                )})`}
              {' · '}현재 옵션 반영 시 {formatWon(res.quoteWithOptionsExVat)}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="항목, 자재명, 원공정 검색..."
                className="w-full pl-9 pr-3 py-1.5 text-xs sm:text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as CategoryId | 'ALL')}
              className="px-2.5 py-1.5 text-xs sm:text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value="ALL">전체 12개 공통 공정</option>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.order}. {c.name}
                </option>
              ))}
            </select>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as 'ALL' | 'COST' | 'OPT')}
              className="px-2.5 py-1.5 text-xs sm:text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value="ALL">전체 항목</option>
              <option value="COST">금액 산정 항목만</option>
              <option value="OPT">0원 옵션·확인 항목만</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm border-collapse min-w-[820px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-2.5 px-3 text-left font-semibold w-[130px]">원견적 분류</th>
                <th className="py-2.5 px-3 text-left font-semibold w-[180px]">세부 항목</th>
                <th className="py-2.5 px-3 text-left font-semibold">시공 내용 및 자재 사양</th>
                <th className="py-2.5 px-3 text-center font-semibold w-[60px]">단위</th>
                <th className="py-2.5 px-3 text-right font-semibold w-[60px]">수량</th>
                <th className="py-2.5 px-3 text-right font-semibold w-[95px]">단가</th>
                <th className="py-2.5 px-3 text-right font-semibold w-[110px]">원견적 금액</th>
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
                grouped.map(({ cat, items, subtotal }) => (
                  <React.Fragment key={cat.id}>
                    <tr className="bg-slate-100/90 border-y border-slate-200">
                      <td colSpan={6} className="py-2 px-3 font-bold text-slate-900">
                        {cat.order}. {cat.name}
                        <span className="ml-2 text-[11px] font-normal text-slate-500">
                          ({items.length}건)
                        </span>
                      </td>
                      <td className="py-2 px-3 text-right font-extrabold tabular-nums text-slate-900">
                        {formatNum(subtotal)}원
                      </td>
                    </tr>
                    {items.map((it) => (
                      <tr
                        key={it.id}
                        className={`border-b border-slate-100 hover:bg-slate-50/70 ${
                          it.isOptionalNote ? 'bg-amber-50/50' : ''
                        }`}
                      >
                        <td className="py-2.5 px-3 text-[11px] text-slate-500">
                          {it.originalCategory}
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-slate-900">
                          {it.name}
                        </td>
                        <td className="py-2.5 px-3 text-slate-700 leading-relaxed">
                          {it.isOptionalNote && (
                            <span className="inline-block mr-1.5 px-1.5 py-0.5 text-[10px] font-bold rounded bg-amber-200/80 text-amber-900">
                              옵션/확인
                            </span>
                          )}
                          {it.isOverhead && (
                            <span className="inline-block mr-1.5 px-1.5 py-0.5 text-[10px] font-bold rounded bg-violet-100 text-violet-800">
                              비율 연동
                            </span>
                          )}
                          {it.spec}
                        </td>
                        <td className="py-2.5 px-3 text-center text-slate-500">
                          {it.unit ?? '-'}
                        </td>
                        <td className="py-2.5 px-3 text-right tabular-nums text-slate-600">
                          {it.qty !== null && it.qty !== undefined ? it.qty : '-'}
                        </td>
                        <td className="py-2.5 px-3 text-right tabular-nums text-slate-600">
                          {formatNum(it.unitPrice)}
                        </td>
                        <td className="py-2.5 px-3 text-right tabular-nums font-bold text-slate-900">
                          {it.amount !== null ? `${formatNum(it.amount)}원` : '-'}
                        </td>
                      </tr>
                    ))}
                  </React.Fragment>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer note about category mapping */}
        <div className="p-3 bg-slate-50 border-t border-slate-200 text-[11px] text-slate-500 flex flex-wrap justify-between gap-2">
          <span>
            ※ 모든 항목은 4개 업체 비교를 위해 12개 공통 대공정({Object.keys(CATEGORY_MAP).length}개)으로 재분류되었으며, 좌측 열에서 각 업체의 원본 분류명을 확인할 수 있습니다.
          </span>
          <span className="font-semibold text-slate-700">
            원견적 합계: {formatWon(vendor.officialTotalExVat)} (VAT 별도)
          </span>
        </div>
      </div>
    </div>
  );
};
