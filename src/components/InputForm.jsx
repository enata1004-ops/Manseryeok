import { useState } from 'react';

export default function InputForm({ onSubmit }) {
  const [form, setForm] = useState({
    name: '',
    gender: 'male',
    year: 1990,
    month: 1,
    day: 1,
    hour: 12,
    minute: 0,
    unknownTime: false,
  });

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 space-y-4">
      {/* 이름 */}
      <div>
        <label className="block text-sm text-gray-400 mb-1">이름 (선택)</label>
        <input
          type="text"
          value={form.name}
          onChange={e => set('name', e.target.value)}
          placeholder="홍길동"
          className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-yellow-400"
        />
      </div>

      {/* 성별 */}
      <div>
        <label className="block text-sm text-gray-400 mb-1">성별</label>
        <div className="flex gap-2">
          {[['male', '남성'], ['female', '여성']].map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => set('gender', val)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-colors ${
                form.gender === val
                  ? 'bg-yellow-500 border-yellow-500 text-black'
                  : 'bg-gray-800 border-gray-600 text-gray-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* 생년월일 */}
      <div>
        <label className="block text-sm text-gray-400 mb-1">생년월일</label>
        <div className="flex gap-2">
          <input
            type="number"
            value={form.year}
            onChange={e => set('year', parseInt(e.target.value))}
            min={1900} max={2049}
            className="flex-1 bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm text-center focus:outline-none focus:border-yellow-400"
            placeholder="년"
          />
          <select
            value={form.month}
            onChange={e => set('month', parseInt(e.target.value))}
            className="w-20 bg-gray-800 border border-gray-600 rounded-lg px-2 py-2 text-white text-sm text-center focus:outline-none focus:border-yellow-400"
          >
            {Array.from({length: 12}, (_, i) => i + 1).map(m => (
              <option key={m} value={m}>{m}월</option>
            ))}
          </select>
          <select
            value={form.day}
            onChange={e => set('day', parseInt(e.target.value))}
            className="w-20 bg-gray-800 border border-gray-600 rounded-lg px-2 py-2 text-white text-sm text-center focus:outline-none focus:border-yellow-400"
          >
            {Array.from({length: 31}, (_, i) => i + 1).map(d => (
              <option key={d} value={d}>{d}일</option>
            ))}
          </select>
        </div>
      </div>

      {/* 시간 */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-sm text-gray-400">출생 시각</label>
          <label className="flex items-center gap-1 text-xs text-gray-500 cursor-pointer">
            <input
              type="checkbox"
              checked={form.unknownTime}
              onChange={e => set('unknownTime', e.target.checked)}
              className="w-3 h-3"
            />
            시간 모름
          </label>
        </div>
        {!form.unknownTime && (
          <div className="flex gap-2">
            <select
              value={form.hour}
              onChange={e => set('hour', parseInt(e.target.value))}
              className="flex-1 bg-gray-800 border border-gray-600 rounded-lg px-2 py-2 text-white text-sm text-center focus:outline-none focus:border-yellow-400"
            >
              {Array.from({length: 24}, (_, i) => i).map(h => (
                <option key={h} value={h}>{String(h).padStart(2,'0')}시</option>
              ))}
            </select>
            <select
              value={form.minute}
              onChange={e => set('minute', parseInt(e.target.value))}
              className="flex-1 bg-gray-800 border border-gray-600 rounded-lg px-2 py-2 text-white text-sm text-center focus:outline-none focus:border-yellow-400"
            >
              {[0,10,20,30,40,50].map(m => (
                <option key={m} value={m}>{String(m).padStart(2,'0')}분</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* 제출 */}
      <button
        type="submit"
        className="w-full bg-yellow-500 hover:bg-yellow-400 text-black font-bold py-3 rounded-xl text-base transition-colors"
      >
        만세력 보기
      </button>
    </form>
  );
}
