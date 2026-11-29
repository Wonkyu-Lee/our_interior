import React, { useRef } from 'react';
import {
  Building2,
  Download,
  Upload,
  RotateCcw,
  Scale,
  Receipt,
  CheckCircle2,
  Printer,
} from 'lucide-react';
import type { AppUserState } from '../types/quotation';

interface HeaderProps {
  state: AppUserState;
  savedNotice: string | null;
  onToggleEqualScope: () => void;
  onToggleVatPrimary: () => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  onResetAll: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  state,
  savedNotice,
  onToggleEqualScope,
  onToggleVatPrimary,
  onExportJson,
  onImportJson,
  onResetAll,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportJson(file);
      e.target.value = '';
    }
  };

  return (
    <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          {/* Left: Title & Subtitle */}
          <div className="flex items-start sm:items-center gap-3">
            <div className="p-2 rounded-xl bg-blue-500/20 text-blue-300 border border-blue-400/20 shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-base sm:text-lg font-bold tracking-tight text-white">
                  정든마을 우성 6단지 609동 103호 · 인테리어 견적 비교
                </h1>
                {savedNotice && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/20">
                    <CheckCircle2 className="w-3 h-3" />
                    {savedNotice}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                우아 · 우성 · 지노아 · MYHOUSE 4개 업체 공통 포맷 정규화 & 옵션 자동 계산기
              </p>
            </div>
          </div>

          {/* Right: Global Controls */}
          <div className="flex flex-wrap items-center gap-2 no-print">
            {/* Equal Scope Quick Toggle */}
            <button
              type="button"
              onClick={onToggleEqualScope}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer border ${
                state.applyEqualScope
                  ? 'bg-indigo-600 text-white border-indigo-400 shadow-sm shadow-indigo-500/30'
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
              }`}
              title="누락/차이 항목에 예상가를 보정해 동일 조건으로 비교합니다"
            >
              <Scale className="w-3.5 h-3.5" />
              동일 조건 보정: {state.applyEqualScope ? 'ON' : 'OFF'}
            </button>

            {/* VAT Primary Display Toggle */}
            <button
              type="button"
              onClick={onToggleVatPrimary}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer border ${
                state.showVatIncludedPrimary
                  ? 'bg-amber-500/20 text-amber-200 border-amber-400/40'
                  : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
              }`}
              title="기본 표시 금액을 VAT 별도 / VAT 포함 중 선택합니다"
            >
              <Receipt className="w-3.5 h-3.5" />
              {state.showVatIncludedPrimary ? 'VAT 포함 기준' : 'VAT 별도 기준'}
            </button>

            <div className="h-5 w-px bg-slate-700 hidden sm:block mx-0.5" />

            {/* Export / Import / Print / Reset */}
            <button
              type="button"
              onClick={onExportJson}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer"
              title="현재 옵션 선택과 메모를 JSON 파일로 저장 (가족 공유용)"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">내보내기</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer"
              title="저장된 JSON 파일 불러오기"
            >
              <Upload className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">불러오기</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={handleFileChange}
            />

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer"
              title="인쇄 / PDF 저장"
            >
              <Printer className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={onResetAll}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-rose-900/60 hover:text-rose-200 hover:border-rose-700 text-slate-300 border border-slate-700 transition-colors cursor-pointer"
              title="모든 옵션과 설정을 초기값으로 되돌립니다"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
