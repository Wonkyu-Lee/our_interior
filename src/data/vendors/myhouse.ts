import type { VendorQuotation } from '../../types/quotation';

export const myhouseQuotation: VendorQuotation = {
  id: 'myhouse',
  name: 'MYHOUSE 프리미엄 인테리어',
  shortName: 'MYHOUSE',
  accentColor: '#ea580c',
  badgeBg: 'bg-orange-50',
  badgeText: 'text-orange-700',
  borderAccent: 'border-orange-500',
  quoteDate: '2026-11-13 (EST-00430)',
  sourceFile: 'MYHOUSE_본견적_이원규님_20261113.pdf',
  manager: 'MYHOUSE 담당자',
  phone: '0507-1331-9635',
  address: 'myhouse_interior@naver.com',
  schedule: '현장 실측 전 본견적 (실측 후 확정)',
  officialTotalExVat: 54300000,
  lineItemSum: 54301000,
  roundingAdjustment: -1000,
  vatPolicyNote: 'VAT 별도 (카드 결제 및 현금영수증 요청 시 10% 추가 → 59,730,000원)',
  categoryNotes: {
    tile: '현관·주방·베란다·세탁실 타일만 표기 (욕실 타일은 욕실 항목에 합산됨)',
    bathroom: '공용(380만·600각)·안방(350만·300×600) 대림바스+타일 통합 견적',
    furniture: '싱크대·신발장만 포함 (냉장고장·붙박이장·창고장 별도 확인 필요)',
  },
  keySpecs: {
    livingRoomExt: '미포함 (방 확장만 포함)',
    kidRoomExt: '포함 (방 확장 280만원: 난방·단열·이중창)',
    windows: 'KCC 뉴프라임 (외부 26mm / 내부 22·24mm, 850만)',
    flooring: '동화 나투스진 그란데 (27평 × 13.8만 = 372.6만)',
    wallpaper: 'LX 베스트 실크벽지 (80평)',
    bathrooms: '대림바스 (공용 600×600 380만 + 파티션 27만 / 안방 300×600 350만)',
    kitchen: '싱크대 5m(325만) + 상판 5m + 백조 SQSR780 + 수전 (냉장고장·후드 확인 필요)',
    storage: '신발장 1조 포함 / 붙박이장·시스템장·창고장 미포함',
    doors: '문틀/문짝 5조 + 터닝도어 1식 + 중문(ㄱ파티션, 145만)',
    lighting: '다운라이트·방등 예산 120만 + 분전함 + 인덕션 배선 (실링팬 고객 구매)',
  },
  items: [
    // 철거
    { id: 'mh-1', category: 'demolition', originalCategory: '철거', name: '공용욕실 철거', spec: '공용욕실 전체 철거', unit: '개소', qty: 1, unitPrice: 1050000, amount: 1050000 },
    { id: 'mh-2', category: 'demolition', originalCategory: '철거', name: '안방욕실 철거', spec: '안방욕실 전체 철거', unit: '개소', qty: 1, unitPrice: 950000, amount: 950000 },
    { id: 'mh-3', category: 'demolition', originalCategory: '철거', name: '샷시 철거', spec: '기존 창호/샷시 철거', unit: '식', qty: 1, unitPrice: 350000, amount: 350000 },
    { id: 'mh-4', category: 'demolition', originalCategory: '철거', name: '도어 철거', spec: '기존 방문/문틀 6개 철거', unit: 'EA', qty: 6, unitPrice: 45000, amount: 270000 },
    { id: 'mh-5', category: 'demolition', originalCategory: '철거', name: '폐기물 처리', spec: '공사 폐기물 처리 (2회)', unit: '회', qty: 2, unitPrice: 300000, amount: 600000 },
    { id: 'mh-6', category: 'demolition', originalCategory: '철거', name: '걸레받이·몰딩·부착물 철거마감', spec: '기존 몰딩 및 기타 부착물 철거', unit: '식', qty: 1, unitPrice: 350000, amount: 350000 },
    { id: 'mh-7', category: 'demolition', originalCategory: '철거', name: '씽크대 및 신발장 철거', spec: '기존 주방·현관 가구 철거', unit: '식', qty: 1, unitPrice: 250000, amount: 250000 },

    // 설비 / 확장
    { id: 'mh-8', category: 'plumbing_ext', originalCategory: '설비', name: '세탁실 수도·배관 이전/교체', spec: '세탁실 수도 및 배관 이동', unit: '식', qty: 1, unitPrice: 450000, amount: 450000 },
    { id: 'mh-9', category: 'plumbing_ext', originalCategory: '설비', name: '욕실 2차 도막방수', spec: '2차 도막방수 (2개소)', unit: '개소', qty: 2, unitPrice: 150000, amount: 300000 },
    { id: 'mh-10', category: 'plumbing_ext', originalCategory: '설비', name: '우수관 속 배관 공사', spec: '현장상황 보고 교체여부 결정', unit: '식', qty: 1, unitPrice: 450000, amount: 450000 },
    { id: 'mh-11', category: 'plumbing_ext', originalCategory: '확장', name: '방 확장 공사', spec: '난방 연장, 단열 및 이중창 포함', unit: '식', qty: 1, unitPrice: 2800000, amount: 2800000 },

    // 도배
    { id: 'mh-12', category: 'wallpaper', originalCategory: '도배', name: '실크벽지 (LX 베스트)', spec: 'LX 베스트 실크벽지', unit: '평', qty: 80, unitPrice: 13500, amount: 1080000 },
    { id: 'mh-13', category: 'wallpaper', originalCategory: '도배', name: '도배 부자재', spec: '부자재 일체', unit: '평', qty: 80, unitPrice: 3500, amount: 280000 },
    { id: 'mh-14', category: 'wallpaper', originalCategory: '도배', name: '퍼티 및 기초작업', spec: '바탕면 퍼티 및 기초', unit: '품', qty: 1, unitPrice: 300000, amount: 300000 },
    { id: 'mh-15', category: 'wallpaper', originalCategory: '도배', name: '확장부 도배 공사', spec: '확장 공간 추가 도배', unit: '식', qty: 1, unitPrice: 150000, amount: 150000 },
    { id: 'mh-16', category: 'wallpaper', originalCategory: '도배', name: '도배 기능공', spec: '도배 시공 인건비', unit: 'M/D', qty: 5, unitPrice: 350000, amount: 1750000 },

    // 바닥
    { id: 'mh-17', category: 'flooring', originalCategory: '바닥', name: '강마루 시공', spec: '동화 나투스진 그란데 (10~15% 로스 포함)', unit: '평', qty: 27, unitPrice: 138000, amount: 3726000 },

    // 목공
    { id: 'mh-18', category: 'carpentry_door', originalCategory: '목공', name: '천장 몰딩', spec: '몰딩 35 EA', unit: 'EA', qty: 35, unitPrice: 7500, amount: 262500 },
    { id: 'mh-19', category: 'carpentry_door', originalCategory: '목공', name: '걸레받이', spec: '걸레받이 35 EA', unit: 'EA', qty: 35, unitPrice: 7500, amount: 262500 },
    { id: 'mh-20', category: 'carpentry_door', originalCategory: '목공', name: '세탁실 외벽 단열공사', spec: '22T 이보드 단열', unit: '식', qty: 1, unitPrice: 500000, amount: 500000 },
    { id: 'mh-21', category: 'carpentry_door', originalCategory: '목공', name: '안방 창고장 단열공사', spec: '22T 이보드 단열', unit: '식', qty: 1, unitPrice: 250000, amount: 250000 },
    { id: 'mh-22', category: 'carpentry_door', originalCategory: '목공', name: '안방 시스템장 분리 가벽', spec: '안방 시스템장 분리 가벽공사', unit: '㎡', qty: 3, unitPrice: 140000, amount: 420000 },
    { id: 'mh-23', category: 'carpentry_door', originalCategory: '목공', name: '거실 실링팬 보강공사', spec: '실링팬은 고객님 직접 구매 (보강 목공만 포함)', unit: '식', qty: 1, unitPrice: 150000, amount: 150000 },
    { id: 'mh-24', category: 'carpentry_door', originalCategory: '목공', name: '기타 마감 작업', spec: '목공 기타 마감', unit: '식', qty: 1, unitPrice: 350000, amount: 350000 },
    { id: 'mh-25', category: 'carpentry_door', originalCategory: '목공', name: '목공 부자재', spec: '타카 및 본드 기타 소모품', unit: '식', qty: 1, unitPrice: 250000, amount: 250000 },
    { id: 'mh-26', category: 'carpentry_door', originalCategory: '목공', name: '목공 기능공', spec: '목공 인건비', unit: 'M/D', qty: 3, unitPrice: 380000, amount: 1140000 },

    // 도어
    { id: 'mh-27', category: 'carpentry_door', originalCategory: '도어', name: '터닝도어', spec: '발코니 터닝도어', unit: '식', qty: 1, unitPrice: 700000, amount: 700000 },
    { id: 'mh-28', category: 'carpentry_door', originalCategory: '도어', name: '문틀 / 문짝', spec: '방문·욕실문 5조', unit: '조', qty: 5, unitPrice: 450000, amount: 2250000 },
    { id: 'mh-29', category: 'carpentry_door', originalCategory: '도어', name: '손잡이 / 경첩', spec: '도어 하드웨어 5조', unit: '조', qty: 5, unitPrice: 35000, amount: 175000 },
    { id: 'mh-30', category: 'carpentry_door', originalCategory: '도어', name: '현관 중문 (ㄱ 파티션 포함)', spec: '중문 + ㄱ 파티션', unit: '식', qty: 1, unitPrice: 1450000, amount: 1450000 },
    { id: 'mh-31', category: 'carpentry_door', originalCategory: '도어', name: '도어 기능공', spec: '도어 설치 인건비', unit: 'M/D', qty: 2, unitPrice: 380000, amount: 760000 },

    // 씽크/가구
    { id: 'mh-32', category: 'furniture', originalCategory: '씽크/가구', name: '싱크볼 / 개수대', spec: '백조 SQSR780 기본 사각볼', unit: 'EA', qty: 1, unitPrice: 350000, amount: 350000 },
    { id: 'mh-33', category: 'furniture', originalCategory: '씽크/가구', name: '싱크대 상판', spec: '상판 5m', unit: 'm', qty: 5, unitPrice: 55000, amount: 275000 },
    { id: 'mh-34', category: 'furniture', originalCategory: '씽크/가구', name: '싱크대', spec: '평면도 기준 5m (홈바·구조 변경 시 비용 발생)', unit: 'm', qty: 5, unitPrice: 650000, amount: 3250000 },
    { id: 'mh-35', category: 'furniture', originalCategory: '씽크/가구', name: '주방 수전', spec: '싱크 수전', unit: 'EA', qty: 1, unitPrice: 150000, amount: 150000 },
    { id: 'mh-36', category: 'furniture', originalCategory: '씽크/가구', name: '신발장', spec: '현관 신발장 1조', unit: '조', qty: 1, unitPrice: 780000, amount: 780000 },

    // 욕실
    { id: 'mh-37', category: 'bathroom', originalCategory: '욕실', name: '공용 욕실 전체 (타일 통합)', spec: '대림바스, 600×600 타일 포함', unit: '식', qty: 1, unitPrice: 3800000, amount: 3800000 },
    { id: 'mh-38', category: 'bathroom', originalCategory: '욕실', name: '안방 욕실 전체 (타일 통합)', spec: '대림바스, 300×300 / 300×600 타일 포함', unit: '식', qty: 1, unitPrice: 3500000, amount: 3500000 },
    { id: 'mh-39', category: 'bathroom', originalCategory: '욕실', name: '샤워 파티션', spec: '욕실 샤워 파티션', unit: 'EA', qty: 1, unitPrice: 270000, amount: 270000 },

    // 타일
    { id: 'mh-40', category: 'tile', originalCategory: '타일', name: '현관 타일', spec: '현관 바닥 타일', unit: '평', qty: 1, unitPrice: 300000, amount: 300000 },
    { id: 'mh-41', category: 'tile', originalCategory: '타일', name: '주방 타일', spec: '주방 벽 타일', unit: '평', qty: 2, unitPrice: 275000, amount: 550000 },
    { id: 'mh-42', category: 'tile', originalCategory: '타일', name: '타일 부자재', spec: '타일 시공 부자재 일체', unit: '식', qty: 1, unitPrice: 350000, amount: 350000 },
    { id: 'mh-43', category: 'tile', originalCategory: '타일', name: '앞베란다 타일', spec: '앞베란다 바닥 타일', unit: '식', qty: 1, unitPrice: 850000, amount: 850000 },
    { id: 'mh-44', category: 'tile', originalCategory: '타일', name: '세탁실 타일', spec: '세탁실 바닥 타일', unit: '식', qty: 1, unitPrice: 550000, amount: 550000 },

    // 필름/도장
    { id: 'mh-45', category: 'film_paint', originalCategory: '필름/도장', name: '탄성코트', spec: '발코니 3개소 탄성코트', unit: '개소', qty: 3, unitPrice: 330000, amount: 990000 },
    { id: 'mh-46', category: 'film_paint', originalCategory: '필름/도장', name: '현관문 필름작업', spec: '현관 방화문 필름 리폼', unit: '식', qty: 1, unitPrice: 250000, amount: 250000 },
    { id: 'mh-47', category: 'film_paint', originalCategory: '필름/도장', name: '목공 후 기타 필름 마감', spec: '목공 작업 후 기타 필름 마감 작업', unit: '식', qty: 1, unitPrice: 450000, amount: 450000 },

    // 전기/조명
    { id: 'mh-48', category: 'electrical', originalCategory: '전기/조명', name: '인덕션 전기 배선 공사', spec: '인덕션 단독 배선', unit: '식', qty: 1, unitPrice: 350000, amount: 350000 },
    { id: 'mh-49', category: 'electrical', originalCategory: '전기/조명', name: '분전함 교체', spec: '분전함 교체', unit: '식', qty: 1, unitPrice: 250000, amount: 250000 },
    { id: 'mh-50', category: 'electrical', originalCategory: '전기/조명', name: '스위치·콘센트 시공', spec: '전체 스위치/콘센트 교체', unit: '식', qty: 1, unitPrice: 450000, amount: 450000 },
    { id: 'mh-51', category: 'electrical', originalCategory: '전기/조명', name: '스위치 회로 분리 및 기본 배선', spec: '회로 분리 및 기초 배선', unit: '식', qty: 1, unitPrice: 350000, amount: 350000 },
    { id: 'mh-52', category: 'electrical', originalCategory: '전기/조명', name: '조명 마감', spec: '조명 마감 작업', unit: '식', qty: 1, unitPrice: 250000, amount: 250000 },
    { id: 'mh-53', category: 'electrical', originalCategory: '전기/조명', name: '다운라이트 및 방등', spec: '예산 내 구매 기준', unit: '식', qty: 1, unitPrice: 1200000, amount: 1200000 },
    { id: 'mh-54', category: 'electrical', originalCategory: '전기/조명', name: '전기/조명 기능공', spec: '전기 시공 인건비', unit: 'M/D', qty: 1, unitPrice: 350000, amount: 350000 },

    // 샷시
    { id: 'mh-55', category: 'windows', originalCategory: '샷시', name: '샷시 / 창호 전체', spec: '외부 26mm / 내부 22 or 24mm KCC 뉴프라임', unit: '식', qty: 1, unitPrice: 8500000, amount: 8500000 },

    // 기타
    { id: 'mh-56', category: 'etc_overhead', originalCategory: '기타', name: '공과잡비', spec: '현장 공과잡비', unit: '식', qty: 1, unitPrice: 800000, amount: 800000 },
    { id: 'mh-57', category: 'etc_overhead', originalCategory: '기타', name: '보통인부 (현장정리·양중)', spec: '현장정리 및 자재양중 3품', unit: '품', qty: 3, unitPrice: 220000, amount: 660000 },
    { id: 'mh-58', category: 'etc_overhead', originalCategory: '기타', name: '부착철물 및 빨래건조대', spec: '현관문 말발굽, 안전고리, 빨래건조대', unit: '식', qty: 1, unitPrice: 200000, amount: 200000 },
    { id: 'mh-59', category: 'etc_overhead', originalCategory: '기타', name: '공사동의서 대행료', spec: '입주민 동의서 대행', unit: '식', qty: 1, unitPrice: 250000, amount: 250000 },
  ],
  options: [
    {
      id: 'mh-opt-drain-pipe',
      kind: 'toggle',
      category: 'plumbing_ext',
      name: '우수관 속 배관 공사 (현장 확인 후 결정)',
      description: '기본 포함(45만원) — 현장 확인 결과 교체 불필요 시 45만원 차감',
      amount: 450000,
      includedByDefault: true,
      affectsOverhead: false,
      tag: '확인 필요',
      linkedItemIds: ['mh-10'],
    },
    {
      id: 'mh-opt-middle-door',
      kind: 'toggle',
      category: 'carpentry_door',
      name: '현관 중문 + ㄱ 파티션',
      description: '기본 포함(145만원) — 미진행 시 차감 시뮬레이션',
      amount: 1450000,
      includedByDefault: true,
      affectsOverhead: false,
      tag: '포함 항목 조정',
      satisfiesScopeId: 'middle_door',
      linkedItemIds: ['mh-30'],
    },
    {
      id: 'mh-opt-panel-box',
      kind: 'toggle',
      category: 'electrical',
      name: '분전함 교체',
      description: '기본 포함(25만원) — 기존 분전함 유지 시 차감 가능',
      amount: 250000,
      includedByDefault: true,
      affectsOverhead: false,
      tag: '포함 항목 조정',
      linkedItemIds: ['mh-49'],
    },
  ],
  warnings: [
    '총액(5,430만원)은 가장 낮지만, 거실 확장·붙박이장·냉장고장·창고장·입주청소·확장 행위허가·엘리베이터 사용료·마루철거 등 다수 항목이 빠져 있어 동일 조건 보정이 필수입니다.',
    '철거 항목에 "마루 철거"가 명시되어 있지 않아 포함 여부를 꼭 확인해야 합니다.',
    '싱크대(5m, 325만)에 냉장고장·주방 후드 포함 여부와 도어/상판 브랜드(E0/PET/인조대리석) 확인이 필요합니다.',
    '실링팬은 보강 목공(15만)만 포함이며 본체는 고객 직접 구매입니다.',
  ],
  checkItems: [
    '기존 마루 철거 및 샌딩 비용 포함 여부 확인 (철거 목록에 미기재)',
    '주방 냉장고장, 키큰장, 빌트인 후드 포함 여부 및 도어/상판 자재 등급 확인',
    '창호(KCC 뉴프라임 850만)에 외부 로이유리 포함 여부 및 방 확장 이중창 중복 여부 확인',
    '확장 행위허가 신고비, 입주청소, 엘리베이터 보양·사용료 별도 비용 확인',
    '욕실(공용 380만/안방 350만)에 조적 젠다이, 욕실장, 환풍기(힘펠/하츠) 모델 포함 여부 확인',
    '각 방 인터넷 랜선 신설 및 거실·안방 커튼박스 시공 포함 여부 확인',
  ],
};
