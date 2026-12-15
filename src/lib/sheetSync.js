const SHEET_WEB_APP_URL = import.meta.env.VITE_SHEET_WEB_APP_URL || '';

export function formatTodayDDMM(date = new Date()) {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}`;
}

export async function fetchRosterFromSheet() {
  if (!SHEET_WEB_APP_URL) {
    throw new Error('Thiếu VITE_SHEET_WEB_APP_URL');
  }
  const res = await fetch(SHEET_WEB_APP_URL);
  const data = await res.json();
  if (!data.ok) {
    throw new Error(data.error || 'Lỗi đọc roster từ Sheet');
  }

  return data.roster.map((item) => ({
    studentId: item.studentId,
    studentName: item.studentName,
    classCode: item.classCode,
    classTime: item.classTime,
    className: item.className,
    classDate: item.classDate,
    studyingApp: item.studyingApp,
    status: item.status,
    archived: !item.isActive,
    archivedReason: item.archivedReason
  }));
}

export async function pushFeedbackToSheet({
  studentId,
  studentName = '',
  classCode = '',
  dateStr = formatTodayDDMM(),
  fullDateISO = '',
  knowledge = '',
  feedback = ''
}) {
  if (!SHEET_WEB_APP_URL) return { ok: false, skipped: true };

  await fetch(SHEET_WEB_APP_URL, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({
      studentId,
      studentName,
      classCode,
      dateStr,
      fullDateISO,
      knowledge,
      feedback
    })
  });

  return { ok: true };
}