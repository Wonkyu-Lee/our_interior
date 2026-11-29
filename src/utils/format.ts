export function formatWon(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '-';
  return `${Math.round(value).toLocaleString('ko-KR')}원`;
}

export function formatNum(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '-';
  return Math.round(value).toLocaleString('ko-KR');
}

export function formatSignedWon(value: number): string {
  const rounded = Math.round(value);
  if (rounded === 0) return '0원';
  const sign = rounded > 0 ? '+' : '-';
  return `${sign}${Math.abs(rounded).toLocaleString('ko-KR')}원`;
}

export function formatManWon(value: number, signed = false): string {
  const man = value / 10000;
  const absMan = Math.abs(man);
  const formatted =
    absMan >= 100
      ? Math.round(absMan).toLocaleString('ko-KR')
      : Number(absMan.toFixed(1)).toLocaleString('ko-KR');
  if (Math.round(value) === 0) return '0만원';
  if (signed) {
    return `${value > 0 ? '+' : '-'}${formatted}만원`;
  }
  return `${value < 0 ? '-' : ''}${formatted}만원`;
}

export function calcVat(exVat: number): number {
  return Math.round(exVat * 0.1);
}

export function calcIncVat(exVat: number): number {
  return Math.round(exVat * 1.1);
}
