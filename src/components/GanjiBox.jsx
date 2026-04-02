// 오행별 색상 (앱 스크린샷 기준)
// 木=초록, 火=빨강, 土=노랑, 金=흰색(테두리), 水=검정
const OHAENG_STYLE = {
  0: { bg: '#16a34a', border: '#15803d', text: '#ffffff' },  // 木 - 초록
  1: { bg: '#dc2626', border: '#b91c1c', text: '#ffffff' },  // 火 - 빨강
  2: { bg: '#ca8a04', border: '#a16207', text: '#ffffff' },  // 土 - 황금
  3: { bg: '#f8f8f8', border: '#9ca3af', text: '#1f2937' },  // 金 - 흰색
  4: { bg: '#1f2937', border: '#374151', text: '#ffffff' },  // 水 - 검정
};

const CHEONGAN_OHAENG = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4];
const JIJI_OHAENG = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];

const CHEONGAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const JIJI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

export function GanBox({ idx, size = 56, selected = false }) {
  const ohaeng = CHEONGAN_OHAENG[idx];
  const style = OHAENG_STYLE[ohaeng];
  return (
    <div
      style={{
        width: size,
        height: size,
        background: style.bg,
        border: `${selected ? 3 : 2}px solid ${selected ? '#fbbf24' : style.border}`,
        color: style.text,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: size * 0.43,
        fontWeight: 'bold',
        borderRadius: 6,
        boxShadow: selected ? '0 0 0 2px #fbbf24' : 'none',
        flexShrink: 0,
      }}
    >
      {CHEONGAN[idx]}
    </div>
  );
}

export function JiBox({ idx, size = 56, selected = false }) {
  const ohaeng = JIJI_OHAENG[idx];
  const style = OHAENG_STYLE[ohaeng];
  return (
    <div
      style={{
        width: size,
        height: size,
        background: style.bg,
        border: `${selected ? 3 : 2}px solid ${selected ? '#fbbf24' : style.border}`,
        color: style.text,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: size * 0.43,
        fontWeight: 'bold',
        borderRadius: 6,
        boxShadow: selected ? '0 0 0 2px #fbbf24' : 'none',
        flexShrink: 0,
      }}
    >
      {JIJI[idx]}
    </div>
  );
}

export { OHAENG_STYLE, CHEONGAN_OHAENG, JIJI_OHAENG, CHEONGAN, JIJI };
