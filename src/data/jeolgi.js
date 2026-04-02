/**
 * 절기 계산 - Jean Meeus "Astronomical Algorithms" 기반
 * 태양 황경이 특정 각도에 도달하는 시각을 계산
 * KST (UTC+9) 기준
 */

// 절기별 태양 황경 (도)
// 순서: 소한(285), 입춘(315), 경칩(345), 청명(15), 입하(45), 망종(75),
//       소서(105), 입추(135), 백로(165), 한로(195), 입동(225), 대설(255)
const JEOLGI_LONGITUDES = [285, 315, 345, 15, 45, 75, 105, 135, 165, 195, 225, 255];

function toRad(deg) { return deg * Math.PI / 180; }
function toDeg(rad) { return rad * 180 / Math.PI; }

/**
 * 주어진 년도, 월로 JDE 초기값 추정 (Meeus 표 27.a)
 */
function estimateJDE(year, longitude) {
  const JDE0_TABLE = [
    { lon: 0,   month: 3,  base: 2451623.80984 },
    { lon: 30,  month: 4,  base: 2451694.97703 },
    { lon: 60,  month: 5,  base: 2451764.93526 },
    { lon: 90,  month: 6,  base: 2451640.40404 },  // 하지
    { lon: 120, month: 7,  base: 2451900.11978 },
    { lon: 150, month: 8,  base: 2451970.71700 },
    { lon: 180, month: 9,  base: 2452040.79462 },
    { lon: 210, month: 10, base: 2452110.39083 },
    { lon: 240, month: 11, base: 2452179.72086 },
    { lon: 270, month: 12, base: 2452247.82989 },  // 동지
    { lon: 300, month: 1,  base: 2452315.62061 },
    { lon: 330, month: 2,  base: 2452384.01951 },
  ];

  // 각 황경에 해당하는 대략적 JDE 계산
  // 태양이 황경 λ에 도달하는 시각의 근사값
  // 1 tropical year ≈ 365.24219 days
  // 춘분점(0°)을 기준으로 계산

  const Y = year + longitude / 360.0;

  // Meeus 공식 (Ch.27)
  const JDE0 = 2451623.80984 + 365.24219879 * (Y - 2000);

  return JDE0;
}

/**
 * 주어진 JDE에서 태양의 황경 계산 (Meeus Ch.25 simplified)
 */
function sunLongitude(JDE) {
  const T = (JDE - 2451545.0) / 36525.0;
  const T2 = T * T;
  const T3 = T2 * T;

  // 태양의 평균 경도
  let L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T2;
  L0 = L0 % 360;
  if (L0 < 0) L0 += 360;

  // 태양의 평균 근점 이각
  let M = 357.52911 + 35999.05029 * T - 0.0001537 * T2;
  M = M % 360;
  if (M < 0) M += 360;
  const Mrad = toRad(M);

  // 방정식의 중심차
  const C = (1.914602 - 0.004817 * T - 0.000014 * T2) * Math.sin(Mrad)
          + (0.019993 - 0.000101 * T) * Math.sin(2 * Mrad)
          + 0.000289 * Math.sin(3 * Mrad);

  // 태양의 진경도
  let sunLon = L0 + C;

  // 장동 보정
  const omega = 125.04 - 1934.136 * T;
  sunLon = sunLon - 0.00569 - 0.00478 * Math.sin(toRad(omega));

  sunLon = sunLon % 360;
  if (sunLon < 0) sunLon += 360;

  return sunLon;
}

/**
 * 뉴턴-랩슨법으로 특정 황경에 도달하는 JDE 계산
 */
function findJDEForLongitude(targetLon, approxYear) {
  // 초기 추정값: 춘분(3월 20일)을 기준으로 황경 차이로 오프셋
  const vernalEquinox2000 = 2451623.815; // 2000년 춘분 JDE 근사
  const tropicalYear = 365.24219;

  // 해당 년도 춘분 JDE 근사
  const yearOffset = approxYear - 2000;
  let JDE = vernalEquinox2000 + yearOffset * tropicalYear;

  // 목표 황경까지 추가 오프셋
  let lonOffset = targetLon;
  JDE += (lonOffset / 360.0) * tropicalYear;

  // 뉴턴-랩슨 반복 (5회)
  for (let i = 0; i < 10; i++) {
    const lon = sunLongitude(JDE);
    let diff = targetLon - lon;

    // 각도 차이 정규화
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;

    // 수렴 판정
    if (Math.abs(diff) < 0.0001) break;

    // JDE 보정 (1도 ≈ 1.01 일)
    JDE += diff * (tropicalYear / 360.0);
  }

  return JDE;
}

/**
 * JDE를 날짜/시각으로 변환 (KST)
 */
function JDEtoKST(JDE) {
  // JDE to UTC
  const JD = JDE + 0.5;
  const Z = Math.floor(JD);
  const F = JD - Z;

  let A;
  if (Z < 2299161) {
    A = Z;
  } else {
    const alpha = Math.floor((Z - 1867216.25) / 36524.25);
    A = Z + 1 + alpha - Math.floor(alpha / 4);
  }

  const B = A + 1524;
  const C = Math.floor((B - 122.1) / 365.25);
  const D = Math.floor(365.25 * C);
  const E = Math.floor((B - D) / 30.6001);

  const dayFrac = B - D - Math.floor(30.6001 * E) + F;
  const day = Math.floor(dayFrac);
  const hourFrac = (dayFrac - day) * 24;

  let month;
  if (E < 14) month = E - 1;
  else month = E - 13;

  let year;
  if (month > 2) year = C - 4716;
  else year = C - 4715;

  // UTC → KST (+9시간)
  let hourKST = hourFrac + 9;
  let dayKST = day;
  let monthKST = month;
  let yearKST = year;

  if (hourKST >= 24) {
    hourKST -= 24;
    dayKST += 1;
    // 월 넘어가는 경우 처리
    const daysInMonth = [0,31,28,31,30,31,30,31,31,30,31,30,31];
    const isLeap = (y) => (y%4===0 && y%100!==0) || y%400===0;
    const maxDay = monthKST === 2 && isLeap(yearKST) ? 29 : daysInMonth[monthKST];
    if (dayKST > maxDay) {
      dayKST = 1;
      monthKST++;
      if (monthKST > 12) { monthKST = 1; yearKST++; }
    }
  }

  const minuteKST = Math.round((hourKST - Math.floor(hourKST)) * 60);
  const finalHour = Math.floor(hourKST);

  return { year: yearKST, month: monthKST, day: dayKST, hour: finalHour, minute: minuteKST };
}

/**
 * 특정 년도의 12개 절기 KST 시각 계산
 * 반환: [[month,day,hour,minute], ...] 12개 (소한~대설 순서)
 */
export function calcJeolgiOfYear(year) {
  return JEOLGI_LONGITUDES.map(lon => {
    // 소한(285), 입춘(315)은 전년도 말 ~ 해당년도 초
    // 적절한 year를 결정
    let searchYear = year;

    const JDE = findJDEForLongitude(lon, searchYear);
    const kst = JDEtoKST(JDE);

    // 결과가 해당 년도가 아닌 경우 보정
    if (kst.year !== year) {
      const JDE2 = findJDEForLongitude(lon, searchYear + (kst.year < year ? 1 : -1));
      const kst2 = JDEtoKST(JDE2);
      if (kst2.year === year) {
        return [kst2.month, kst2.day, kst2.hour, kst2.minute];
      }
    }

    return [kst.month, kst.day, kst.hour, kst.minute];
  });
}

/**
 * 캐시된 절기 데이터 (성능 최적화)
 */
const jeolgiCache = {};

export function getJeolgiData(year) {
  if (!jeolgiCache[year]) {
    jeolgiCache[year] = calcJeolgiOfYear(year);
  }
  return jeolgiCache[year];
}

/**
 * 절기 데이터를 [{month, day, hour, minute}] 형태로 반환
 */
export function getJeolgiList(year) {
  const data = getJeolgiData(year);
  return data.map(([month, day, hour, minute]) => ({ month, day, hour, minute }));
}
