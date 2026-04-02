/**
 * 에나타 만세력 API
 * GET /api/saju?year=1979&month=12&day=31&hour=3&minute=57&gender=male
 *
 * AI 에이전트 팀이 사주 데이터를 조회하여 콘텐츠 작성에 활용할 수 있는 엔드포인트.
 */

import { calcSaju, calcDaeun, calcSeun, calcWolun, pillarToKr, pillarToStr, ganToKr, jiToKr } from '../../src/utils/saju.js';

const CHEONGAN_KR = ['갑','을','병','정','무','기','경','신','임','계'];
const JIJI_KR = ['자','축','인','묘','진','사','오','미','신','유','술','해'];
const OHAENG_KR = ['목','화','토','금','수'];
const CHEONGAN_OHAENG = [0,0,1,1,2,2,3,3,4,4];
const JIJI_OHAENG = [4,2,0,0,2,1,1,2,3,3,2,4];
const SIBI_NAMES = ['절','태','양','장생','목욕','관대','건록','제왕','쇠','병','사','묘'];

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Content-Type': 'application/json; charset=utf-8',
};

export default async function handler(req) {
  // CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS });
  }

  try {
    const url = new URL(req.url);
    const p = url.searchParams;

    const year   = parseInt(p.get('year')   ?? '');
    const month  = parseInt(p.get('month')  ?? '');
    const day    = parseInt(p.get('day')    ?? '');
    const hour   = parseInt(p.get('hour')   ?? '12');
    const minute = parseInt(p.get('minute') ?? '0');
    const gender = (p.get('gender') ?? 'male').toLowerCase();

    // 유효성 검사
    if (!year || !month || !day || isNaN(year) || isNaN(month) || isNaN(day)) {
      return new Response(JSON.stringify({
        error: '필수 파라미터 누락',
        message: 'year, month, day 는 필수입니다.',
        example: '/api/saju?year=1979&month=12&day=31&hour=3&minute=57&gender=male',
      }), { status: 400, headers: CORS });
    }

    if (year < 1900 || year > 2050) {
      return new Response(JSON.stringify({
        error: '지원 범위 초과',
        message: '1900~2050년만 지원합니다.',
      }), { status: 400, headers: CORS });
    }

    if (gender !== 'male' && gender !== 'female') {
      return new Response(JSON.stringify({
        error: '성별 오류',
        message: 'gender는 male 또는 female 이어야 합니다.',
      }), { status: 400, headers: CORS });
    }

    // ─── 사주 계산 ────────────────────────────────────────────
    const saju = calcSaju(year, month, day, hour, minute, gender);
    const { yearPillar, monthPillar, dayPillar, hourPillar, ohaengDist, sipsung, sibiUnseong } = saju;

    // 대운
    const daeunData = calcDaeun(year, month, day, hour, minute, gender, yearPillar.gan, monthPillar);
    const { daeunSu, daeunList, forward } = daeunData;

    // 현재 나이 (한국 세는 나이 기준)
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth() + 1;
    const currentAge = currentYear - year + 1;

    // 세운 (현재 연도 ±5)
    const seunList = calcSeun(currentYear - 5, currentYear + 5);

    // 월운 (현재 연도)
    const wolunList = calcWolun(currentYear);

    // ─── 응답 데이터 구성 ──────────────────────────────────────

    function pillarDetail(p, sipsungItem, sibi) {
      return {
        gan: { idx: p.gan, char: ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'][p.gan], kr: CHEONGAN_KR[p.gan], ohaeng: OHAENG_KR[CHEONGAN_OHAENG[p.gan]] },
        ji:  { idx: p.ji,  char: ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'][p.ji],  kr: JIJI_KR[p.ji],  ohaeng: OHAENG_KR[JIJI_OHAENG[p.ji]] },
        sipsung: sipsungItem,
        sibi,
      };
    }

    const sajuWon = {
      year:  pillarDetail(yearPillar,  sipsung[0], sibiUnseong[0]),
      month: pillarDetail(monthPillar, sipsung[1], sibiUnseong[1]),
      day:   pillarDetail(dayPillar,   sipsung[2], sibiUnseong[2]),
      hour:  pillarDetail(hourPillar,  sipsung[3], sibiUnseong[3]),
    };

    const ohaengLabels = ['목(木)','화(火)','토(土)','금(金)','수(水)'];
    const ohaengObj = {};
    ohaengLabels.forEach((label, i) => { ohaengObj[label] = ohaengDist[i]; });

    // 현재 대운
    const currentDaeun = daeunList.find((d, i) => {
      const nextStartAge = daeunList[i + 1]?.startAge ?? Infinity;
      return currentAge >= d.startAge && currentAge < nextStartAge;
    });

    // 현재 세운
    const currentSeun = seunList.find(s => s.year === currentYear);

    // 현재 월운
    const currentWolun = wolunList.find(w => w.month === currentMonth);

    const result = {
      input: { year, month, day, hour, minute, gender },
      사주원국: {
        연주: { 육십갑자: pillarToStr(yearPillar),  한글: pillarToKr(yearPillar),  ...sajuWon.year  },
        월주: { 육십갑자: pillarToStr(monthPillar), 한글: pillarToKr(monthPillar), ...sajuWon.month },
        일주: { 육십갑자: pillarToStr(dayPillar),   한글: pillarToKr(dayPillar),   ...sajuWon.day   },
        시주: { 육십갑자: pillarToStr(hourPillar),  한글: pillarToKr(hourPillar),  ...sajuWon.hour  },
      },
      오행분포: ohaengObj,
      일간: { idx: dayPillar.gan, char: ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'][dayPillar.gan], kr: CHEONGAN_KR[dayPillar.gan] },
      대운: {
        대운수: daeunSu,
        순역: forward ? '순행' : '역행',
        목록: daeunList.map(d => ({
          시작나이: d.startAge,
          시작년도: d.startYear,
          육십갑자: ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'][d.gan] + ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'][d.ji],
          한글: CHEONGAN_KR[d.gan] + JIJI_KR[d.ji],
          현재: currentDaeun?.startAge === d.startAge,
        })),
        현재대운: currentDaeun ? {
          시작나이: currentDaeun.startAge,
          육십갑자: ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'][currentDaeun.gan] + ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'][currentDaeun.ji],
          한글: CHEONGAN_KR[currentDaeun.gan] + JIJI_KR[currentDaeun.ji],
        } : null,
      },
      세운: {
        현재연도: currentYear,
        목록: seunList.map(s => ({
          연도: s.year,
          나이: s.year - year + 1,
          육십갑자: ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'][s.gan] + ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'][s.ji],
          한글: CHEONGAN_KR[s.gan] + JIJI_KR[s.ji],
          현재: s.year === currentYear,
        })),
        현재세운: currentSeun ? {
          연도: currentSeun.year,
          나이: currentSeun.year - year + 1,
          육십갑자: ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'][currentSeun.gan] + ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'][currentSeun.ji],
          한글: CHEONGAN_KR[currentSeun.gan] + JIJI_KR[currentSeun.ji],
        } : null,
      },
      월운: {
        연도: currentYear,
        현재월: currentMonth,
        목록: wolunList.map(w => ({
          월: w.month,
          육십갑자: ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'][w.gan] + ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'][w.ji],
          한글: CHEONGAN_KR[w.gan] + JIJI_KR[w.ji],
          현재: w.month === currentMonth,
        })),
        현재월운: currentWolun ? {
          월: currentWolun.month,
          육십갑자: ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'][currentWolun.gan] + ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'][currentWolun.ji],
          한글: CHEONGAN_KR[currentWolun.gan] + JIJI_KR[currentWolun.ji],
        } : null,
      },
    };

    return new Response(JSON.stringify(result, null, 2), { status: 200, headers: CORS });

  } catch (err) {
    return new Response(JSON.stringify({
      error: '서버 오류',
      message: err.message,
    }), { status: 500, headers: CORS });
  }
}

export const config = {
  path: '/api/saju',
};
