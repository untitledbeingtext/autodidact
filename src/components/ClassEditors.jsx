import React, { useMemo, useState } from 'react';
import { X } from 'lucide-react';

const inputCls =
  'w-full px-3 py-2 text-xs border border-[#e5e7eb] rounded-sm bg-white focus:outline-none focus:border-[#111827] disabled:bg-[#f3f4f6] disabled:text-[#6b7280]';

const DAY_CODES = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

const normTrack = t => String(t || '').trim().toUpperCase();

function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

function ModalShell({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white border border-[#e5e7eb] rounded-sm max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 space-y-3 shadow-lg">
        <div className="flex items-center justify-between border-b border-[#f1f3f5] pb-2.5">
          <h3 className="text-sm text-[#111827]">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="w-6 h-6 flex items-center justify-center border border-[#e5e7eb] rounded-sm cursor-pointer hover:bg-[#f3f4f6]"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="block text-[11px] text-[#374151] mb-1">{label}</span>
      {children}
      {hint && <span className="block text-[11px] text-[#6b7280] mt-1">{hint}</span>}
    </label>
  );
}

/* --------------------------------------------------------------------------
   Add / edit a class
   -------------------------------------------------------------------------- */
export function ClassFormModal({
  mode, // 'add' | 'edit'
  initial,
  tracks,
  modules,
  daysOfSchedule, // (scheduleString) => ['MON', ...]
  onSubmit,
  onClose
}) {
  const isEdit = mode === 'edit';
  const initialDays = daysOfSchedule ? daysOfSchedule(initial?.schedule || '') : [];

  const [form, setForm] = useState({
    name: initial?.name || '',
    track: initial?.track || tracks[0] || '',
    level: initial?.level || '',
    sessionsPerWeek:
      initial?.sessionsPerWeek || (initialDays.length > 1 ? initialDays.length : 1),
    schedule: initial?.schedule || '',
    capacity: initial?.capacity ?? 6,
    moduleStartDate: initial?.moduleStartDate || initial?.nextSessionDate || todayIso(),
    meetLink: initial?.meetLink || '',
    studyingApp: initial?.studyingApp || '',
    moduleId: initial?.moduleId || ''
  });

  const [error, setError] = useState('');

  const set = key => e => setForm(f => ({ ...f, [key]: e.target.value }));

  const trackModules = useMemo(
    () => modules.filter(m => normTrack(m.track) === normTrack(form.track)),
    [modules, form.track]
  );

  const sessionsPerWeek = Number(form.sessionsPerWeek) || 1;
  const scheduleDays = daysOfSchedule ? daysOfSchedule(form.schedule) : [];
  const dateObj = new Date(`${form.moduleStartDate}T00:00:00`);
  const dateDay = Number.isNaN(dateObj.getTime()) ? null : DAY_CODES[(dateObj.getDay() + 6) % 7];

  const weekdayMismatch =
    scheduleDays.length > 0 && dateDay && !scheduleDays.includes(dateDay);
  const countMismatch =
    scheduleDays.length > 0 && scheduleDays.length !== sessionsPerWeek;

  const handleSubmit = e => {
    e.preventDefault();
    const enrolled = (initial?.enrolledIds || []).length;
    if (!form.name.trim()) return setError('Class name is required.');
    if (!form.track) return setError('Pick a track.');
    if (scheduleDays.length === 0) {
      return setError(
        sessionsPerWeek > 1
          ? 'Nhập đủ các thứ trong tuần, ví dụ: "WED + FRI 6:30-7:30PM" hoặc "TUE + THU 7-8PM".'
          : 'Schedule must include a weekday, e.g. "T4 18:00-19:30" or "WED 6PM-7:30PM".'
      );
    }
    if (sessionsPerWeek > 1 && scheduleDays.length < sessionsPerWeek) {
      return setError(
        `Bạn đang chọn ${sessionsPerWeek} buổi/tuần nhưng Weekly slot mới có ${scheduleDays.length} thứ (${scheduleDays.join(', ')}).`
      );
    }
    if (Number.isNaN(dateObj.getTime())) {
      return setError('Pick a valid start date for Lesson 1.');
    }
    const capacity = Number(form.capacity);
    if (!Number.isFinite(capacity) || capacity < 1) return setError('Capacity must be at least 1.');
    if (capacity < enrolled) {
      return setError(`${enrolled} students are already enrolled, so capacity can't be lower.`);
    }

    setError('');
    onSubmit({
      ...form,
      name: form.name.trim(),
      level: form.level.trim(),
      sessionsPerWeek,
      schedule: form.schedule.trim(),
      meetLink: form.meetLink.trim(),
      studyingApp: form.studyingApp.trim(),
      capacity
    });
  };

  return (
    <ModalShell title={isEdit ? `Edit class • ${initial?.name || ''}` : 'New class'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2">
            <Field
              label="Module start date (Lesson 1)"
              hint={
                sessionsPerWeek >= 2
                  ? `Hệ thống tự rải 20 buổi theo ${sessionsPerWeek} buổi/tuần (${scheduleDays.join(' + ') || 'các thứ đã chọn'}) và tự lùi khi có buổi nghỉ.`
                  : 'Hệ thống tự tính 10 buổi hàng tuần từ ngày này và tự lùi khi có buổi nghỉ.'
              }
            >
              <input
                type="date"
                className={inputCls}
                value={form.moduleStartDate}
                onChange={set('moduleStartDate')}
              />
            </Field>
            {weekdayMismatch && (
              <div className="text-[11px] text-[#854d0e] mt-1">
                Heads up: ngày này là {dateDay}, không nằm trong lịch ({scheduleDays.join(', ')}).
              </div>
            )}
          </div>

          <Field label="Track" hint={isEdit ? 'Track is fixed after the class is created.' : undefined}>
            <select
              className={inputCls}
              value={form.track}
              onChange={set('track')}
              disabled={isEdit}
            >
              {tracks.map(t => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Level">
            <input
              className={inputCls}
              value={form.level}
              onChange={set('level')}
              placeholder="e.g. Type 1"
            />
          </Field>

          <Field label="Sessions / week">
            <select
              className={inputCls}
              value={form.sessionsPerWeek}
              onChange={e =>
                setForm(f => ({ ...f, sessionsPerWeek: Number(e.target.value) }))
              }
            >
              <option value={1}>1 buổi / tuần</option>
              <option value={2}>2 buổi / tuần</option>
              <option value={3}>3 buổi / tuần</option>
            </select>
          </Field>

          <Field label="Capacity">
            <input
              type="number"
              min="1"
              className={inputCls}
              value={form.capacity}
              onChange={set('capacity')}
            />
          </Field>

          <div className="col-span-2">
            <Field
              label="Weekly slot"
              hint={
                sessionsPerWeek > 1
                  ? 'Ghi đủ các thứ trong tuần, VD: "WED + FRI 6:30-7:30PM" hoặc "TUE + THU 7-8PM"'
                  : 'Format: "T4 18:00-19:30" hoặc "WED 6:30-7:30PM"'
              }
            >
              <input
                className={inputCls}
                value={form.schedule}
                onChange={set('schedule')}
                placeholder={
                  sessionsPerWeek > 1 ? 'WED + FRI 6:30-7:30PM' : 'T4 18:00-19:30'
                }
              />
            </Field>
            {countMismatch && (
              <div className="text-[11px] text-[#854d0e] mt-1">
                Lưu ý: Đang chọn {sessionsPerWeek} buổi/tuần nhưng lịch đang có {scheduleDays.length} thứ ({scheduleDays.join(', ')}).
              </div>
            )}
          </div>

          <div className="col-span-2">
            <Field label="Module">
              <select className={inputCls} value={form.moduleId} onChange={set('moduleId')}>
                <option value="">First module of the track</option>
                {trackModules.map(m => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <div className="col-span-2">
            <Field
              label="Module start date (Lesson 1)"
              hint={
                sessionsPerWeek > 1
                  ? `Hệ thống tự rải 10 buổi theo ${sessionsPerWeek} buổi/tuần (${scheduleDays.join(' + ') || 'các thứ đã chọn'}) và tự lùi khi có buổi nghỉ.`
                  : 'Hệ thống tự tính 10 buổi hàng tuần từ ngày này và tự lùi khi có buổi nghỉ.'
              }
            >
              <input
                type="date"
                className={inputCls}
                value={form.moduleStartDate}
                onChange={set('moduleStartDate')}
              />
            </Field>
            {weekdayMismatch && (
              <div className="text-[11px] text-[#854d0e] mt-1">
                Heads up: ngày này là {dateDay}, không nằm trong lịch ({scheduleDays.join(', ')}).
              </div>
            )}
          </div>

          <Field label="Classroom app">
            <input
              className={inputCls}
              value={form.studyingApp}
              onChange={set('studyingApp')}
              placeholder="e.g. ClassIn"
            />
          </Field>

          <Field label="Meeting link">
            <input
              className={inputCls}
              value={form.meetLink}
              onChange={set('meetLink')}
              placeholder="https://..."
            />
          </Field>
        </div>

        {error && <div className="text-xs text-[#991b1b]">{error}</div>}

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 text-xs border border-[#e5e7eb] rounded-sm cursor-pointer hover:bg-[#f9fafb]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-3 py-1.5 text-xs bg-[#111827] text-white rounded-sm cursor-pointer hover:bg-[#1f2937]"
          >
            {isEdit ? 'Save changes' : 'Create class'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

/* --------------------------------------------------------------------------
   Add students to a class (pick existing, or create a new one)
   -------------------------------------------------------------------------- */
export function AddStudentModal({ cls, candidates, onAddExisting, onCreateNew, onClose }) {
  const [tab, setTab] = useState('existing');
  const [query, setQuery] = useState('');
  const [sameTrackOnly, setSameTrackOnly] = useState(true);
  const [newStudent, setNewStudent] = useState({ name: '', age: '', studentType: 'Type 1' });
  const [error, setError] = useState('');

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return candidates
      .filter(c => !sameTrackOnly || normTrack(c.track) === normTrack(cls.track))
      .filter(c => !q || String(c.name).toLowerCase().includes(q))
      .sort((a, b) => String(a.name).localeCompare(String(b.name)));
  }, [candidates, query, sameTrackOnly, cls.track]);

  const enrolled = (cls.enrolledIds || []).length;

  const handleCreate = e => {
    e.preventDefault();
    if (!newStudent.name.trim()) return setError('Student name is required.');
    setError('');
    onCreateNew({ ...newStudent, name: newStudent.name.trim() });
    setNewStudent({ name: '', age: '', studentType: 'Type 1' });
  };

  return (
    <ModalShell title={`Add students • ${cls.name} (${enrolled}/${cls.capacity})`} onClose={onClose}>
      <div className="flex gap-1.5">
        {[
          ['existing', 'Existing student'],
          ['new', 'New student']
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`px-2.5 py-1 text-xs border rounded-sm cursor-pointer ${tab === id
              ? 'bg-[#111827] text-white border-[#111827]'
              : 'bg-white text-[#374151] border-[#e5e7eb] hover:bg-[#f3f4f6]'
              }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'existing' ? (
        <div className="space-y-2.5">
          <input
            className={inputCls}
            placeholder="Search by name..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            autoFocus
          />
          <label className="flex items-center gap-1.5 text-[11px] text-[#374151] cursor-pointer">
            <input
              type="checkbox"
              checked={sameTrackOnly}
              onChange={e => setSameTrackOnly(e.target.checked)}
            />
            Only {cls.track} students
          </label>

          <div className="divide-y divide-[#f1f3f5] border border-[#e5e7eb] rounded-sm max-h-[40vh] overflow-y-auto">
            {list.map(c => (
              <div key={c.id} className="px-3 py-2 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs text-[#111827] truncate">{c.name}</div>
                  <div className="text-[11px] text-[#6b7280] truncate">
                    {c.track || '—'} • {c.studentType || 'Type 1'}
                    {c.age ? ` • ${c.age} yrs` : ''}
                    {c.currentClassName ? ` • now in ${c.currentClassName}` : ''}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onAddExisting(c.id)}
                  className="px-2.5 py-1 text-[11px] bg-[#111827] text-white rounded-sm cursor-pointer hover:bg-[#1f2937] shrink-0"
                >
                  Add
                </button>
              </div>
            ))}
            {list.length === 0 && (
              <div className="p-4 text-center text-xs text-[#6b7280]">No matching students.</div>
            )}
          </div>
        </div>
      ) : (
        <form onSubmit={handleCreate} className="space-y-3">
          <Field label="Student name">
            <input
              className={inputCls}
              value={newStudent.name}
              onChange={e => setNewStudent(s => ({ ...s, name: e.target.value }))}
              autoFocus
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Age">
              <input
                type="number"
                min="3"
                className={inputCls}
                value={newStudent.age}
                onChange={e => setNewStudent(s => ({ ...s, age: e.target.value }))}
              />
            </Field>
            <Field label="Type">
              <select
                className={inputCls}
                value={newStudent.studentType}
                onChange={e => setNewStudent(s => ({ ...s, studentType: e.target.value }))}
              >
                <option>Type 1</option>
                <option>Type 2</option>
              </select>
            </Field>
          </div>
          <div className="text-[11px] text-[#6b7280]">
            Created in track {cls.track} and enrolled in this class straight away.
          </div>
          {error && <div className="text-xs text-[#991b1b]">{error}</div>}
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-3 py-1.5 text-xs bg-[#111827] text-white rounded-sm cursor-pointer hover:bg-[#1f2937]"
            >
              Create & enroll
            </button>
          </div>
        </form>
      )}

      <div className="flex justify-end pt-1">
        <button
          type="button"
          onClick={onClose}
          className="px-3 py-1.5 text-xs border border-[#e5e7eb] rounded-sm cursor-pointer hover:bg-[#f9fafb]"
        >
          Done
        </button>
      </div>
    </ModalShell>
  );
}