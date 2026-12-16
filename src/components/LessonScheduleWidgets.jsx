import React, { useMemo, useState, useEffect } from "react";
import { Calendar, CheckCircle2, RefreshCw } from "lucide-react";

const JS_DAY_TO_CODE = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

function toLocalIsoDate(dateObj) {
  return `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, "0")}-${String(
    dateObj.getDate()
  ).padStart(2, "0")}`;
}

function addDays(dateObj, days) {
  const d = new Date(dateObj);
  d.setDate(d.getDate() + days);
  return d;
}

// Tiến tới buổi học kế tiếp theo danh sách thứ trong tuần (vd: ['WED', 'FRI']), bỏ qua ngày nghỉ.
function stepNextSession(dateObj, allowedDaysSet, skippedSet) {
  if (!allowedDaysSet || allowedDaysSet.size === 0) {
    let d = addDays(dateObj, 7);
    while (skippedSet.has(toLocalIsoDate(d))) d = addDays(d, 7);
    return d;
  }

  let d = addDays(dateObj, 1);
  let guard = 0;
  while (guard < 365) {
    const code = JS_DAY_TO_CODE[d.getDay()];
    const iso = toLocalIsoDate(d);
    if (allowedDaysSet.has(code) && !skippedSet.has(iso)) {
      return d;
    }
    d = addDays(d, 1);
    guard++;
  }
  return d;
}

function parseIso(iso) {
  if (!iso) return null;
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

/**
 * Lessons run weekly (1 session/week) or across multiple days per week (sessionsPerWeek > 1).
 * options.skippedDates  -> ["YYYY-MM-DD"]: dates/weeks with no class; lessons slide forward.
 * options.dateOverrides -> { [lessonNumber]: "YYYY-MM-DD" }: delay a lesson to a new date,
 *                          and following lessons continue from that new date.
 * options.sessionsPerWeek -> number of sessions per week (1, 2, 3...)
 * options.scheduleDays  -> ["MON", "WED", ...]
 */
export function buildLessonSchedule(
  lessons = [],
  currentLesson = 1,
  moduleStartDateStr = "2026-12-16",
  options = {}
) {
  const skipped = new Set(options.skippedDates || []);
  const overrides = options.dateOverrides || {};
  const sessionsPerWeek = Number(options.sessionsPerWeek) || 1;
  const lessonCount = sessionsPerWeek >= 2 ? 20 : 10;
  const activeDays =
    sessionsPerWeek > 1 && Array.isArray(options.scheduleDays) && options.scheduleDays.length > 0
      ? new Set(options.scheduleDays.slice(0, sessionsPerWeek))
      : null;

  const todayIso = toLocalIsoDate(new Date());

  let cursor = parseIso(moduleStartDateStr) || new Date("2026-12-16T00:00:00");
  while (
    skipped.has(toLocalIsoDate(cursor)) ||
    (activeDays && !activeDays.has(JS_DAY_TO_CODE[cursor.getDay()]))
  ) {
    cursor = addDays(cursor, 1);
  }

  const slots = new Array(lessonCount);
  const movedMap = new Array(lessonCount).fill(false);

  for (let idx = 0; idx < lessonCount; idx++) {
    const lessonNum = idx + 1;
    const explicitMove = parseIso(overrides[lessonNum]);

    if (explicitMove) {
      let d = explicitMove;
      while (skipped.has(toLocalIsoDate(d))) {
        d = activeDays ? stepNextSession(d, activeDays, skipped) : addDays(d, 7);
      }
      slots[idx] = d;
      movedMap[idx] = true;
      cursor = d;
    } else if (idx === 0) {
      slots[idx] = cursor;
    } else {
      cursor = stepNextSession(cursor, activeDays, skipped);
      slots[idx] = cursor;
    }
  }

  const rawItems = slots.map((dt, idx) => {
    const sessionNum = idx + 1;
    const lessonNum = sessionsPerWeek >= 2 ? Math.ceil(sessionNum / 2) : sessionNum;
    const partIndex = sessionsPerWeek >= 2 ? ((sessionNum - 1) % 2) + 1 : 1;
    const partTotal = sessionsPerWeek >= 2 ? 2 : 1;

    const found = lessons.find((l) => Number(l.lesson) === lessonNum);
    const finalIso = toLocalIsoDate(dt);
    const baseTitle = found?.title || `Lesson ${lessonNum}`;

    return {
      lesson: sessionNum,
      curriculumLesson: lessonNum,
      partIndex,
      partTotal,
      title: partTotal > 1 ? `${baseTitle} (${partIndex}/${partTotal})` : baseTitle,
      project: found?.project || "",
      concepts: found?.concepts || [],
      lessonUrl: found?.lessonUrl || "",
      slotDate: finalIso,
      date: finalIso,
      moved: movedMap[idx],
      displayDate: dt.toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit" }),
    };
  });

  const autoNext = rawItems.find((item) => item.date >= todayIso)?.lesson ?? lessonCount;
  const activeLessonNum = options.manualLesson
    ? Math.min(lessonCount, Math.max(1, Number(options.manualLesson)))
    : autoNext;

  return rawItems.map((item) => {
    let status = "upcoming";
    if (item.lesson < activeLessonNum) status = "completed";
    else if (item.lesson === activeLessonNum) status = "active";
    return { ...item, status };
  });
}

export function LessonProgressStrip({
  scheduledLessons = [],
  selectedLessonNumber = 1,
  onSelectLesson,
}) {
  return (
    <div className="pt-2">
      <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
        {scheduledLessons.map((item) => {
          const isSelected = Number(item.lesson) === Number(selectedLessonNumber);
          let boxStyle = "border-emerald-400 bg-white text-emerald-700 hover:bg-emerald-50";
          if (item.status === "completed") {
            boxStyle = "border-slate-300 bg-slate-200 text-slate-700 hover:bg-slate-300";
          } else if (item.status === "active") {
            boxStyle = "border-emerald-600 bg-emerald-600 text-white font-semibold";
          }

          return (
            <button
              key={item.lesson}
              type="button"
              onClick={() => onSelectLesson?.(item)}
              title={`L${item.lesson} (${item.displayDate}${item.moved ? ", delayed" : ""}): ${item.title}`}
              className={`px-1.5 py-2 rounded-sm border text-center transition cursor-pointer ${boxStyle} ${isSelected ? "ring-2 ring-slate-900 ring-offset-1" : ""
                }`}
            >
              <div className="text-[11px] font-semibold">
                L{item.curriculumLesson ?? item.lesson}
                {item.partTotal > 1 ? ` · ${item.partIndex}/${item.partTotal}` : ""}
              </div>
              <div className="text-[10px] opacity-85 mt-0.5">
                {item.displayDate}
                {item.moved ? "*" : ""}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function SidebarMonthlyCalendar({
  scheduledLessons = [],
  classLabel = "",
  onSelectLessonByDate,
  googleConnected = false,
  onConnectGoogleCalendar,
  skippedDates = [],
}) {
  const skippedSet = useMemo(() => new Set(skippedDates), [skippedDates]);
  const now = new Date();
  const todayIso = toLocalIsoDate(now);

  const [viewDate, setViewDate] = useState(() => new Date(now.getFullYear(), now.getMonth(), 1));

  useEffect(() => {
    if (!scheduledLessons || scheduledLessons.length === 0) return;
    const activeLesson =
      scheduledLessons.find((l) => l.status === "active") || scheduledLessons[0];
    if (activeLesson?.date) {
      const [y, m] = activeLesson.date.split("-").map(Number);
      if (y && m) {
        setViewDate(new Date(y, m - 1, 1));
      }
    }
  }, [scheduledLessons]);

  const lessonByDate = useMemo(() => {
    const map = {};
    scheduledLessons.forEach((l) => {
      map[l.date] = l;
    });
    return map;
  }, [scheduledLessons]);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthLabel = viewDate.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });

  const cells = [];
  for (let i = 0; i < firstDayOfMonth; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div className="mt-4 mx-2 p-3 rounded-xl border border-slate-200 bg-slate-50/70">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
          <Calendar className="w-3.5 h-3.5 text-emerald-600" />
          <span>{monthLabel}</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setViewDate(new Date(year, month - 1, 1))}
            className="px-1.5 py-0.5 text-xs rounded hover:bg-slate-200 text-slate-600 cursor-pointer"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => setViewDate(new Date(year, month + 1, 1))}
            className="px-1.5 py-0.5 text-xs rounded hover:bg-slate-200 text-slate-600 cursor-pointer"
          >
            ›
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 text-center text-[10px] font-medium text-slate-400 mb-1">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, idx) => (
          <div key={idx}>{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-0.5 text-center text-[11px]">
        {cells.map((day, idx) => {
          if (!day) return <div key={idx} className="h-6" />;

          const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const isToday = iso === todayIso;
          const matchedLesson = lessonByDate[iso];

          let dayStyle = "text-slate-600 hover:bg-slate-200/70";
          if (matchedLesson?.status === "completed") {
            dayStyle = "bg-slate-300 text-slate-700 font-semibold";
          } else if (matchedLesson?.status === "active") {
            dayStyle = "bg-emerald-600 text-white font-bold shadow-xs";
          } else if (matchedLesson?.status === "upcoming") {
            dayStyle = "border border-emerald-400 text-emerald-700 font-semibold";
          } else if (isToday) {
            dayStyle = "bg-slate-900 text-white font-bold";
          }
          const isSkipped = !matchedLesson && skippedSet.has(iso);
          if (isSkipped) dayStyle = "bg-rose-50 text-rose-500 line-through";

          return (
            <button
              key={idx}
              type="button"
              disabled={!matchedLesson}
              onClick={() => matchedLesson && onSelectLessonByDate?.(matchedLesson)}
              title={
                matchedLesson
                  ? `${classLabel ? `${classLabel} • ` : ""}L${matchedLesson.lesson}: ${matchedLesson.title}`
                  : isSkipped
                    ? `Class off (${iso})`
                    : isToday
                      ? `Today (${iso})`
                      : iso
              }
              className={`h-6 w-full rounded flex items-center justify-center transition ${dayStyle} ${isToday && matchedLesson ? "ring-2 ring-amber-400" : ""
                } ${matchedLesson ? "cursor-pointer" : "cursor-default"}`}
            >
              {day}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onConnectGoogleCalendar}
        className={`mt-2.5 w-full flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-medium border transition cursor-pointer ${googleConnected
          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
          : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
          }`}
      >
        {googleConnected ? (
          <>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Google Calendar Synced</span>
          </>
        ) : (
          <>
            <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
            <span>Connect Google Calendar</span>
          </>
        )}
      </button>
    </div>
  );
}