import type { CategoryMeta } from '../types/quotation';

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'demolition',
    order: 1,
    name: '철거 · 폐기물',
    shortName: '철거',
    description: '욕실·마루·가구·도어·몰딩·창호 철거 및 폐기물 반출/처리',
  },
  {
    id: 'plumbing_ext',
    order: 2,
    name: '설비 · 확장',
    shortName: '설비·확장',
    description: '거실/방 확장(난방·미장·단열), 욕실 2차 방수, 세탁실 수도·배관, 조적 젠다이, 에어컨 선배관, 우수관',
  },
  {
    id: 'windows',
    order: 3,
    name: '창호 (샷시)',
    shortName: '창호',
    description: 'KCC 외창/내창, 로이유리, 창호 철거 (우성은 터닝도어 2개 포함)',
  },
  {
    id: 'carpentry_door',
    order: 4,
    name: '목공 · 도어 · 중문',
    shortName: '목공·도어',
    description: '방문/문틀(9mm/12mm 문선), 터닝도어, 현관 중문, 몰딩·걸레받이, 가벽, 외벽 단열 목공, 커튼박스',
  },
  {
    id: 'tile',
    order: 5,
    name: '타일',
    shortName: '타일',
    description: '욕실·현관·주방·발코니 타일 자재 및 시공 (우성·MYHOUSE는 욕실 타일이 욕실 항목에 합산됨)',
  },
  {
    id: 'bathroom',
    order: 6,
    name: '욕실',
    shortName: '욕실',
    description: '거실/안방 욕실 도기·수전·파티션·욕실장·천장재·환풍기·세팅비 (우성·MYHOUSE는 타일 포함 통합 견적)',
  },
  {
    id: 'film_paint',
    order: 7,
    name: '필름 · 도장',
    shortName: '필름·도장',
    description: '발코니 탄성코트/세라믹칠, 현관 방화문·문선·목공 필름 마감',
  },
  {
    id: 'wallpaper',
    order: 8,
    name: '도배',
    shortName: '도배',
    description: '실크벽지(LX 베스트/디아망 등), 부자재, 퍼티/기초, 도배 인건비',
  },
  {
    id: 'flooring',
    order: 9,
    name: '바닥 (마루)',
    shortName: '바닥',
    description: '강마루 / 600각 마루 자재 및 시공, 보양',
  },
  {
    id: 'furniture',
    order: 10,
    name: '가구 · 싱크대',
    shortName: '가구·싱크',
    description: '주방 싱크대·상판·싱크볼·수전·후드, 냉장고장, 신발장, 붙박이장/시스템장, 창고장/공틀장',
  },
  {
    id: 'electrical',
    order: 11,
    name: '전기 · 조명',
    shortName: '전기·조명',
    description: '기초배선, 매입등/간접등, 스위치·콘센트, 인덕션 단독배선, 분전함, 인터넷선, 실링팬, 비디오폰',
  },
  {
    id: 'etc_overhead',
    order: 12,
    name: '마감 · 경비 · 이윤',
    shortName: '마감·경비',
    description: '입주청소, 실리콘 마감, 확장 행위허가, 공사동의서, 엘리베이터 보양/사용료, 공과잡비, 기업이윤',
  },
];

export const CATEGORY_MAP = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c])
) as Record<CategoryMeta['id'], CategoryMeta>;
