import { useState } from 'react';
import { GanBox, JiBox, CHEONGAN, JIJI } from './GanjiBox';
import { getSipsungLabel, getSibiLabel } from '../utils/labels';

const SIPSUNG_LABELS = ['비견','겁재','식신','상관','편재','정재','편관','정관','편인','정인'];

export default function DaeunSection({ daeunData, currentAge, birthYear, dayGan, onSelectDaeun }) {
  const [selectedIdx, setSelectedIdx] = useState(null);

  if (!daeunData) return null;
  const { daeunSu, daeunList } = daeunData;

  const handleSelect = (idx) => {
    setSelectedIdx(idx);
    onSelectDaeun && onSelectDaeun(daeunList[idx]);
  };

  return (
    <div className="px-3 py-2">
      <div className="text-center text-sm text-gray-300 font-bold mb-1">
        전통나이(대운수: {daeunSu}, {daeunSu > 0 ? '순행' : '역행'})
      </div>

      {/* 스크롤 가능한 대운 목록 */}
      <div
        style={{
          background: '#1f2937',
          borderRadius: 12,
          padding: '12px 8px',
          overflowX: 'auto',
        }}
      >
        <div style={{ display: 'flex', gap: 8, minWidth: 'max-content', padding: '0 4px' }}>
          {[...daeunList].reverse().map((daeun, revI) => {
            const i = daeunList.length - 1 - revI;
            const age = daeun.startAge;
            const isCurrent = currentAge >= age && (i === daeunList.length - 1 || currentAge < daeunList[i + 1].startAge);
            const isSelected = selectedIdx === i;

            return (
              <div
                key={i}
                onClick={() => handleSelect(i)}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 4,
                  cursor: 'pointer',
                  opacity: 1,
                }}
              >
                {/* 나이 */}
                <div style={{
                  fontSize: 11,
                  color: isCurrent ? '#fbbf24' : '#9ca3af',
                  fontWeight: isCurrent ? 'bold' : 'normal',
                  minWidth: 56,
                  textAlign: 'center',
                }}>
                  {age}세
                </div>

                {/* 십성 (천간 기준) */}
                <div style={{ fontSize: 10, color: '#fcd34d', textAlign: 'center', minWidth: 56 }}>
                  {getSipsungFromDayGan(dayGan, daeun.gan, true)}
                </div>

                {/* 천간 박스 */}
                <GanBox idx={daeun.gan} size={52} selected={isCurrent || isSelected} />

                {/* 지지 박스 */}
                <JiBox idx={daeun.ji} size={52} selected={isCurrent || isSelected} />

                {/* 십성 (지지) */}
                <div style={{ fontSize: 10, color: '#93c5fd', textAlign: 'center', minWidth: 56 }}>
                  {getSipsungFromDayGan(dayGan, daeun.ji, false)}
                </div>

                {/* 십이운성 */}
                <div style={{ fontSize: 10, color: '#6b7280', textAlign: 'center' }}>
                  {getSibi(dayGan, daeun.ji)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// 십성 계산 (dayGan 기준)
function getSipsungFromDayGan(dayGan, targetIdx, isGan) {
  const CHEONGAN_OHAENG = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4];
  const JIJI_OHAENG = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
  const CHEONGAN_EY = [0, 1, 0, 1, 0, 1, 0, 1, 0, 1];
  const JIJI_EY = [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1];

  const dayOhaeng = CHEONGAN_OHAENG[dayGan];
  const dayEY = CHEONGAN_EY[dayGan];
  const targetOhaeng = isGan ? CHEONGAN_OHAENG[targetIdx] : JIJI_OHAENG[targetIdx];
  const targetEY = isGan ? CHEONGAN_EY[targetIdx] : JIJI_EY[targetIdx];
  const same = dayEY === targetEY;

  const saengMap = [1, 2, 3, 4, 0];
  const geukTarget = [2, 3, 4, 0, 1];
  const geukSource = [3, 4, 0, 1, 2];

  if (targetOhaeng === dayOhaeng) return same ? '비견' : '겁재';
  if (targetOhaeng === saengMap[dayOhaeng]) return same ? '식신' : '상관';
  if (targetOhaeng === geukTarget[dayOhaeng]) return same ? '편재' : '정재';
  if (targetOhaeng === geukSource[dayOhaeng]) return same ? '편관' : '정관';
  return same ? '편인' : '정인';
}

function getSibi(dayGan, jiIdx) {
  const SIBI_TABLE = {
    0: [3,4,5,6,7,8,9,10,11,0,1,2],
    1: [8,7,6,5,4,3,2,1,0,11,10,9],
    2: [6,7,8,9,10,11,0,1,2,3,4,5],
    3: [11,10,9,8,7,6,5,4,3,2,1,0],
    4: [6,7,8,9,10,11,0,1,2,3,4,5],
    5: [11,10,9,8,7,6,5,4,3,2,1,0],
    6: [9,10,11,0,1,2,3,4,5,6,7,8],
    7: [2,1,0,11,10,9,8,7,6,5,4,3],
    8: [0,1,2,3,4,5,6,7,8,9,10,11],
    9: [5,4,3,2,1,0,11,10,9,8,7,6],
  };
  const SIBI_NAMES = ['절','태','양','장생','목욕','관대','건록','제왕','쇠','병','사','묘'];
  const table = SIBI_TABLE[dayGan];
  if (!table) return '';
  return SIBI_NAMES[table[jiIdx]];
}
