import { useState } from 'react';
import InputForm from './components/InputForm';
import SajuChart from './components/SajuChart';
import DaeunSection from './components/DaeunSection';
import SeunSection from './components/SeunSection';
import WolunSection from './components/WolunSection';
import { calcSaju, calcDaeun, calcSeun, calcWolun, pillarToKr } from './utils/saju';

const TODAY = new Date();
const CURRENT_YEAR = TODAY.getFullYear();
const CURRENT_MONTH = TODAY.getMonth() + 1;

export default function App() {
  const [view, setView] = useState('input'); // 'input' | 'result'
  const [sajuData, setSajuData] = useState(null);
  const [formData, setFormData] = useState(null);
  const [selectedSeunYear, setSelectedSeunYear] = useState(CURRENT_YEAR);
  const [wolunData, setWolunData] = useState(null);

  const handleSubmit = (form) => {
    const hour = form.unknownTime ? 12 : form.hour;
    const minute = form.unknownTime ? 0 : form.minute;

    try {
      const result = calcSaju(form.year, form.month, form.day, hour, minute, form.gender);
      const currentAge = CURRENT_YEAR - form.year + 1;

      const daeunData = calcDaeun(
        form.year, form.month, form.day, hour, minute,
        form.gender, result.yearPillar.gan, result.monthPillar
      );

      const seunList = calcSeun(CURRENT_YEAR - 4, CURRENT_YEAR + 6);
      const wolun = calcWolun(CURRENT_YEAR);

      setSajuData({ result, daeunData, seunList, currentAge });
      setFormData({ ...form, hour, minute });
      setSelectedSeunYear(CURRENT_YEAR);
      setWolunData(wolun);
      setView('result');
    } catch (err) {
      console.error('사주 계산 오류:', err);
      alert('계산 중 오류가 발생했습니다. 입력값을 확인해주세요.');
    }
  };

  const handleSelectSeun = (seunItem) => {
    setSelectedSeunYear(seunItem.year);
    setWolunData(calcWolun(seunItem.year));
  };

  const handleSelectDaeun = (daeun) => {
    setSelectedSeunYear(daeun.startYear);
    setWolunData(calcWolun(daeun.startYear));
  };

  return (
    <div style={{ minHeight: '100dvh', background: '#111827' }}>
      {/* 헤더 */}
      <div style={{
        background: '#0f2240',
        padding: '14px 16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        borderBottom: '1px solid #1e3a5f',
      }}>
        <div>
          <div style={{ color: '#fbbf24', fontSize: 17, fontWeight: 'bold', letterSpacing: '-0.3px' }}>
            🔮 에나타 만세력
          </div>
          <div style={{ color: '#60a5fa', fontSize: 11 }}>v1.0 · 절기 기준 정밀 사주</div>
        </div>
        {view === 'result' && (
          <button
            onClick={() => setView('input')}
            style={{
              background: '#1f2937',
              color: '#d1d5db',
              border: '1px solid #374151',
              borderRadius: 8,
              padding: '7px 14px',
              fontSize: 13,
              cursor: 'pointer',
            }}
          >
            다시 입력
          </button>
        )}
      </div>

      {/* 입력 화면 */}
      {view === 'input' && (
        <div>
          <div style={{ padding: '28px 16px 8px', textAlign: 'center' }}>
            <div style={{ color: '#e5e7eb', fontSize: 16, fontWeight: '600' }}>
              생년월일시를 입력하세요
            </div>
            <div style={{ color: '#6b7280', fontSize: 12, marginTop: 6 }}>
              입춘·절기 기준으로 사주팔자를 계산합니다
            </div>
          </div>
          <InputForm onSubmit={handleSubmit} />
        </div>
      )}

      {/* 결과 화면 */}
      {view === 'result' && sajuData && formData && (
        <div style={{ paddingBottom: 40 }}>

          {/* 인물 정보 */}
          <div style={{
            background: '#0f2240',
            padding: '12px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            borderBottom: '1px solid #1e3a5f',
          }}>
            <div style={{
              width: 44, height: 44, borderRadius: '50%',
              background: formData.gender === 'male' ? '#1d4ed8' : '#be185d',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 22,
            }}>
              {formData.gender === 'male' ? '👦' : '👧'}
            </div>
            <div>
              <div style={{ color: '#f9fafb', fontSize: 14, fontWeight: 'bold' }}>
                {formData.name || (formData.gender === 'male' ? '남성' : '여성')}
                ({sajuData.currentAge})
              </div>
              <div style={{ color: '#93c5fd', fontSize: 11 }}>
                (양) {formData.year}년 {formData.month}월 {formData.day}일,{' '}
                {String(formData.hour).padStart(2,'0')}시 {String(formData.minute).padStart(2,'0')}분
              </div>
              <div style={{ color: '#6b7280', fontSize: 11, marginTop: 1 }}>
                {pillarToKr(sajuData.result.yearPillar)} /{' '}
                {pillarToKr(sajuData.result.monthPillar)} /{' '}
                {pillarToKr(sajuData.result.dayPillar)} /{' '}
                {pillarToKr(sajuData.result.hourPillar)}
              </div>
            </div>
          </div>

          {/* 사주 원국 */}
          <SajuChart result={sajuData.result} />
          <AiPromptButton label="* 사주원국 AI 프롬프트" />

          {/* 대운 */}
          <SectionDivider />
          <DaeunSection
            daeunData={sajuData.daeunData}
            currentAge={sajuData.currentAge}
            birthYear={formData.year}
            dayGan={sajuData.result.dayGan}
            onSelectDaeun={handleSelectDaeun}
          />
          <AiPromptButton label="* 선택한 대운 AI 프롬프트" />

          {/* 세운 */}
          <SectionDivider />
          <SectionTitle>세운(년운)</SectionTitle>
          <SeunSection
            seunList={sajuData.seunList}
            currentYear={CURRENT_YEAR}
            dayGan={sajuData.result.dayGan}
            onSelectSeun={handleSelectSeun}
            birthYear={formData.year}
            currentAge={sajuData.currentAge}
          />
          <AiPromptButton label="* 선택한 세운 AI 프롬프트" />

          {/* 월운 */}
          {wolunData && (
            <>
              <SectionDivider />
              <SectionTitle>
                {selectedSeunYear}년 ({selectedSeunYear - formData.year + 1}세) 월운 (양력)
              </SectionTitle>
              <WolunSection
                wolunList={wolunData}
                selectedYear={selectedSeunYear}
                currentYear={CURRENT_YEAR}
                currentMonth={CURRENT_MONTH}
                dayGan={sajuData.result.dayGan}
                birthYear={formData.year}
              />
              <AiPromptButton label="* 선택한 월운 AI 프롬프트" />
            </>
          )}
        </div>
      )}
    </div>
  );
}

function SectionTitle({ children }) {
  return (
    <div style={{
      textAlign: 'center',
      color: '#f9fafb',
      fontSize: 15,
      fontWeight: 'bold',
      padding: '12px 0 2px',
    }}>
      {children}
    </div>
  );
}

function SectionDivider() {
  return (
    <div style={{
      height: 1,
      background: '#1f2937',
      margin: '8px 0',
    }} />
  );
}

function AiPromptButton({ label }) {
  return (
    <div style={{ padding: '8px 12px' }}>
      <button style={{
        width: '100%',
        background: '#5b21b6',
        color: '#fff',
        border: 'none',
        borderRadius: 10,
        padding: '13px',
        fontSize: 14,
        fontWeight: 'bold',
        cursor: 'pointer',
        letterSpacing: '-0.2px',
      }}>
        {label}
      </button>
    </div>
  );
}
