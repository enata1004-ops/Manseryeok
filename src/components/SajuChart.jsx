import { GanBox, JiBox, CHEONGAN, JIJI, CHEONGAN_OHAENG } from './GanjiBox';

const OHAENG_KR = ['木', '火', '土', '金', '水'];
const PILLAR_LABEL = ['시주\n(시간)', '일주\n(일간)', '월주\n(월간)', '년주\n(년간)'];
const PILLAR_LABEL2 = ['시주', '일주', '월주', '년주'];

const CHEONGAN_KR = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
const JIJI_KR = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];

export default function SajuChart({ result }) {
  if (!result) return null;

  const { yearPillar, monthPillar, dayPillar, hourPillar, sipsung, sibiUnseong, ohaengDist } = result;

  // 화면 표시 순서: 시주, 일주, 월주, 년주 (오른쪽→왼쪽)
  const pillars = [hourPillar, dayPillar, monthPillar, yearPillar];
  const sipsungArr = [sipsung[3], sipsung[2], sipsung[1], sipsung[0]]; // 시일월년
  const sibiArr = [sibiUnseong[3], sibiUnseong[2], sibiUnseong[1], sibiUnseong[0]];

  return (
    <div className="px-3 py-4 space-y-4">

      {/* 사주팔자 메인 차트 */}
      <div
        style={{
          background: '#1f2937',
          borderRadius: 12,
          padding: '16px 8px',
        }}
      >
        {/* 주 레이블 */}
        <div className="grid grid-cols-4 gap-1 mb-2">
          {PILLAR_LABEL2.map((label, i) => (
            <div key={i} className="text-center text-xs text-gray-400">{label}</div>
          ))}
        </div>

        {/* 괄호 레이블 */}
        <div className="grid grid-cols-4 gap-1 mb-3">
          {[hourPillar, dayPillar, monthPillar, yearPillar].map((p, i) => (
            <div key={i} className="text-center text-xs text-gray-500">
              ({CHEONGAN_KR[p.gan]}{JIJI_KR[p.ji]})
            </div>
          ))}
        </div>

        {/* 십성 (천간) */}
        <div className="grid grid-cols-4 gap-1 mb-2">
          {sipsungArr.map((s, i) => (
            <div key={i} className="text-center text-xs font-medium text-yellow-300">
              {i === 1 ? '일간(나)' : s.gan}
            </div>
          ))}
        </div>

        {/* 천간 박스 */}
        <div className="grid grid-cols-4 gap-1 mb-2 justify-items-center">
          {pillars.map((p, i) => (
            <GanBox key={i} idx={p.gan} size={60} selected={i === 1} />
          ))}
        </div>

        {/* 지지 박스 */}
        <div className="grid grid-cols-4 gap-1 mb-2 justify-items-center">
          {pillars.map((p, i) => (
            <JiBox key={i} idx={p.ji} size={60} selected={i === 1} />
          ))}
        </div>

        {/* 십성 (지지) */}
        <div className="grid grid-cols-4 gap-1 mb-1">
          {sipsungArr.map((s, i) => (
            <div key={i} className="text-center text-xs font-medium text-blue-300">
              {s.ji}
            </div>
          ))}
        </div>

        {/* 십이운성 */}
        <div className="grid grid-cols-4 gap-1">
          {sibiArr.map((s, i) => (
            <div key={i} className="text-center text-xs text-gray-400">{s}</div>
          ))}
        </div>
      </div>

      {/* 오행 분포 */}
      <div
        style={{
          background: '#1f2937',
          borderRadius: 12,
          padding: '12px 16px',
        }}
      >
        <div className="text-center text-sm text-gray-300 font-medium mb-3">오행 분포</div>
        <div className="flex justify-center gap-4">
          {['木', '火', '土', '金', '水'].map((oh, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <div
                style={{
                  width: 36,
                  height: 36,
                  background: ['#16a34a', '#dc2626', '#ca8a04', '#f8f8f8', '#1f2937'][i],
                  border: `2px solid ${['#15803d', '#b91c1c', '#a16207', '#9ca3af', '#4b5563'][i]}`,
                  borderRadius: 6,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: i === 3 ? '#1f2937' : '#fff',
                  fontSize: 14,
                  fontWeight: 'bold',
                }}
              >
                {oh}
              </div>
              <div className="text-sm font-bold text-white">{ohaengDist[i]}</div>
            </div>
          ))}
        </div>
        <div className="text-center text-xs text-gray-400 mt-2">
          {['木', '火', '土', '金', '水'].map((oh, i) => `${oh} ${ohaengDist[i]}`).join(' , ')}
        </div>
      </div>
    </div>
  );
}
