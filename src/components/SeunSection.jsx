import { useState } from 'react';
import { GanBox, JiBox } from './GanjiBox';

const CHEONGAN_OHAENG = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4];
const JIJI_OHAENG = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
const CHEONGAN_EY = [0, 1, 0, 1, 0, 1, 0, 1, 0, 1];
const JIJI_EY = [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1];

const SIBI_TABLE = {
  0:[3,4,5,6,7,8,9,10,11,0,1,2], 1:[8,7,6,5,4,3,2,1,0,11,10,9],
  2:[6,7,8,9,10,11,0,1,2,3,4,5], 3:[11,10,9,8,7,6,5,4,3,2,1,0],
  4:[6,7,8,9,10,11,0,1,2,3,4,5], 5:[11,10,9,8,7,6,5,4,3,2,1,0],
  6:[9,10,11,0,1,2,3,4,5,6,7,8], 7:[2,1,0,11,10,9,8,7,6,5,4,3],
  8:[0,1,2,3,4,5,6,7,8,9,10,11], 9:[5,4,3,2,1,0,11,10,9,8,7,6],
};
const SIBI_NAMES = ['절','태','양','장생','목욕','관대','건록','제왕','쇠','병','사','묘'];

function getSipsungCalc(dayGan, targetIdx, isGan) {
  const dayOhaeng = CHEONGAN_OHAENG[dayGan];
  const dayEY = CHEONGAN_EY[dayGan];
  const targetOhaeng = isGan ? CHEONGAN_OHAENG[targetIdx] : JIJI_OHAENG[targetIdx];
  const targetEY = isGan ? CHEONGAN_EY[targetIdx] : JIJI_EY[targetIdx];
  const same = dayEY === targetEY;
  const saengMap = [1,2,3,4,0];
  const geukTarget = [2,3,4,0,1];
  const geukSource = [3,4,0,1,2];
  if (targetOhaeng === dayOhaeng) return same ? '비견' : '겁재';
  if (targetOhaeng === saengMap[dayOhaeng]) return same ? '식신' : '상관';
  if (targetOhaeng === geukTarget[dayOhaeng]) return same ? '편재' : '정재';
  if (targetOhaeng === geukSource[dayOhaeng]) return same ? '편관' : '정관';
  return same ? '편인' : '정인';
}

export default function SeunSection({ seunList, currentYear, dayGan, onSelectSeun, birthYear, currentAge }) {
  const [selectedYear, setSelectedYear] = useState(currentYear);

  if (!seunList || seunList.length === 0) return null;

  const handleSelect = (item) => {
    setSelectedYear(item.year);
    onSelectSeun && onSelectSeun(item);
  };

  return (
    <div className="px-3 py-2">
      <div className="text-center text-sm text-gray-300 font-bold mb-2">세운(년운)</div>

      <div
        style={{
          background: '#1f2937',
          borderRadius: 12,
          padding: '12px 8px',
          overflowX: 'auto',
        }}
      >
        {/* 년도 행 */}
        <div style={{ display: 'flex', gap: 8, minWidth: 'max-content', padding: '0 4px' }}>
          {[...seunList].reverse().map((item, i) => {
            const age = item.year - birthYear + 1;
            const isCurrent = item.year === currentYear;
            const isSelected = item.year === selectedYear;

            return (
              <div
                key={item.year}
                onClick={() => handleSelect(item)}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 3,
                  cursor: 'pointer',
                  minWidth: 52,
                }}
              >
                {/* 년도 */}
                <div style={{
                  fontSize: 11,
                  color: isCurrent ? '#fbbf24' : '#9ca3af',
                  fontWeight: isCurrent ? 'bold' : 'normal',
                  textAlign: 'center',
                }}>
                  {item.year}
                </div>

                {/* 십성 (천간) */}
                <div style={{ fontSize: 10, color: '#fcd34d', textAlign: 'center' }}>
                  {getSipsungCalc(dayGan, item.gan, true)}
                </div>

                {/* 천간 */}
                <GanBox idx={item.gan} size={48} selected={isCurrent || isSelected} />

                {/* 지지 */}
                <JiBox idx={item.ji} size={48} selected={isCurrent || isSelected} />

                {/* 십성 (지지) */}
                <div style={{ fontSize: 10, color: '#93c5fd', textAlign: 'center' }}>
                  {getSipsungCalc(dayGan, item.ji, false)}
                </div>

                {/* 십이운성 */}
                <div style={{ fontSize: 10, color: '#6b7280', textAlign: 'center' }}>
                  {SIBI_NAMES[SIBI_TABLE[dayGan]?.[item.ji] ?? 0]}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
