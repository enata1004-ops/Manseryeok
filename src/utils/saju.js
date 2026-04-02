import { getJeolgiList, getMonthBranchIndex, JEOLGI_DATA } from '../data/jeolgi.js';
import {
  CHEONGAN, CHEONGAN_KR, JIJI, JIJI_KR,
  CHEONGAN_OHAENG, CHEONGAN_EUMYANG,
  JIJI_OHAENG, JIJI_EUMYANG,
  SIPSUNG, SIBI_TABLE, SIBI_UNSEONG,
  WOLGAN_BASE,
} from '../data/constants.js';

// ─── 날짜 유틸 ─────────────────────────────────────────────────

function toJulianDay(year, month, day) {
  if (month <= 2) { year -= 1; month += 12; }
  const A = Math.floor(year / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (year + 4716)) + Math.floor(30.6001 * (month + 1)) + day + B - 1524;
}

function daysSince1900(year, month, day) {
  return toJulianDay(year, month, day) - toJulianDay(1900, 1, 1);
}

// 분 단위 절대 시각 (1900-01-01 00:00 기준)
function toAbsMinutes(year, month, day, hour, minute) {
  return daysSince1900(year, month, day) * 1440 + hour * 60 + minute;
}

// ─── 절기 기반 월지 계산 ──────────────────────────────────────
// getMonthBranchIndex: 정밀 lookup table 기반 (1900~2050)

function getMonthJiji(year, month, day, hour, minute) {
  // 1차: 정밀 lookup table 사용
  if (JEOLGI_DATA[year]) {
    return getMonthBranchIndex(year, month, day, hour, minute);
  }

  // 2차 fallback (범위 외 년도)
  const JEOLGI_TO_MONTH_JI = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0];
  const birthMin = toAbsMinutes(year, month, day, hour, minute);
  let currentJi = 1;

  try {
    const prevList = getJeolgiList(year - 1);
    if (prevList && prevList[11]) {
      const j = prevList[11];
      const jMin = toAbsMinutes(year - 1, j.month, j.day, j.hour, j.minute);
      if (birthMin >= jMin) currentJi = 0;
    }
  } catch(e) {}

  try {
    const list = getJeolgiList(year);
    if (list) {
      for (let i = 0; i < 12; i++) {
        const j = list[i];
        if (!j) continue;
        const jMin = toAbsMinutes(year, j.month, j.day, j.hour, j.minute);
        if (birthMin >= jMin) currentJi = JEOLGI_TO_MONTH_JI[i];
      }
    }
  } catch(e) {}

  return currentJi;
}

// ─── 월간 천간 계산 ───────────────────────────────────────────

// 년간 index % 5 → 인월(寅月, 지지 index 2) 천간 index
const INMONTH_GAN_BASE = [2, 4, 6, 8, 0]; // 甲己→丙, 乙庚→戊, 丙辛→庚, 丁壬→壬, 戊癸→甲

// 인월(寅)부터 시작하는 월지 순서
const MONTH_ORDER_FROM_IN = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0, 1];

function getMonthGan(yearGanIdx, monthJiIdx) {
  const base = INMONTH_GAN_BASE[yearGanIdx % 5];
  const offset = MONTH_ORDER_FROM_IN.indexOf(monthJiIdx);
  return (base + offset) % 10;
}

// ─── 년주 계산 ────────────────────────────────────────────────

function getYearPillar(year, month, day, hour, minute) {
  // 입춘(절기 index 1) 기준으로 년도 결정
  let actualYear = year;

  // lookup table 우선 사용
  const dataYear = JEOLGI_DATA[year];
  if (dataYear && dataYear[1]) {
    const [im, id, ih, imin] = dataYear[1]; // 입춘
    const ipchunMin = ih * 60 + imin;
    const birthMin = hour * 60 + minute;
    // 같은 날이면 분 비교, 이전 날이면 작년
    const birthDayNum = daysSince1900(year, month, day);
    const ipchunDayNum = daysSince1900(year, im, id);
    if (birthDayNum < ipchunDayNum || (birthDayNum === ipchunDayNum && birthMin < ipchunMin)) {
      actualYear = year - 1;
    }
  } else {
    try {
      const list = getJeolgiList(year);
      if (list && list[1]) {
        const ipchun = list[1];
        const ipchunMin = toAbsMinutes(year, ipchun.month, ipchun.day, ipchun.hour, ipchun.minute);
        const birthMin = toAbsMinutes(year, month, day, hour, minute);
        if (birthMin < ipchunMin) actualYear = year - 1;
      }
    } catch(e) {}
  }

  const gan = ((actualYear - 4) % 10 + 10) % 10;
  const ji = ((actualYear - 4) % 12 + 12) % 12;
  return { gan, ji };
}

// ─── 월주 계산 ────────────────────────────────────────────────

function getMonthPillar(year, month, day, hour, minute, yearGan) {
  const ji = getMonthJiji(year, month, day, hour, minute);
  const gan = getMonthGan(yearGan, ji);
  return { gan, ji };
}

// ─── 일주 계산 ────────────────────────────────────────────────

// 기준: 1900-01-01 甲戌일 (천간 0=甲, 지지 10=戌)
function getDayPillar(year, month, day) {
  const days = daysSince1900(year, month, day);
  const gan = ((days % 10) + 10) % 10;
  const ji = ((days + 10) % 12 + 12) % 12;
  return { gan, ji };
}

// ─── 시주 계산 ────────────────────────────────────────────────

// 일간 index % 5 → 자시(子時) 천간 index
const ZISHI_GAN_BASE = [0, 2, 4, 6, 8]; // 甲己→甲, 乙庚→丙, 丙辛→戊, 丁壬→庚, 戊癸→壬

function getHourJi(hour) {
  // 23:00~00:59 → 子(0)
  if (hour === 23 || hour === 0) return 0;
  return Math.floor((hour + 1) / 2) % 12;
}

function getHourPillar(hour, dayGan) {
  const ji = getHourJi(hour);
  const base = ZISHI_GAN_BASE[dayGan % 5];
  const gan = (base + ji) % 10;
  return { gan, ji };
}

// ─── 십성 계산 ────────────────────────────────────────────────

const SAENG_MAP = [1, 2, 3, 4, 0]; // 목→화, 화→토, 토→금, 금→수, 수→목
const GEUK_TARGET = [2, 3, 4, 0, 1]; // 목극토, 화극금, 토극수, 금극목, 수극화
const GEUK_SOURCE = [3, 4, 0, 1, 2]; // 목은 금에 극, 화는 수에 극, ...

function getSipsung(dayGan, targetOhaeng, targetEumyang) {
  const dayOhaeng = CHEONGAN_OHAENG[dayGan];
  const dayEY = CHEONGAN_EUMYANG[dayGan];
  const same = dayEY === targetEumyang;

  if (targetOhaeng === dayOhaeng) return same ? '비견' : '겁재';
  if (targetOhaeng === SAENG_MAP[dayOhaeng]) return same ? '식신' : '상관';
  if (targetOhaeng === GEUK_TARGET[dayOhaeng]) return same ? '편재' : '정재';
  if (targetOhaeng === GEUK_SOURCE[dayOhaeng]) return same ? '편관' : '정관';
  return same ? '편인' : '정인'; // 나를 생하는 오행
}

// ─── 십이운성 계산 ────────────────────────────────────────────

const SIBI_NAMES = ['절','태','양','장생','목욕','관대','건록','제왕','쇠','병','사','묘'];

// 일간별 지지 → 십이운성 index (SIBI_NAMES의 index)
const SIBI_TABLE_LOCAL = {
  0: [3,4,5,6,7,8,9,10,11,0,1,2],   // 甲: 子=목욕(4)→ 亥=장생(3)
  1: [8,7,6,5,4,3,2,1,0,11,10,9],   // 乙 역행
  2: [6,7,8,9,10,11,0,1,2,3,4,5],   // 丙: 子=태(1)→ 寅=장생
  3: [11,10,9,8,7,6,5,4,3,2,1,0],   // 丁 역행
  4: [6,7,8,9,10,11,0,1,2,3,4,5],   // 戊 (丙과 동일)
  5: [11,10,9,8,7,6,5,4,3,2,1,0],   // 己 (丁과 동일)
  6: [9,10,11,0,1,2,3,4,5,6,7,8],   // 庚: 子=사→ 巳=장생
  7: [2,1,0,11,10,9,8,7,6,5,4,3],   // 辛 역행
  8: [0,1,2,3,4,5,6,7,8,9,10,11],   // 壬: 子=제왕→ 申=장생
  9: [5,4,3,2,1,0,11,10,9,8,7,6],   // 癸 역행
};

function getSibiUnseong(dayGan, jiIdx) {
  const table = SIBI_TABLE_LOCAL[dayGan];
  if (!table) return '';
  return SIBI_NAMES[table[jiIdx]];
}

// ─── 오행 분포 ───────────────────────────────────────────────

function calcOhaengDist(pillars) {
  const dist = [0, 0, 0, 0, 0]; // 木火土金水
  pillars.forEach(({ gan, ji }) => {
    dist[CHEONGAN_OHAENG[gan]]++;
    dist[JIJI_OHAENG[ji]]++;
  });
  return dist;
}

// ─── 대운 계산 ────────────────────────────────────────────────

export function calcDaeun(birthYear, birthMonth, birthDay, birthHour, birthMin, gender, yearGan, monthPillar) {
  // 년간 음양: 0,2,4,6,8=양간, 1,3,5,7,9=음간
  const yearGanYang = yearGan % 2 === 0;
  // 순행 여부: 남+양년 or 여+음년
  const forward = (gender === 'male' && yearGanYang) || (gender === 'female' && !yearGanYang);

  const birthAbsMin = toAbsMinutes(birthYear, birthMonth, birthDay, birthHour, birthMin);

  let diffDays = 0;

  if (forward) {
    // 생일 이후 다음 절기 찾기
    outer: for (let yr = birthYear; yr <= birthYear + 2; yr++) {
      const list = getJeolgiList(yr);
      if (!list) continue;
      for (let i = 0; i < 12; i++) {
        const j = list[i];
        if (!j) continue;
        const jMin = toAbsMinutes(yr, j.month, j.day, j.hour, j.minute);
        if (jMin > birthAbsMin) {
          diffDays = (jMin - birthAbsMin) / 1440;
          break outer;
        }
      }
    }
  } else {
    // 생일 이전 절기 찾기
    outer: for (let yr = birthYear; yr >= birthYear - 2; yr--) {
      const list = getJeolgiList(yr);
      if (!list) continue;
      for (let i = 11; i >= 0; i--) {
        const j = list[i];
        if (!j) continue;
        const jMin = toAbsMinutes(yr, j.month, j.day, j.hour, j.minute);
        if (jMin < birthAbsMin) {
          diffDays = (birthAbsMin - jMin) / 1440;
          break outer;
        }
      }
    }
  }

  const daeunSu = Math.round(diffDays / 3);

  // 월주 60갑자 index 찾기
  let monthIdx60 = -1;
  for (let i = 0; i < 60; i++) {
    if (i % 10 === monthPillar.gan && i % 12 === monthPillar.ji) {
      monthIdx60 = i;
      break;
    }
  }
  if (monthIdx60 === -1) monthIdx60 = 0;

  const daeunList = [];
  for (let i = 1; i <= 12; i++) {
    const offset = forward ? i : -i;
    const idx = ((monthIdx60 + offset) % 60 + 60) % 60;
    const gan = idx % 10;
    const ji = idx % 12;
    const startAge = daeunSu + (i - 1) * 10;
    const startYear = birthYear + startAge;
    daeunList.push({ gan, ji, startAge, startYear });
  }

  return { daeunSu, daeunList, forward };
}

// ─── 세운 계산 ────────────────────────────────────────────────

export function calcSeun(fromYear, toYear) {
  const list = [];
  for (let yr = fromYear; yr <= toYear; yr++) {
    const gan = ((yr - 4) % 10 + 10) % 10;
    const ji = ((yr - 4) % 12 + 12) % 12;
    list.push({ year: yr, gan, ji });
  }
  return list;
}

// ─── 월운 계산 ────────────────────────────────────────────────

// 1~12월의 월지 순서 (인월=1월 기준)
// 양력 월 → 지지: 1월=축(1), 2월=인(2), ..., 12월=자(0)
// 소한이 1월 초에 있어 1월은 축월, 입춘이 2월 초여서 2월은 인월
const SOLAR_MONTH_JI = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0];

export function calcWolun(year) {
  const yearGan = ((year - 4) % 10 + 10) % 10;
  return Array.from({ length: 12 }, (_, i) => {
    const month = i + 1;
    const ji = SOLAR_MONTH_JI[i];
    const gan = getMonthGan(yearGan, ji);
    return { month, gan, ji };
  });
}

// ─── 메인 사주 계산 ───────────────────────────────────────────

export function calcSaju(year, month, day, hour, minute, gender = 'male') {
  const yearPillar = getYearPillar(year, month, day, hour, minute);
  const monthPillar = getMonthPillar(year, month, day, hour, minute, yearPillar.gan);
  const dayPillar = getDayPillar(year, month, day);
  const hourPillar = getHourPillar(hour, dayPillar.gan);

  const pillars = [yearPillar, monthPillar, dayPillar, hourPillar];
  const dayGan = dayPillar.gan;

  // 오행 분포
  const ohaengDist = calcOhaengDist(pillars);

  // 십성 계산
  const sipsung = pillars.map(({ gan, ji }) => ({
    gan: getSipsung(dayGan, CHEONGAN_OHAENG[gan], CHEONGAN_EUMYANG[gan]),
    ji: getSipsung(dayGan, JIJI_OHAENG[ji], JIJI_EUMYANG[ji]),
  }));
  sipsung[2].gan = '일간(나)'; // 일주 일간은 본인

  // 십이운성
  const sibiUnseong = pillars.map(({ ji }) => getSibiUnseong(dayGan, ji));

  return {
    yearPillar,
    monthPillar,
    dayPillar,
    hourPillar,
    pillars,
    ohaengDist,
    sipsung,
    sibiUnseong,
    dayGan,
  };
}

// ─── 헬퍼 ────────────────────────────────────────────────────

export function ganToChar(idx) { return CHEONGAN[idx] || ''; }
export function jiToChar(idx) { return JIJI[idx] || ''; }
export function ganToKr(idx) { return CHEONGAN_KR[idx] || ''; }
export function jiToKr(idx) { return JIJI_KR[idx] || ''; }
export function pillarToStr(p) { return (CHEONGAN[p.gan] || '') + (JIJI[p.ji] || ''); }
export function pillarToKr(p) { return (CHEONGAN_KR[p.gan] || '') + (JIJI_KR[p.ji] || ''); }
