import React, { useState, useMemo, useEffect } from 'react';
import {
  Video,
  Check,
  Plus,
  Download,
  Copy,
  ExternalLink,
  Database,
  HelpCircle,
  LogIn,
  Send,
  RotateCcw,
  Users,
  ClipboardCheck,
  TrendingUp,
  MessageSquarePlus
} from 'lucide-react';

import curriculumData from './data/curriculum.json';
import INITIAL_CLASSES from './data/classes.json';
import INITIAL_STUDENTS from './data/students.json';
import MODULES_DATA from './data/modules.json';
import {
  buildLessonSchedule,
  LessonProgressStrip,
  SidebarMonthlyCalendar
} from './components/LessonScheduleWidgets';

const TRIAL_STUDENT_MODULES = import.meta.glob('./data/trial_students.json', {
  eager: true
});
const INITIAL_TRIAL_STUDENTS = Array.isArray(
  TRIAL_STUDENT_MODULES['./data/trial_students.json']?.default
)
  ? TRIAL_STUDENT_MODULES['./data/trial_students.json'].default
  : (INITIAL_STUDENTS || []).filter(s => s.sessionCategory === 'trial');

const {
  phases: PHASES,
  type1Criteria: TYPE_1_CRITERIA,
  type2Criteria: TYPE_2_CRITERIA,
  quickIssues: QUICK_ISSUES
} = curriculumData;

const MODULES = [...MODULES_DATA].sort(
  (a, b) => String(a.track).localeCompare(String(b.track)) || a.order - b.order
);

function normalizeTrack(track) {
  return String(track || '').trim().toUpperCase();
}

// Starting module suggested from the trial result (the teacher can still change it)
const PLACEMENT_RULES = {
  PYTHON: { 'Type 1': 'python-m1', 'Type 2': 'python-m2' },
  SCRATCH: { 'Type 1': 'scratch-m1', 'Type 2': 'scratch-m2' },
  CODECOMBAT: { 'Type 1': 'codecombat-m1', 'Type 2': 'codecombat-m2' },
  BLOCKY: { 'Type 1': 'blocky-m1', 'Type 2': 'blocky-m2' }
};

const PLACEMENT_HINTS = {
  PYTHON: {
    'Type 1': 'Rock paper scissors: can repeat if-then-else and work out all 9 cases.',
    'Type 2': 'Rock paper scissors: can create while gameOn. Placed in mod 2 because mod 2 has define.'
  },
  SCRATCH: {
    'Type 1':
      'Cat and Mouse: green flag → forever move 10 steps → point towards the target → stop on touch. Can repeat it, then move on to variables.',
    'Type 2':
      'Cat and Mouse upgraded with variables (speed-up) and lists. Defaults to mod 2; adjust if the student can do more.'
  }
};

function suggestedModuleId(student) {
  const candidateId =
    PLACEMENT_RULES[normalizeTrack(student?.track)]?.[student?.studentType || 'Type 1'];
  if (!candidateId) return null;
  return MODULES.some(m => m.id === candidateId) ? candidateId : null;
}

const STORAGE_KEY = 'autodidact-workspace-v2';

function loadSavedWorkspace() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// Merge saved runtime edits (moduleId, currentLesson, nextSessionDate, lessonLog) onto INITIAL_CLASSES
function mergeClassesWithSaved(savedClasses) {
  if (!Array.isArray(savedClasses) || savedClasses.length === 0) return INITIAL_CLASSES;
  const savedMap = new Map(savedClasses.map(c => [c.id, c]));
  return INITIAL_CLASSES.map(baseCls => {
    const prev = savedMap.get(baseCls.id);
    if (!prev) return baseCls;
    return {
      ...baseCls,
      moduleId: prev.moduleId ?? baseCls.moduleId,
      currentLesson: prev.currentLesson ?? baseCls.currentLesson,
      nextSessionDate: prev.nextSessionDate ?? baseCls.nextSessionDate,
      lessonLog: prev.lessonLog ?? baseCls.lessonLog
    };
  });
}

const SAVED_WORKSPACE = loadSavedWorkspace();

const NAV_SECTIONS = [
  { id: 'trial', label: 'Trial Class', icon: ClipboardCheck },
  { id: 'classes', label: 'Classes', icon: Users },
  { id: 'progression', label: "Student's Progression", icon: TrendingUp },
  { id: 'feedback', label: 'Form and Feedback', icon: MessageSquarePlus }
];

function parseStudentYearAndDate(student) {
  const raw = String(student.trialTime || '');
  const slashMatch = raw.match(/(\d{1,2})\/(\d{1,2})\/(20\d{2})/);
  if (slashMatch) {
    const d = Number(slashMatch[1]);
    const m = Number(slashMatch[2]);
    const y = Number(slashMatch[3]);
    return {
      year: String(y),
      shortDate: `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}`,
      fullDate: `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`,
      timestamp: Date.UTC(y, m - 1, d)
    };
  }

  const idMatch = String(student.id || '').match(/TRIAL-(\d{1,2})(\d{2})(20\d{2})/);
  if (idMatch) {
    const d = Number(idMatch[1]);
    const m = Number(idMatch[2]);
    const y = Number(idMatch[3]);
    return {
      year: String(y),
      shortDate: `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}`,
      fullDate: `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`,
      timestamp: Date.UTC(y, m - 1, d)
    };
  }

  return {
    year: '2026',
    shortDate: raw.slice(0, 8) || '--/--',
    fullDate: raw || '--/--/----',
    timestamp: 0
  };
}

const DAY_ORDER = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

const DAY_ALIASES = {
  T2: 'MON',
  MON: 'MON',
  MONDAY: 'MON',
  T3: 'TUE',
  TUE: 'TUE',
  TUESDAY: 'TUE',
  T4: 'WED',
  WED: 'WED',
  WEDNESDAY: 'WED',
  T5: 'THU',
  THU: 'THU',
  THURSDAY: 'THU',
  T6: 'FRI',
  FRI: 'FRI',
  FRIDAY: 'FRI',
  T7: 'SAT',
  SAT: 'SAT',
  SATURDAY: 'SAT',
  CN: 'SUN',
  SUN: 'SUN',
  SUNDAY: 'SUN'
};

const DAY_LABELS = {
  MON: 'Monday',
  TUE: 'Tuesday',
  WED: 'Wednesday',
  THU: 'Thursday',
  FRI: 'Friday',
  SAT: 'Saturday',
  SUN: 'Sunday'
};

function scheduleToMinutes(h, m, meridiem) {
  let hh = h;
  if (meridiem === 'PM') hh = (h % 12) + 12;
  else if (meridiem === 'AM') hh = h % 12;
  return hh * 60 + m;
}

function formatMinutes(total) {
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

function parseSchedule(schedule) {
  const raw = String(schedule || '').trim();
  const dayMatch = raw.match(
    /^(T[2-7]|CN|MON(?:DAY)?|TUE(?:SDAY)?|WED(?:NESDAY)?|THU(?:RSDAY)?|FRI(?:DAY)?|SAT(?:URDAY)?|SUN(?:DAY)?)\b/i
  );
  const normalizedDay = dayMatch ? DAY_ALIASES[dayMatch[1].toUpperCase()] || null : null;

  const timePart = dayMatch ? raw.slice(dayMatch[0].length) : raw;

  const found = [...timePart.matchAll(/(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?/gi)].map(x => ({
    h: Number(x[1]),
    m: x[2] ? Number(x[2]) : 0,
    ap: x[3] ? x[3].toUpperCase() : null
  }));

  let startMinutes = Infinity;
  let endMinutes = null;

  if (found.length > 0) {
    const first = found[0];
    const last = found[found.length - 1];

    const inferredLastAp =
      last.ap || (last.h >= 1 && last.h <= 11 ? 'PM' : null);

    if (found.length > 1) {
      endMinutes = scheduleToMinutes(last.h, last.m, inferredLastAp);
    }

    const inferredFirstAp = first.ap || (found.length > 1 ? inferredLastAp : null);
    startMinutes = scheduleToMinutes(first.h, first.m, inferredFirstAp);

    if (!first.ap && inferredLastAp === 'PM' && endMinutes !== null && startMinutes > endMinutes) {
      startMinutes = scheduleToMinutes(first.h, first.m, 'AM');
    }
  }

  return {
    day: normalizedDay,
    startMinutes,
    timeLabel: Number.isFinite(startMinutes)
      ? endMinutes !== null
        ? `${formatMinutes(startMinutes)} – ${formatMinutes(endMinutes)}`
        : formatMinutes(startMinutes)
      : raw || '—'
  };
}

export default function App() {
  const [activeTab, setActiveTab] = useState('trial');
  const [students, setStudents] = useState(SAVED_WORKSPACE?.students || INITIAL_STUDENTS);
  const [trialStudents, setTrialStudents] = useState(
    SAVED_WORKSPACE?.trialStudents || INITIAL_TRIAL_STUDENTS
  );
  const [classes, setClasses] = useState(() => mergeClassesWithSaved(SAVED_WORKSPACE?.classes));
  const [selectedStudentId, setSelectedStudentId] = useState(
    (INITIAL_TRIAL_STUDENTS[0] || INITIAL_STUDENTS[0])?.id || ''
  );

  // Only highlight class sessions after user clicks a class in Classes tab
  const [hasSelectedClass, setHasSelectedClass] = useState(false);
  // Per-class progress map: { [classId]: { moduleId, lessonNumber, anchorDate } }
  const [classProgressMap, setClassProgressMap] = useState({});
  const [googleConnected, setGoogleConnected] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ students, trialStudents, classes }));
    } catch {
      // storage unavailable or full: keep working in memory
    }
  }, [students, trialStudents, classes]);

  const [showSchemaModal, setShowSchemaModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [copiedJson, setCopiedJson] = useState(false);
  const [toast, setToast] = useState(null);

  const [customIssueInput, setCustomIssueInput] = useState('');
  const [feedbackDraft, setFeedbackDraft] = useState('');
  const [parentRating, setParentRating] = useState(5);

  const enrichStudentList = list =>
    (list || []).map(s => {
      const dateInfo = parseStudentYearAndDate(s);
      const hasFeedback = Array.isArray(s.feedbackLog) && s.feedbackLog.length > 0;
      const hasChecked = Object.values(s.assessment?.checkedCriteria || {}).some(Boolean);
      return {
        ...s,
        _year: dateInfo.year,
        _shortDate: dateInfo.shortDate,
        _fullDate: dateInfo.fullDate,
        _timestamp: dateInfo.timestamp,
        isDone: Boolean(s.isDone ?? (hasFeedback || hasChecked))
      };
    });

  const enrichedStudents = useMemo(() => enrichStudentList(students), [students]);
  const enrichedTrialStudents = useMemo(() => enrichStudentList(trialStudents), [trialStudents]);

  const activeSourceStudents = activeTab === 'trial' ? enrichedTrialStudents : enrichedStudents;

  const availableYears = useMemo(() => {
    const years = Array.from(new Set(activeSourceStudents.map(s => s._year).filter(Boolean)));
    return years.length > 0 ? years.sort((a, b) => Number(b) - Number(a)) : ['2026'];
  }, [activeSourceStudents]);

  const [selectedYear, setSelectedYear] = useState(() => availableYears[0] || '2026');

  useEffect(() => {
    if (!availableYears.includes(selectedYear)) {
      setSelectedYear(availableYears[0] || '2026');
    }
  }, [availableYears, selectedYear]);

  const assignedStudentIds = useMemo(() => {
    const ids = new Set();
    classes.forEach(c => (c.enrolledIds || []).forEach(id => ids.add(id)));
    enrichedStudents.forEach(s => {
      if (s.assignedClassId) ids.add(s.id);
    });
    enrichedTrialStudents.forEach(s => {
      if (s.assignedClassId) ids.add(s.id);
    });
    return ids;
  }, [classes, enrichedStudents, enrichedTrialStudents]);

  const visibleStudents = useMemo(() => {
    const baseList =
      activeTab === 'trial'
        ? enrichedTrialStudents.filter(
          s => s._year === selectedYear && !assignedStudentIds.has(s.id)
        )
        : enrichedStudents.filter(s => s._year === selectedYear);
    return baseList.sort((a, b) => b._timestamp - a._timestamp);
  }, [activeTab, enrichedTrialStudents, enrichedStudents, selectedYear, assignedStudentIds]);

  useEffect(() => {
    if (visibleStudents.length === 0) return;
    const existsInList = visibleStudents.some(s => s.id === selectedStudentId);
    if (!existsInList) {
      setSelectedStudentId(visibleStudents[0].id);
    }
  }, [visibleStudents, selectedStudentId]);

  const [selectedTrack, setSelectedTrack] = useState('');
  const [selectedClassId, setSelectedClassId] = useState('');
  const [lessonDrafts, setLessonDrafts] = useState({});

  const allTracks = useMemo(() => {
    const list = [];
    classes.forEach(c => {
      const t = String(c.track || '').trim();
      const isAllUpper = t && t === t.toUpperCase() && /[A-Z]/.test(t);
      if (isAllUpper && !list.includes(t)) list.push(t);
    });
    return list;
  }, [classes]);

  const activeTrack = allTracks.includes(selectedTrack) ? selectedTrack : allTracks[0] || '';

  const classGroups = useMemo(() => {
    const buckets = new Map();
    classes
      .filter(c => c.track === activeTrack)
      .forEach(c => {
        const sched = parseSchedule(c.schedule);
        const key = sched.day || 'OTHER';
        if (!buckets.has(key)) buckets.set(key, []);
        buckets.get(key).push({ ...c, _sched: sched });
      });
    return [...DAY_ORDER, 'OTHER']
      .filter(k => buckets.has(k))
      .map(k => ({
        day: k,
        label: DAY_LABELS[k] || 'Other',
        classes: buckets
          .get(k)
          .sort(
            (a, b) =>
              a._sched.startMinutes - b._sched.startMinutes ||
              String(a.name).localeCompare(String(b.name))
          )
      }));
  }, [classes, activeTrack]);

  const visibleClasses = useMemo(() => classGroups.flatMap(g => g.classes), [classGroups]);

  const activeClass = useMemo(
    () => visibleClasses.find(c => c.id === selectedClassId) || visibleClasses[0] || null,
    [visibleClasses, selectedClassId]
  );

  const activeClassStudents = useMemo(() => {
    if (!activeClass) return [];
    return (activeClass.enrolledIds || []).map(
      id => enrichedStudents.find(s => s.id === id) || { id, name: id, _missing: true }
    );
  }, [activeClass, enrichedStudents]);

  const classModules = activeClass
    ? MODULES.filter(m => normalizeTrack(m.track) === normalizeTrack(activeClass.track))
    : [];

  const getClassProgress = cls => {
    if (!cls) {
      return {
        moduleId: MODULES[0]?.id || '',
        lessonNumber: 1,
        anchorDate: '2026-12-16'
      };
    }
    const saved = classProgressMap[cls.id];
    const trackMods = MODULES.filter(
      m => normalizeTrack(m.track) === normalizeTrack(cls.track)
    );
    return {
      moduleId: saved?.moduleId || cls.moduleId || trackMods[0]?.id || '',
      lessonNumber: saved?.lessonNumber ?? cls.currentLesson ?? 1,
      anchorDate: saved?.anchorDate || cls.nextSessionDate || '2026-12-16'
    };
  };

  const currentClassProgress = getClassProgress(activeClass);

  const activeModule =
    classModules.find(m => m.id === currentClassProgress.moduleId) ||
    classModules[0] ||
    null;

  const nextModule = activeModule
    ? classModules.find(m => m.order === activeModule.order + 1) || null
    : null;

  const scheduledLessons = useMemo(
    () =>
      buildLessonSchedule(
        activeModule?.lessons || [],
        currentClassProgress.lessonNumber,
        currentClassProgress.anchorDate
      ),
    [activeModule, currentClassProgress.lessonNumber, currentClassProgress.anchorDate]
  );

  const activeLessonObj =
    scheduledLessons.find(l => l.lesson === currentClassProgress.lessonNumber) ||
    scheduledLessons[0] ||
    null;

  const emptyLessonDraft = { content: '', feedback: {} };
  const lessonDraft = (activeClass && lessonDrafts[activeClass.id]) || emptyLessonDraft;
  const canSaveLesson =
    lessonDraft.content.trim() !== '' ||
    Object.values(lessonDraft.feedback).some(t => t.trim() !== '');

  const activeStudent = useMemo(() => {
    return (
      visibleStudents.find(s => s.id === selectedStudentId) ||
      activeSourceStudents.find(s => s.id === selectedStudentId) ||
      visibleStudents[0] ||
      activeSourceStudents[0] ||
      null
    );
  }, [visibleStudents, activeSourceStudents, selectedStudentId]);

  const triggerToast = msg => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const handleConnectGoogleCalendar = () => {
    setGoogleConnected(prev => {
      const next = !prev;
      triggerToast(
        next ? 'Connected to Google Calendar' : 'Disconnected Google Calendar'
      );
      return next;
    });
  };

  const updateStudentById = (studentId, updater) => {
    setStudents(prev => prev.map(s => (s.id === studentId ? updater(s) : s)));
    setTrialStudents(prev => prev.map(s => (s.id === studentId ? updater(s) : s)));
  };

  const updateActiveStudent = updater => {
    if (!activeStudent) return;
    updateStudentById(activeStudent.id, updater);
  };

  const handleToggleDone = (e, studentId, currentDone) => {
    e.stopPropagation();
    updateStudentById(studentId, stu => ({ ...stu, isDone: !currentDone }));
  };

  const handleToggleCriterion = critId => {
    updateActiveStudent(s => ({
      ...s,
      assessment: {
        ...(s.assessment || {}),
        checkedCriteria: {
          ...(s.assessment?.checkedCriteria || {}),
          [critId]: !s.assessment?.checkedCriteria?.[critId]
        }
      }
    }));
  };

  const handleToggleIssue = issueText => {
    updateActiveStudent(s => {
      const current = s.selectedIssues || [];
      const exists = current.includes(issueText);
      const nextIssues = exists
        ? current.filter(i => i !== issueText)
        : [...current, issueText];
      const shouldNeedMentor =
        issueText === 'Cần Mentor kèm sát 2 buổi đầu'
          ? !exists
          : Boolean(s.assessment?.needMentor);

      return {
        ...s,
        selectedIssues: nextIssues,
        assessment: {
          ...(s.assessment || {}),
          needMentor: shouldNeedMentor
        }
      };
    });
  };

  const handleAddCustomIssue = e => {
    e.preventDefault();
    if (!customIssueInput.trim()) return;
    const text = customIssueInput.trim();
    updateActiveStudent(s => {
      const current = s.selectedIssues || [];
      return {
        ...s,
        selectedIssues: current.includes(text) ? current : [...current, text]
      };
    });
    setCustomIssueInput('');
  };

  const handleSetClassModule = (classId, moduleId) => {
    setClasses(prev =>
      prev.map(c => (c.id === classId ? { ...c, moduleId: moduleId || null } : c))
    );
  };

  const handleChangeModuleForClass = (classId, newModuleId) => {
    handleSetClassModule(classId, newModuleId);
    setClassProgressMap(prev => ({
      ...prev,
      [classId]: {
        ...(prev[classId] || {}),
        moduleId: newModuleId,
        lessonNumber: 1
      }
    }));
  };

  const handleSelectLessonForActiveClass = lessonNum => {
    if (!activeClass) return;
    setClassProgressMap(prev => ({
      ...prev,
      [activeClass.id]: {
        ...(prev[activeClass.id] || currentClassProgress),
        moduleId: activeModule?.id || currentClassProgress.moduleId,
        lessonNumber: lessonNum
      }
    }));
  };

  const handleToggleKnowledge = (studentId, moduleId, item) => {
    updateStudentById(studentId, stu => {
      const current = stu.moduleProgress?.[moduleId] || {};
      return {
        ...stu,
        moduleProgress: {
          ...(stu.moduleProgress || {}),
          [moduleId]: { ...current, [item]: !current[item] }
        }
      };
    });
  };

  const updateLessonDraft = updater => {
    if (!activeClass) return;
    setLessonDrafts(prev => {
      const current = prev[activeClass.id] || { content: '', feedback: {} };
      return { ...prev, [activeClass.id]: updater(current) };
    });
  };

  const handleLessonContentChange = text => {
    updateLessonDraft(d => ({ ...d, content: text }));
  };

  const handleLessonFeedbackChange = (studentId, text) => {
    updateLessonDraft(d => ({ ...d, feedback: { ...d.feedback, [studentId]: text } }));
  };

  const handleSaveLesson = e => {
    e.preventDefault();
    if (!activeClass || !canSaveLesson) return;
    const studentFeedback = {};
    Object.entries(lessonDraft.feedback).forEach(([sid, text]) => {
      if (text.trim()) studentFeedback[sid] = text.trim();
    });
    const entry = {
      id: `LS-${Date.now()}`,
      date: new Date().toLocaleDateString('en-GB'),
      content: lessonDraft.content.trim(),
      studentFeedback
    };
    setClasses(prev =>
      prev.map(c =>
        c.id === activeClass.id ? { ...c, lessonLog: [entry, ...(c.lessonLog || [])] } : c
      )
    );
    setLessonDrafts(prev => ({ ...prev, [activeClass.id]: { content: '', feedback: {} } }));
    triggerToast('Lesson saved');
  };

  const handleCheckupVerdict = (checkupId, verdict) => {
    const currentIdx = PHASES.findIndex(p => p.id === activeStudent.studyPlan?.currentPhase);
    const currentPhaseObj = PHASES[currentIdx] || PHASES[0];

    updateActiveStudent(s => {
      if (verdict === 'Fail') {
        return {
          ...s,
          assessment: { ...(s.assessment || {}), needMentor: true },
          studyPlan: {
            ...(s.studyPlan || {}),
            completedPhases: (s.studyPlan?.completedPhases || []).filter(
              p => p !== s.studyPlan?.currentPhase
            )
          },
          checkUps: (s.checkUps || []).map(c =>
            c.id === checkupId
              ? {
                ...c,
                status: 'Fail',
                remediationActive: true,
                masteryChallenge: `Mastery Challenge: Review [${currentPhaseObj.title}]`
              }
              : c
          )
        };
      } else {
        const nextIdx = Math.min(currentIdx + 1, PHASES.length - 1);
        return {
          ...s,
          studyPlan: {
            ...(s.studyPlan || {}),
            currentPhase: PHASES[nextIdx].id,
            completedPhases: Array.from(
              new Set([
                ...(s.studyPlan?.completedPhases || []),
                s.studyPlan?.currentPhase
              ].filter(Boolean))
            )
          },
          checkUps: (s.checkUps || []).map(c =>
            c.id === checkupId
              ? { ...c, status: 'Pass', remediationActive: false, masteryChallenge: null }
              : c
          )
        };
      }
    });

    triggerToast(
      verdict === 'Fail'
        ? 'Marked Fail: Reset missing part & assigned Mastery Challenge'
        : 'Marked Pass: Unlocked next phase'
    );
  };

  const handleSaveFeedback = e => {
    e.preventDefault();
    if (!feedbackDraft.trim()) return;
    const entry = {
      id: `FB-${Date.now().toString().slice(-3)}`,
      date: new Date().toLocaleDateString('en-GB'),
      author: `Instructor (${parentRating}/5★)`,
      summary: feedbackDraft.trim()
    };
    updateActiveStudent(s => ({
      ...s,
      feedbackLog: [entry, ...(s.feedbackLog || [])]
    }));
    setFeedbackDraft('');
    triggerToast('Session note saved');
  };

  const getDatabaseJson = () =>
    JSON.stringify({ students, trialStudents, classes, modules: MODULES }, null, 2);

  const activeCriteriaList =
    activeStudent?.studentType === 'Type 2' ? TYPE_2_CRITERIA : TYPE_1_CRITERIA;

  const allDisplayIssues = useMemo(() => {
    if (!activeStudent) return QUICK_ISSUES;
    const extraIssues = (activeStudent.selectedIssues || []).filter(
      iss => !QUICK_ISSUES.includes(iss)
    );
    return [...QUICK_ISSUES, ...extraIssues];
  }, [activeStudent]);

  const currentSectionLabel =
    NAV_SECTIONS.find(s => s.id === activeTab)?.label || 'Trial Class';

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-[#f8f9fa] text-[#1f2328]">
      {/* Top Bar */}
      <header className="h-12 px-4 bg-white border-b border-[#e5e7eb] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5">
          <span className="px-2 py-0.5 bg-[#111827] text-white text-xs rounded-sm">
            Autodidact
          </span>
          <span className="text-xs text-[#6b7280] hidden sm:inline">
            Instructor Workspace
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowSchemaModal(true)}
            className="flex items-center gap-1.5 px-2.5 py-1 text-xs border border-[#e5e7eb] bg-white hover:bg-[#f3f4f6] rounded-sm cursor-pointer"
          >
            <Database className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Storage</span>
          </button>

          <button
            type="button"
            onClick={() => setShowHelpModal(true)}
            title="Workflow"
            className="w-7 h-7 flex items-center justify-center border border-[#e5e7eb] bg-white hover:bg-[#f3f4f6] rounded-sm cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              setIsLoggedIn(!isLoggedIn);
              triggerToast(isLoggedIn ? 'Switched to Guest view' : 'Signed in as Giao Phan');
            }}
            className="flex items-center gap-1.5 px-2.5 py-1 text-xs bg-[#111827] text-white hover:bg-[#1f2937] rounded-sm cursor-pointer"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>{isLoggedIn ? 'Giao Phan' : 'Sign in'}</span>
          </button>
        </div>
      </header>

      {toast && (
        <div className="fixed bottom-4 right-4 z-50 bg-[#111827] text-white text-xs px-3.5 py-2 rounded-sm shadow-md">
          {toast}
        </div>
      )}

      {/* 3-COLUMN DASHBOARD */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* COLUMN 1: 4 MAIN SECTIONS + SIDEBAR MONTHLY CALENDAR */}
        <aside className="w-full lg:w-[235px] shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-[#e5e7eb] flex flex-col justify-between p-2.5 overflow-y-auto">
          <div>
            <div className="px-2.5 py-1.5 text-[11px] uppercase tracking-wider text-[#6b7280]">
              Sections
            </div>
            <nav className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible">
              {NAV_SECTIONS.map(sec => {
                const Icon = sec.icon;
                const isActive = activeTab === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(sec.id);
                      if (sec.id !== 'classes') {
                        setHasSelectedClass(false);
                      }
                    }}
                    className={`flex items-center gap-2.5 px-3 py-2 text-xs text-left rounded-sm whitespace-nowrap cursor-pointer transition-colors ${isActive
                        ? 'bg-[#111827] text-white'
                        : 'text-[#374151] hover:bg-[#f3f4f6]'
                      }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{sec.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Monthly Calendar below the 4 main sections */}
            <div className="hidden lg:block">
              <SidebarMonthlyCalendar
                scheduledLessons={activeTab === 'classes' && hasSelectedClass ? scheduledLessons : []}
                classLabel={activeTab === 'classes' && hasSelectedClass ? activeClass?.name || '' : ''}
                googleConnected={googleConnected}
                onConnectGoogleCalendar={handleConnectGoogleCalendar}
                onSelectLessonByDate={item => {
                  if (activeClass?.track) setSelectedTrack(activeClass.track);
                  handleSelectLessonForActiveClass(item.lesson);
                  setHasSelectedClass(true);
                  setActiveTab('classes');
                }}
              />
            </div>
          </div>

          <div className="hidden lg:block px-2.5 py-2 mt-3 border-t border-[#e5e7eb] text-[11px] text-[#6b7280]">
            <div>Active: {currentSectionLabel}</div>
            <div className="mt-0.5">
              {activeTab === 'classes'
                ? `Classes: ${visibleClasses.length} / ${classes.length}`
                : `Students: ${visibleStudents.length}`}
            </div>
          </div>
        </aside>

        {/* COLUMN 2: STUDENT OR CLASS LIST */}
        <section className="w-full lg:w-[290px] h-[220px] lg:h-full shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-[#e5e7eb] flex flex-col overflow-hidden">
          <div className="p-3 border-b border-[#e5e7eb] space-y-2 shrink-0">
            <div className="flex items-center justify-between">
              <h2 className="text-xs uppercase tracking-wider text-[#111827]">
                {activeTab === 'classes'
                  ? `Classes (${visibleClasses.length})`
                  : `Students (${visibleStudents.length})`}
              </h2>
            </div>

            <div className="flex items-center gap-1 flex-wrap">
              {activeTab === 'classes'
                ? allTracks.map(track => (
                  <button
                    key={track}
                    type="button"
                    onClick={() => {
                      setSelectedTrack(track);
                      setHasSelectedClass(false);
                    }}
                    className={`px-2 py-0.5 text-[11px] border rounded-sm cursor-pointer ${activeTrack === track
                        ? 'bg-[#111827] text-white border-[#111827]'
                        : 'bg-white text-[#374151] border-[#e5e7eb] hover:bg-[#f3f4f6]'
                      }`}
                  >
                    {track}
                  </button>
                ))
                : availableYears.map(yr => (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => setSelectedYear(yr)}
                    className={`px-2 py-0.5 text-[11px] border rounded-sm cursor-pointer ${selectedYear === yr
                        ? 'bg-[#111827] text-white border-[#111827]'
                        : 'bg-white text-[#374151] border-[#e5e7eb] hover:bg-[#f3f4f6]'
                      }`}
                  >
                    {yr}
                  </button>
                ))}
            </div>
          </div>

          {activeTab === 'classes' ? (
            <div className="flex-1 overflow-y-auto">
              {classGroups.map(group => (
                <div key={group.day}>
                  <div className="sticky top-0 z-10 flex items-center gap-2 px-3 py-1.5 bg-[#f9fafb] border-y border-[#e5e7eb]">
                    <span className="text-[11px] uppercase tracking-wider text-[#111827]">
                      {group.label}
                    </span>
                    <span className="flex-1 h-px bg-[#d1d5db]" />
                    <span className="text-[10px] text-[#6b7280]">{group.classes.length}</span>
                  </div>
                  <div className="divide-y divide-[#f1f3f5]">
                    {group.classes.map(c => {
                      const isSelected = hasSelectedClass && activeClass?.id === c.id;
                      return (
                        <div
                          key={c.id}
                          onClick={() => {
                            setSelectedClassId(c.id);
                            setHasSelectedClass(true);
                          }}
                          className={`px-3 py-2.5 cursor-pointer transition-colors ${isSelected ? 'bg-[#eef2ff]' : 'hover:bg-[#f9fafb]'
                            }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm text-[#111827]">{c._sched.timeLabel}</span>
                            <span className="text-[11px] text-[#6b7280] shrink-0">
                              {c.enrolledIds.length}/{c.capacity}
                            </span>
                          </div>
                          <div className="text-[11px] text-[#6b7280] truncate">
                            {c.name} • {c.level}
                            {c.moduleId
                              ? ` • ${MODULES.find(m => m.id === c.moduleId)?.name.split(':')[0] || ''}`
                              : ''}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}

              {visibleClasses.length === 0 && (
                <div className="p-6 text-center text-xs text-[#6b7280]">
                  No classes for {activeTrack || 'this subject'}.
                </div>
              )}
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto divide-y divide-[#f1f3f5]">
              {visibleStudents.map(stu => {
                const isSelected = activeStudent?.id === stu.id;
                return (
                  <div
                    key={stu.id}
                    onClick={() => setSelectedStudentId(stu.id)}
                    className={`px-3 py-2.5 flex items-center justify-between gap-2 cursor-pointer transition-colors ${isSelected ? 'bg-[#eef2ff]' : 'hover:bg-[#f9fafb]'
                      }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <button
                        type="button"
                        onClick={e => handleToggleDone(e, stu.id, stu.isDone)}
                        title={stu.isDone ? 'Done' : 'Pending'}
                        className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 cursor-pointer ${stu.isDone
                            ? 'bg-[#111827] border-[#111827]'
                            : 'border-[#9ca3af] bg-white'
                          }`}
                      >
                        {stu.isDone && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </button>

                      <div className="min-w-0">
                        <div className="text-xs text-[#111827] truncate">{stu.name}</div>
                        <div className="text-[11px] text-[#6b7280] truncate">
                          {stu.track} • {stu.studentType || 'Type 1'}
                        </div>
                      </div>
                    </div>

                    <div className="text-[11px] text-[#6b7280] shrink-0 text-right">
                      <div>{stu._shortDate}</div>
                      <div className="text-[10px]">
                        {stu.assignedClassId || stu.sessionType || 'Trial'}
                      </div>
                    </div>
                  </div>
                );
              })}

              {visibleStudents.length === 0 && (
                <div className="p-6 text-center text-xs text-[#6b7280]">
                  No students found for {selectedYear}.
                </div>
              )}
            </div>
          )}
        </section>

        {/* COLUMN 3: EVALUATION & DETAILS */}
        <main className="flex-1 h-full overflow-y-auto bg-[#f8f9fa] p-4 sm:p-6">
          {activeTab === 'classes' ? (
            activeClass ? (
              <div className="max-w-4xl mx-auto space-y-5">
                {/* Class Summary Card */}
                <div className="bg-white border border-[#e5e7eb] rounded-sm p-4 sm:p-5 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#f1f3f5] pb-3">
                    <div>
                      <div className="text-[11px] uppercase tracking-wider text-[#6b7280]">
                        {currentSectionLabel} • {activeClass.id}
                      </div>
                      <h1 className="text-xl sm:text-2xl text-[#111827] mt-0.5">
                        {activeClass.name}
                      </h1>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-1 text-xs border border-[#e5e7eb] bg-[#f9fafb] rounded-sm">
                        {activeClass.track} • {activeClass.level}
                      </span>
                      <span className="px-2.5 py-1 text-xs border rounded-sm bg-[#dcfce7] border-[#86efac] text-[#166534]">
                        {activeClass.studyingApp || activeClass.status || 'Active'}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div>
                      <span className="text-[#6b7280] block text-[11px]">Track</span>
                      <span className="text-[#111827]">{activeClass.track || '—'}</span>
                    </div>
                    <div>
                      <span className="text-[#6b7280] block text-[11px]">Level</span>
                      <span className="text-[#111827]">{activeClass.level || '—'}</span>
                    </div>
                    <div>
                      <span className="text-[#6b7280] block text-[11px]">Schedule</span>
                      <span className="text-[#111827]">
                        {activeClass._sched?.day
                          ? `${DAY_LABELS[activeClass._sched.day]} (${activeClass._sched.timeLabel})`
                          : activeClass.schedule || '—'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#6b7280] block text-[11px]">Enrolled</span>
                      <span className="text-[#111827]">
                        {activeClass.enrolledIds.length}/{activeClass.capacity}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-between gap-2 flex-wrap">
                    <a
                      href={
                        activeLessonObj?.lessonUrl ||
                        activeClass.meetLink ||
                        'https://classin.com'
                      }
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs bg-[#111827] text-white rounded-sm hover:bg-[#1f2937]"
                    >
                      <Video className="w-3.5 h-3.5" />
                      <span>Open {activeClass.studyingApp || 'Classroom'}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>

                {/* Curriculum module + 10-Lesson Timeline Strip */}
                <div className="bg-white border border-[#e5e7eb] rounded-sm p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs uppercase tracking-wider text-[#111827]">
                      Curriculum module
                    </div>
                    {classModules.length > 0 ? (
                      <select
                        value={activeModule?.id || ''}
                        onChange={e => handleChangeModuleForClass(activeClass.id, e.target.value)}
                        className="px-2.5 py-1 text-xs border border-[#e5e7eb] rounded-sm bg-white"
                      >
                        <option value="">— Not set —</option>
                        {classModules.map(m => (
                          <option key={m.id} value={m.id}>
                            {m.name}
                            {m.extension ? ' (extension)' : ''}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className="text-xs text-[#6b7280]">
                        No roadmap for {activeClass.track} yet
                      </span>
                    )}
                  </div>

                  {activeModule && (
                    <div className="text-xs text-[#6b7280] space-y-1">
                      {activeModule.games?.length > 0 && (
                        <div>
                          Games:{' '}
                          <span className="text-[#111827]">{activeModule.games.join(', ')}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* 10 Lesson Boxes Strip */}
                  <LessonProgressStrip
                    scheduledLessons={scheduledLessons}
                    selectedLessonNumber={currentClassProgress.lessonNumber}
                    onSelectLesson={item => handleSelectLessonForActiveClass(item.lesson)}
                  />
                </div>

                {/* Selected Lesson Detail & Lesson Log Form */}
                <form onSubmit={handleSaveLesson} className="space-y-5">
                  <div className="bg-white border border-[#e5e7eb] rounded-sm p-4 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="text-xs uppercase tracking-wider text-[#111827]">
                        Lesson content
                        {activeLessonObj
                          ? ` • L${activeLessonObj.lesson}: ${activeLessonObj.title} (${activeLessonObj.project})`
                          : ''}
                      </div>
                      {activeLessonObj?.lessonUrl && (
                        <a
                          href={activeLessonObj.lessonUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs underline text-[#111827] inline-flex items-center gap-1"
                        >
                          <span>Lesson Link</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>

                    {activeLessonObj?.concepts?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {activeLessonObj.concepts.map((c, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 text-[11px] bg-[#f3f4f6] text-[#374151] rounded-sm border border-[#e5e7eb]"
                          >
                            {c}
                          </span>
                        ))}
                      </div>
                    )}

                    <textarea
                      value={lessonDraft.content}
                      onChange={e => handleLessonContentChange(e.target.value)}
                      rows={4}
                      placeholder="Write today's lesson summary..."
                      className="w-full px-3 py-2 text-xs border border-[#e5e7eb] rounded-sm bg-white focus:outline-none focus:border-[#111827] resize-y"
                    />
                  </div>

                  {/* Students, each with an individual feedback */}
                  <div className="bg-white border border-[#e5e7eb] rounded-sm p-4 space-y-2.5">
                    <div className="text-xs uppercase tracking-wider text-[#111827]">
                      Students ({activeClassStudents.length})
                    </div>
                    {activeClassStudents.length > 0 ? (
                      <div className="divide-y divide-[#f1f3f5] border border-[#e5e7eb] rounded-sm">
                        {activeClassStudents.map((stu, idx) => (
                          <div key={stu.id} className="px-3 py-2.5 space-y-2">
                            <div className="flex items-center gap-3">
                              <span className="w-5 text-[11px] text-[#6b7280] shrink-0">
                                {idx + 1}
                              </span>
                              <div className="min-w-0">
                                <div className="text-sm text-[#111827] truncate">{stu.name}</div>
                                {!stu._missing && (
                                  <div className="text-[11px] text-[#6b7280] truncate">
                                    {stu.studentType || 'Type 1'}
                                    {stu.age ? ` • ${stu.age} yrs` : ''}
                                  </div>
                                )}
                              </div>
                            </div>
                            {(() => {
                              if (!activeModule || stu._missing) return null;
                              const progress = stu.moduleProgress?.[activeModule.id] || {};
                              const total = activeModule.knowledge.length;
                              const doneCount = activeModule.knowledge.filter(k => progress[k]).length;
                              return (
                                <div className="pl-8 space-y-1.5">
                                  <div className="flex items-center justify-between text-[11px] text-[#6b7280]">
                                    <span>Checklist • {activeModule.name}</span>
                                    <span>
                                      {doneCount}/{total}
                                    </span>
                                  </div>
                                  <div className="flex flex-wrap gap-1.5">
                                    {activeModule.knowledge.map(item => {
                                      const ticked = Boolean(progress[item]);
                                      return (
                                        <button
                                          key={item}
                                          type="button"
                                          onClick={() =>
                                            handleToggleKnowledge(stu.id, activeModule.id, item)
                                          }
                                          className={`px-2 py-0.5 text-[11px] border rounded-sm cursor-pointer ${ticked
                                              ? 'bg-[#111827] text-white border-[#111827]'
                                              : 'bg-[#f9fafb] text-[#374151] border-[#e5e7eb] hover:bg-[#f3f4f6]'
                                            }`}
                                        >
                                          {ticked ? '✓ ' : '+ '}
                                          {item}
                                        </button>
                                      );
                                    })}
                                  </div>
                                  {total > 0 && doneCount === total && (
                                    <div className="text-[11px] text-[#166534]">
                                      ✓ All criteria met
                                      {nextModule ? ` — ready for ${nextModule.name}` : ''}
                                    </div>
                                  )}
                                </div>
                              );
                            })()}
                            <div className="pl-8">
                              <textarea
                                value={lessonDraft.feedback[stu.id] || ''}
                                onChange={e => handleLessonFeedbackChange(stu.id, e.target.value)}
                                rows={2}
                                placeholder={`Feedback for ${stu.name}...`}
                                className="w-full px-3 py-2 text-xs border border-[#e5e7eb] rounded-sm bg-white focus:outline-none focus:border-[#111827] resize-y"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-[#6b7280]">No students enrolled yet.</p>
                    )}
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={!canSaveLesson}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs bg-[#111827] text-white rounded-sm hover:bg-[#1f2937] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Save lesson</span>
                    </button>
                  </div>
                </form>

                {/* Lesson log */}
                {(activeClass.lessonLog || []).length > 0 && (
                  <div className="bg-white border border-[#e5e7eb] rounded-sm p-4 space-y-2.5">
                    <div className="text-xs uppercase tracking-wider text-[#111827]">
                      Lesson log ({activeClass.lessonLog.length})
                    </div>
                    <div className="divide-y divide-[#f1f3f5] border border-[#e5e7eb] rounded-sm">
                      {activeClass.lessonLog.map(entry => (
                        <div key={entry.id} className="px-3 py-2.5 space-y-1.5">
                          <div className="text-[11px] text-[#6b7280]">{entry.date}</div>
                          {entry.content && (
                            <div className="text-xs text-[#111827] whitespace-pre-wrap">
                              {entry.content}
                            </div>
                          )}
                          {Object.entries(entry.studentFeedback || {}).map(([sid, text]) => (
                            <div key={sid} className="text-xs text-[#374151] whitespace-pre-wrap">
                              <span className="text-[#111827]">
                                {enrichedStudents.find(st => st.id === sid)?.name || sid}:
                              </span>{' '}
                              {text}
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-[#6b7280]">
                Select a class to view details.
              </div>
            )
          ) : activeStudent ? (
            <div className="max-w-4xl mx-auto space-y-5">
              {/* Student Summary Card */}
              <div className="bg-white border border-[#e5e7eb] rounded-sm p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#f1f3f5] pb-3">
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-[#6b7280]">
                      {currentSectionLabel} • {activeStudent.id}
                    </div>
                    <h1 className="text-xl sm:text-2xl text-[#111827] mt-0.5">
                      {activeStudent.name}
                    </h1>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-1 text-xs border border-[#e5e7eb] bg-[#f9fafb] rounded-sm">
                      {activeStudent.track} • {activeStudent.studentType || 'Type 1'}
                    </span>
                    <button
                      type="button"
                      onClick={e =>
                        handleToggleDone(e, activeStudent.id, Boolean(activeStudent.isDone))
                      }
                      className={`px-2.5 py-1 text-xs border rounded-sm cursor-pointer ${activeStudent.isDone
                          ? 'bg-[#dcfce7] border-[#86efac] text-[#166534]'
                          : 'bg-[#fef9c3] border-[#fde047] text-[#854d0e]'
                        }`}
                    >
                      {activeStudent.isDone ? 'Done' : 'Pending'}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <span className="text-[#6b7280] block text-[11px]">Track</span>
                    <span className="text-[#111827]">{activeStudent.track || '—'}</span>
                  </div>
                  <div>
                    <span className="text-[#6b7280] block text-[11px]">Age</span>
                    <span className="text-[#111827]">
                      {activeStudent.age ? `${activeStudent.age} yrs` : '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#6b7280] block text-[11px]">Date</span>
                    <span className="text-[#111827]">
                      {activeStudent._fullDate || activeStudent.trialTime || '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#6b7280] block text-[11px]">Class</span>
                    <span className="text-[#111827]">
                      {activeStudent.assignedClassId || activeStudent.waitlistStatus || 'Unassigned'}
                    </span>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between gap-2 flex-wrap">
                  <a
                    href={activeStudent.meetLink || 'https://classin.com'}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs bg-[#111827] text-white rounded-sm hover:bg-[#1f2937]"
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>Open Classroom</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>

                  <span className="text-xs text-[#6b7280]">
                    {activeStudent.assessment?.needMentor
                      ? 'Mentor support required'
                      : 'Standard pacing'}
                  </span>
                </div>
              </div>

              {/* TAB 1: TRIAL CLASS */}
              {activeTab === 'trial' && (
                <div className="space-y-4">
                  <div className="bg-white border border-[#e5e7eb] rounded-sm p-4 space-y-2.5">
                    <div className="text-xs uppercase tracking-wider text-[#111827]">
                      01. Student Type
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {['Type 1', 'Type 2'].map(type => {
                        const selected = (activeStudent.studentType || 'Type 1') === type;
                        return (
                          <button
                            key={type}
                            type="button"
                            onClick={() =>
                              updateActiveStudent(s => ({
                                ...s,
                                studentType: type,
                                assessment: {
                                  ...(s.assessment || {}),
                                  checkedCriteria: {}
                                }
                              }))
                            }
                            className={`px-3 py-2 text-xs border rounded-sm text-left cursor-pointer ${selected
                                ? 'bg-[#111827] text-white border-[#111827]'
                                : 'bg-white text-[#374151] border-[#e5e7eb] hover:bg-[#f9fafb]'
                              }`}
                          >
                            {type === 'Type 1'
                              ? 'Type 1 — No prior coding'
                              : 'Type 2 — Prior coding experience'}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="bg-white border border-[#e5e7eb] rounded-sm p-4 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs uppercase tracking-wider text-[#111827]">
                        02. Evaluation Criteria
                      </span>
                      <span className="text-xs text-[#6b7280]">
                        Passed:{' '}
                        {
                          activeCriteriaList.filter(c =>
                            Boolean(activeStudent.assessment?.checkedCriteria?.[c.id])
                          ).length
                        }
                        /{activeCriteriaList.length}
                      </span>
                    </div>

                    <div className="divide-y divide-[#f1f3f5] border border-[#e5e7eb] rounded-sm">
                      {activeCriteriaList.map(crit => {
                        const isPassed = Boolean(
                          activeStudent.assessment?.checkedCriteria?.[crit.id]
                        );
                        return (
                          <div
                            key={crit.id}
                            onClick={() => handleToggleCriterion(crit.id)}
                            role="checkbox"
                            aria-checked={isPassed}
                            tabIndex={0}
                            onKeyDown={e => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                handleToggleCriterion(crit.id);
                              }
                            }}
                            className="p-3 flex items-start justify-between gap-3 hover:bg-[#f9fafb] cursor-pointer"
                          >
                            <div className="flex items-start gap-2.5">
                              <span
                                className={`w-4 h-4 mt-0.5 border rounded-sm flex items-center justify-center shrink-0 ${isPassed
                                    ? 'bg-[#111827] border-[#111827] text-white'
                                    : 'border-[#9ca3af] bg-white'
                                  }`}
                              >
                                {isPassed && <Check className="w-3 h-3" />}
                              </span>
                              <div>
                                <div className="text-xs text-[#111827]">{crit.label}</div>
                                <div className="text-[11px] text-[#6b7280] mt-0.5">
                                  {crit.desc}
                                </div>
                              </div>
                            </div>

                            <span
                              className={`px-2 py-0.5 text-[11px] border rounded-sm shrink-0 ${isPassed
                                  ? 'bg-[#dcfce7] border-[#86efac] text-[#166534]'
                                  : 'bg-[#fee2e2] border-[#fca5a5] text-[#991b1b]'
                                }`}
                            >
                              {isPassed ? 'Pass' : 'Not yet'}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {(() => {
                    const trackModules = MODULES.filter(
                      m => normalizeTrack(m.track) === normalizeTrack(activeStudent.track)
                    );
                    const type = activeStudent.studentType || 'Type 1';
                    const suggestedId = suggestedModuleId(activeStudent);
                    const effectiveId = activeStudent.placementModuleId || suggestedId || '';
                    const hint = PLACEMENT_HINTS[normalizeTrack(activeStudent.track)]?.[type];
                    return (
                      <div className="bg-white border border-[#e5e7eb] rounded-sm p-4 space-y-2.5">
                        <div className="text-xs uppercase tracking-wider text-[#111827]">
                          03. Starting Module
                        </div>
                        {trackModules.length > 0 ? (
                          <>
                            {hint && (
                              <p className="text-xs text-[#6b7280]">
                                {type}: {hint}
                              </p>
                            )}
                            <div className="flex flex-wrap items-center gap-2">
                              <label className="text-xs text-[#374151]">Module:</label>
                              <select
                                value={effectiveId}
                                onChange={e =>
                                  updateActiveStudent(s => ({
                                    ...s,
                                    placementModuleId: e.target.value || null
                                  }))
                                }
                                className="px-2.5 py-1 text-xs border border-[#e5e7eb] rounded-sm bg-white"
                              >
                                {!effectiveId && <option value="">— Select —</option>}
                                {trackModules.map(m => (
                                  <option key={m.id} value={m.id}>
                                    {m.name}
                                    {m.extension ? ' (extension)' : ''}
                                  </option>
                                ))}
                              </select>
                              {suggestedId && effectiveId !== suggestedId && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateActiveStudent(s => ({ ...s, placementModuleId: null }))
                                  }
                                  className="text-xs underline text-[#374151] cursor-pointer"
                                >
                                  Use suggestion
                                </button>
                              )}
                            </div>
                          </>
                        ) : (
                          <p className="text-xs text-[#6b7280]">
                            No roadmap for {activeStudent.track || 'this subject'} yet.
                          </p>
                        )}
                      </div>
                    );
                  })()}

                  <div className="bg-white border border-[#e5e7eb] rounded-sm p-4 space-y-3">
                    <div className="text-xs uppercase tracking-wider text-[#111827]">
                      04. Observed Issues & Starting Phase
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {allDisplayIssues.map(issue => {
                        const isSelected = (activeStudent.selectedIssues || []).includes(issue);
                        return (
                          <button
                            key={issue}
                            type="button"
                            onClick={() => handleToggleIssue(issue)}
                            className={`px-2.5 py-1 text-xs border rounded-sm cursor-pointer ${isSelected
                                ? 'bg-[#111827] text-white border-[#111827]'
                                : 'bg-[#f9fafb] text-[#374151] border-[#e5e7eb] hover:bg-[#f3f4f6]'
                              }`}
                          >
                            {isSelected ? '✓ ' : '+ '}
                            {issue}
                          </button>
                        );
                      })}
                    </div>

                    <form onSubmit={handleAddCustomIssue} className="flex gap-2">
                      <input
                        type="text"
                        value={customIssueInput}
                        onChange={e => setCustomIssueInput(e.target.value)}
                        placeholder="Add custom observation..."
                        className="flex-1 px-3 py-1.5 text-xs border border-[#e5e7eb] rounded-sm bg-white focus:outline-none focus:border-[#111827]"
                      />
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs bg-[#111827] text-white rounded-sm cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add</span>
                      </button>
                    </form>

                    <div className="pt-3 border-t border-[#f1f3f5] flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <label className="text-xs text-[#374151]">Starting Phase:</label>
                        <select
                          value={activeStudent.assessment?.stoppingPhase || 'phase_1'}
                          onChange={e => {
                            const nextPhase = e.target.value;
                            const phaseIdx = PHASES.findIndex(p => p.id === nextPhase);
                            const autoCompleted =
                              phaseIdx > 0 ? PHASES.slice(0, phaseIdx).map(p => p.id) : [];

                            updateActiveStudent(s => ({
                              ...s,
                              assessment: {
                                ...(s.assessment || {}),
                                stoppingPhase: nextPhase
                              },
                              studyPlan: {
                                ...(s.studyPlan || {}),
                                currentPhase: nextPhase,
                                completedPhases: Array.from(
                                  new Set([
                                    ...(s.studyPlan?.completedPhases || []),
                                    ...autoCompleted
                                  ])
                                )
                              }
                            }));
                          }}
                          className="px-2.5 py-1 text-xs border border-[#e5e7eb] rounded-sm bg-white"
                        >
                          {PHASES.map(p => (
                            <option key={p.id} value={p.id}>
                              {p.title}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex items-center gap-4">
                        <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(activeStudent.assessment?.needMentor)}
                            onChange={e =>
                              updateActiveStudent(s => ({
                                ...s,
                                assessment: {
                                  ...(s.assessment || {}),
                                  needMentor: e.target.checked
                                }
                              }))
                            }
                            className="w-3.5 h-3.5 accent-[#111827] cursor-pointer"
                          />
                          <span>Need a mentor</span>
                        </label>

                        <button
                          type="button"
                          onClick={() => {
                            updateActiveStudent(s => ({
                              ...s,
                              isDone: true,
                              placementModuleId: s.placementModuleId || suggestedModuleId(s)
                            }));
                            setSelectedTrack(normalizeTrack(activeStudent.track) || allTracks[0] || '');
                            setActiveTab('classes');
                            triggerToast('Trial evaluation saved');
                          }}
                          className="px-3 py-1.5 text-xs bg-[#111827] text-white rounded-sm hover:bg-[#1f2937] cursor-pointer"
                        >
                          Save & View Classes →
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: STUDENT'S PROGRESSION */}
              {activeTab === 'progression' && (
                <div className="space-y-4">
                  <div className="bg-white border border-[#e5e7eb] rounded-sm p-4 space-y-2.5">
                    <div className="text-xs uppercase tracking-wider text-[#111827]">
                      01. Curriculum Phases
                    </div>
                    <div className="divide-y divide-[#f1f3f5] border border-[#e5e7eb] rounded-sm">
                      {PHASES.map(phase => {
                        const completed = activeStudent.studyPlan?.completedPhases || [];
                        const isDone = completed.includes(phase.id);
                        const isCurrent = activeStudent.studyPlan?.currentPhase === phase.id;
                        return (
                          <div
                            key={phase.id}
                            className={`p-3 flex items-center justify-between gap-3 ${isCurrent ? 'bg-[#eef2ff]' : ''
                              }`}
                          >
                            <div>
                              <div className="text-xs text-[#111827]">{phase.title}</div>
                              <div className="text-[11px] text-[#6b7280] mt-0.5">{phase.desc}</div>
                            </div>
                            <span
                              className={`px-2 py-0.5 text-[11px] border rounded-sm shrink-0 ${isCurrent
                                  ? 'bg-[#111827] text-white border-[#111827]'
                                  : isDone
                                    ? 'bg-[#dcfce7] text-[#166534] border-[#86efac]'
                                    : 'bg-[#f9fafb] text-[#6b7280] border-[#e5e7eb]'
                                }`}
                            >
                              {isCurrent ? 'In progress' : isDone ? 'Completed' : 'Locked'}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="bg-white border border-[#e5e7eb] rounded-sm p-4 space-y-3">
                    <div className="text-xs uppercase tracking-wider text-[#111827]">
                      02. Check-Ups
                    </div>
                    {(activeStudent.checkUps || []).map(chk => (
                      <div
                        key={chk.id}
                        className="p-3 border border-[#e5e7eb] rounded-sm space-y-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <div className="text-[11px] text-[#6b7280]">{chk.week}</div>
                            <div className="text-xs text-[#111827]">{chk.topic}</div>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleCheckupVerdict(chk.id, 'Pass')}
                              className={`px-2.5 py-1 text-xs border rounded-sm cursor-pointer ${chk.status === 'Pass'
                                  ? 'bg-[#111827] text-white border-[#111827]'
                                  : 'bg-white text-[#374151] border-[#e5e7eb] hover:bg-[#f9fafb]'
                                }`}
                            >
                              Pass
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCheckupVerdict(chk.id, 'Fail')}
                              className={`px-2.5 py-1 text-xs border rounded-sm cursor-pointer ${chk.status === 'Fail'
                                  ? 'bg-[#991b1b] text-white border-[#991b1b]'
                                  : 'bg-white text-[#374151] border-[#e5e7eb] hover:bg-[#f9fafb]'
                                }`}
                            >
                              Fail (Reset)
                            </button>
                          </div>
                        </div>

                        {chk.remediationActive && (
                          <div className="p-2.5 bg-[#fef9c3] border border-[#fde047] rounded-sm text-xs text-[#854d0e] space-y-1">
                            <div className="flex items-center gap-1.5">
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>Remediation active — review missing concepts</span>
                            </div>
                            <div>Assigned: {chk.masteryChallenge}</div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 4: FORM AND FEEDBACK */}
              {activeTab === 'feedback' && (
                <div className="space-y-4">
                  <form
                    onSubmit={handleSaveFeedback}
                    className="bg-white border border-[#e5e7eb] rounded-sm p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs uppercase tracking-wider text-[#111827]">
                        Session Note
                      </span>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map(star => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setParentRating(star)}
                            className={`px-2 py-0.5 text-xs border rounded-sm cursor-pointer ${parentRating >= star
                                ? 'bg-[#111827] text-white border-[#111827]'
                                : 'bg-white text-[#6b7280] border-[#e5e7eb]'
                              }`}
                          >
                            {star}★
                          </button>
                        ))}
                      </div>
                    </div>

                    <textarea
                      rows={4}
                      value={feedbackDraft}
                      onChange={e => setFeedbackDraft(e.target.value)}
                      placeholder={`Write session notes for ${activeStudent.name}...`}
                      className="w-full p-3 text-xs border border-[#e5e7eb] rounded-sm bg-[#f9fafb] focus:outline-none focus:border-[#111827]"
                    />

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs bg-[#111827] text-white rounded-sm hover:bg-[#1f2937] cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Save Note</span>
                      </button>
                    </div>
                  </form>

                  <div className="bg-white border border-[#e5e7eb] rounded-sm p-4 space-y-2.5">
                    <div className="text-xs uppercase tracking-wider text-[#111827]">
                      History ({(activeStudent.feedbackLog || []).length})
                    </div>
                    <div className="divide-y divide-[#f1f3f5]">
                      {(activeStudent.feedbackLog || []).map(fb => (
                        <div key={fb.id} className="py-2.5 text-xs space-y-1">
                          <div className="flex items-center justify-between text-[11px] text-[#6b7280]">
                            <span>{fb.author}</span>
                            <span>{fb.date}</span>
                          </div>
                          <p className="text-[#111827] leading-relaxed">{fb.summary}</p>
                        </div>
                      ))}
                      {(activeStudent.feedbackLog || []).length === 0 && (
                        <div className="py-4 text-xs text-[#6b7280]">No notes recorded yet.</div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-xs text-[#6b7280]">
              Select a student to view details.
            </div>
          )}
        </main>
      </div>

      {/* Workflow Modal */}
      {showHelpModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white border border-[#e5e7eb] rounded-sm max-w-lg w-full p-5 space-y-3 shadow-lg">
            <div className="flex items-center justify-between border-b border-[#f1f3f5] pb-2.5">
              <h3 className="text-sm text-[#111827]">Instructor Workflow</h3>
              <button
                type="button"
                onClick={() => setShowHelpModal(false)}
                className="px-2 py-0.5 text-xs border border-[#e5e7eb] rounded-sm cursor-pointer"
              >
                Close
              </button>
            </div>
            <pre className="text-xs bg-[#f9fafb] p-3 border border-[#e5e7eb] rounded-sm overflow-auto leading-relaxed">
              {`1. Trial Class -> Type 1 / Type 2 -> Criteria -> Starting Module & Phase
2. Classes -> Track Filter -> Weekday & Time Slot -> Lesson Log & Student Checklists
3. Student's Progression -> Phases + Check-Up -> Pass / Fail Reset
4. Form and Feedback -> Session Notes`}
            </pre>
          </div>
        </div>
      )}

      {/* Storage JSON Modal */}
      {showSchemaModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white border border-[#e5e7eb] rounded-sm max-w-2xl w-full p-5 space-y-3 shadow-lg">
            <div className="flex items-center justify-between border-b border-[#f1f3f5] pb-2.5">
              <h3 className="text-sm text-[#111827]">Live JSON Storage</h3>
              <button
                type="button"
                onClick={() => setShowSchemaModal(false)}
                className="px-2 py-0.5 text-xs border border-[#e5e7eb] rounded-sm cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(getDatabaseJson());
                  setCopiedJson(true);
                  setTimeout(() => setCopiedJson(false), 2000);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border border-[#e5e7eb] rounded-sm hover:bg-[#f9fafb] cursor-pointer"
              >
                {copiedJson ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedJson ? 'Copied' : 'Copy JSON'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const blob = new Blob([getDatabaseJson()], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'autodidact-workspace.json';
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs bg-[#111827] text-white rounded-sm cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download .JSON</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('Clear browser cache and reload from data/ JSON files?')) {
                    try {
                      localStorage.removeItem(STORAGE_KEY);
                    } catch {
                      // ignore
                    }
                    window.location.reload();
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border border-[#e5e7eb] rounded-sm hover:bg-[#f9fafb] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset to file data</span>
              </button>
            </div>

            <pre className="text-xs bg-[#f9fafb] p-3 border border-[#e5e7eb] rounded-sm overflow-auto max-h-[55vh]">
              {getDatabaseJson()}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}