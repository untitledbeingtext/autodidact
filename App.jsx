import React, { useState, useMemo } from 'react';
import {
  Users,
  ClipboardCheck,
  Calendar,
  BookOpen,
  Database,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Plus,
  RefreshCw,
  Code2,
  UserCheck,
  GraduationCap,
  Layers,
  Clock,
  Sparkles,
  Download,
  Copy,
  Check,
  ExternalLink,
  Sliders,
  ArrowRight,
  ShieldAlert,
  LayoutDashboard,
  RotateCcw
} from 'lucide-react';

// ==========================================
// 1. INITIAL DATA & SCHEMA DEFINITIONS
// ==========================================

const PHASES = [
  { id: 'phase_1', title: '1. Game in General', desc: 'Tư duy tổng quan về game, luật chơi & mục tiêu' },
  { id: 'phase_2', title: '2. UI Introduction', desc: 'Làm quen giao diện phần mềm, sân khấu & thanh công cụ' },
  { id: 'phase_3', title: '3. Create Object / Character', desc: 'Tạo nhân vật (Sprite), phông nền & thuộc tính cơ bản' },
  { id: 'phase_4', title: '4. Some Simple Function', desc: 'Lập trình di chuyển, sự kiện, vòng lặp & điều kiện đơn giản' },
  { id: 'phase_5', title: '5. Develop Game Using Functions', desc: 'Kết hợp các hàm để hoàn thiện cơ chế điểm, va chạm, âm thanh' },
  { id: 'phase_6', title: '6. Challenge: Solve Problems', desc: 'Vận dụng kiến thức cũ để tự giải quyết thử thách mở' }
];

const TYPE_1_CRITERIA = [
  { id: 'c1', label: '1. Recognise UI of software/website', desc: 'Nhận diện được vùng sân khấu, khu vực kéo thả lệnh & nhân vật' },
  { id: 'c2', label: '2. Remember blocks', desc: 'Ghi nhớ chức năng các nhóm khối lệnh cơ bản' },
  { id: 'c3', label: '3. Adapt blocks when upgrading game', desc: 'Biết tùy biến thông số/khối lệnh khi nâng cấp tính năng game' },
  { id: 'c4', label: '4. Understand & creative', desc: 'Hiểu bản chất luồng chạy và có ý tưởng sáng tạo riêng' }
];

const TYPE_2_CRITERIA = [
  { id: 'c1', label: '1. What they know / do not know', desc: 'Xác định rõ vùng kiến thức đã nắm vững và lỗ hổng nền tảng' },
  { id: 'c2', label: '2. Ability to dig deeper into problems', desc: 'Khả năng phân tích nguyên nhân lỗi (debug) và đào sâu logic' },
  { id: 'c3', label: '3. Ability to solve problems on their own', desc: 'Tự lập giải quyết yêu cầu mới mà không cần cầm tay chỉ việc' }
];

const INITIAL_CURRICULUM_MODULES = [
  { id: 'mod_sc_01', track: 'Scratch', name: 'M1: Visual Logic & Motion', phase: 'phase_3', prerequisites: ['Tư duy không gian 2D cơ bản'] },
  { id: 'mod_sc_02', track: 'Scratch', name: 'M2: Events, Loops & Cloning', phase: 'phase_4', prerequisites: ['M1: Visual Logic & Motion'] },
  { id: 'mod_bl_01', track: 'Blocky', name: 'M1: Puzzle Sequencing & Conditions', phase: 'phase_4', prerequisites: ['Nhận diện giao diện khối'] },
  { id: 'mod_py_01', track: 'Python', name: 'M1: Syntax, Variables & Input/Output', phase: 'phase_2', prerequisites: ['Kỹ năng gõ phím & tiếng Anh cơ bản'] },
  { id: 'mod_py_02', track: 'Python', name: 'M2: Functions & Pygame Loops', phase: 'phase_5', prerequisites: ['M1: Syntax, Variables', 'Tư duy vòng lặp'] }
];

const INSTRUCTOR_SCHEDULE = [
  'T2 (18:00 - 19:30)',
  'T4 (18:00 - 19:30)',
  'T6 (19:00 - 20:30)',
  'T7 (09:00 - 10:30)',
  'CN (14:00 - 15:30)'
];

const INITIAL_CLASSES = [
  {
    id: 'CLS-SC-01',
    name: 'Scratch Explorer A1',
    track: 'Scratch',
    level: 'Type 1 (Beginner)',
    schedule: 'T2 (18:00 - 19:30)',
    capacity: 6,
    enrolledIds: ['STU-001'],
    status: 'Active'
  },
  {
    id: 'CLS-PY-02',
    name: 'Python Game Builders B1',
    track: 'Python',
    level: 'Type 2 (Intermediate)',
    schedule: 'T7 (09:00 - 10:30)',
    capacity: 5,
    enrolledIds: ['STU-002'],
    status: 'Active'
  },
  {
    id: 'CLS-BL-01',
    name: 'Blocky Logic Starter',
    track: 'Blocky',
    level: 'Type 1 (Beginner)',
    schedule: 'T4 (18:00 - 19:30)',
    capacity: 6,
    enrolledIds: ['STU-004'],
    status: 'Active'
  }
];

const INITIAL_STUDENTS = [
  {
    id: 'STU-001',
    name: 'Nguyễn Minh Khôi',
    age: 9,
    track: 'Scratch',
    studentType: 'Type 1', // Never knew Scratch/Python/Blocky
    scheduleSlots: ['T2 (18:00 - 19:30)', 'T7 (09:00 - 10:30)'],
    assignedClassId: 'CLS-SC-01',
    waitlistStatus: null,
    assessment: {
      criteriaScores: { c1: 4, c2: 3, c3: 2, c4: 4 },
      stoppingPhase: 'phase_3',
      needMentor: false,
      khanTotalScore: 78,
      knownModules: ['mod_sc_01'],
      missingPrerequisites: ['Vòng lặp vô hạn (Forever loop)']
    },
    studyPlan: {
      currentPhase: 'phase_4',
      completedPhases: ['phase_1', 'phase_2', 'phase_3']
    },
    checkUps: [
      {
        id: 'CHK-101',
        week: 'Tuần 3',
        topic: 'Tạo chuyển động & va chạm nhân vật',
        codeSpaceUrl: 'https://code.io/space/khoi-scratch-w3',
        status: 'Pass',
        remediationActive: false,
        masteryChallenge: null
      }
    ]
  },
  {
    id: 'STU-002',
    name: 'Trần Bảo Ngọc',
    age: 13,
    track: 'Python',
    studentType: 'Type 2', // Already knew Scratch/Python/Blocky
    scheduleSlots: ['T7 (09:00 - 10:30)', 'CN (14:00 - 15:30)'],
    assignedClassId: 'CLS-PY-02',
    waitlistStatus: null,
    assessment: {
      criteriaScores: { c1: 4, c2: 2, c3: 3 },
      stoppingPhase: 'phase_5',
      needMentor: true,
      khanTotalScore: 64,
      knownModules: ['mod_py_01'],
      missingPrerequisites: ['Phạm vi biến (Variable Scope) trong Hàm']
    },
    studyPlan: {
      currentPhase: 'phase_5',
      completedPhases: ['phase_1', 'phase_2', 'phase_3', 'phase_4']
    },
    checkUps: [
      {
        id: 'CHK-102',
        week: 'Tuần 4',
        topic: 'Xây dựng hàm tính điểm & Game Over',
        codeSpaceUrl: 'https://code.io/space/ngoc-py-func',
        status: 'Fail',
        remediationActive: true,
        masteryChallenge: 'Khan Academy: Functions & Return Values Mastery Challenge'
      }
    ]
  },
  {
    id: 'STU-003',
    name: 'Lê Hoàng Nam',
    age: 11,
    track: 'Python',
    studentType: 'Type 1',
    scheduleSlots: ['T6 (19:00 - 20:30)'],
    assignedClassId: null,
    waitlistStatus: 'Pending Placement',
    assessment: {
      criteriaScores: { c1: 3, c2: 2, c3: 2, c4: 3 },
      stoppingPhase: 'phase_2',
      needMentor: true,
      khanTotalScore: 55,
      knownModules: [],
      missingPrerequisites: ['Cấu trúc câu lệnh cơ bản', 'Quản lý file dự án']
    },
    studyPlan: {
      currentPhase: 'phase_2',
      completedPhases: ['phase_1']
    },
    checkUps: [
      {
        id: 'CHK-103',
        week: 'Tuần 1',
        topic: 'Làm quen IDE & biến số đầu tiên',
        codeSpaceUrl: 'https://code.io/space/nam-py-intro',
        status: 'Pending',
        remediationActive: false,
        masteryChallenge: null
      }
    ]
  },
  {
    id: 'STU-004',
    name: 'Phạm Gia Hân',
    age: 10,
    track: 'Blocky',
    studentType: 'Type 2',
    scheduleSlots: ['T4 (18:00 - 19:30)', 'CN (14:00 - 15:30)'],
    assignedClassId: 'CLS-BL-01',
    waitlistStatus: null,
    assessment: {
      criteriaScores: { c1: 5, c2: 4, c3: 4 },
      stoppingPhase: 'phase_6',
      needMentor: false,
      khanTotalScore: 91,
      knownModules: ['mod_bl_01'],
      missingPrerequisites: []
    },
    studyPlan: {
      currentPhase: 'phase_6',
      completedPhases: ['phase_1', 'phase_2', 'phase_3', 'phase_4', 'phase_5']
    },
    checkUps: [
      {
        id: 'CHK-104',
        week: 'Tuần 5',
        topic: 'Challenge: Tự thiết kế mê cung tự động',
        codeSpaceUrl: 'https://code.io/space/han-blocky-maze',
        status: 'Pass',
        remediationActive: false,
        masteryChallenge: null
      }
    ]
  }
];

// ==========================================
// 2. MAIN APPLICATION COMPONENT
// ==========================================

export default function App() {
  // Navigation & Role State
  const [role, setRole] = useState('instructor'); // 'instructor' | 'student'
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' | 'placement' | 'matcher' | 'checkup'
  const [showSchemaDrawer, setShowSchemaDrawer] = useState(false);

  // Core Database State
  const [students, setStudents] = useState(INITIAL_STUDENTS);
  const [classes, setClasses] = useState(INITIAL_CLASSES);
  const [modules] = useState(INITIAL_CURRICULUM_MODULES);

  // Selected Student IDs for interactive views
  const [selectedPlacementStudentId, setSelectedPlacementStudentId] = useState('STU-003');
  const [selectedMatcherStudentId, setSelectedMatcherStudentId] = useState('STU-003');
  const [selectedCheckupStudentId, setSelectedCheckupStudentId] = useState('STU-002');
  const [studentPortalId, setStudentPortalId] = useState('STU-002');

  // Toast Notification State
  const [toast, setToast] = useState(null);
  const [copiedJson, setCopiedJson] = useState(false);

  // New Student Modal State
  const [showNewStudentModal, setShowNewStudentModal] = useState(false);
  const [newStudentForm, setNewStudentForm] = useState({
    name: '',
    age: 10,
    track: 'Scratch',
    studentType: 'Type 1',
    scheduleSlot: 'T6 (19:00 - 20:30)'
  });

  const triggerToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Derived Dashboard Metrics
  const metrics = useMemo(() => {
    const totalStudents = students.length;
    const pendingPlacement = students.filter(s => !s.assignedClassId).length;
    const activeClasses = classes.length;
    const needMentorAlerts = students.filter(s => s.assessment.needMentor).length;
    const failedCheckups = students.filter(s =>
      s.checkUps.some(c => c.status === 'Fail' || c.remediationActive)
    ).length;

    return { totalStudents, pendingPlacement, activeClasses, needMentorAlerts, failedCheckups };
  }, [students, classes]);

  // ==========================================
  // 3. HANDLERS FOR WORKFLOW ACTIONS
  // ==========================================

  // Create new student
  const handleAddNewStudent = (e) => {
    e.preventDefault();
    if (!newStudentForm.name.trim()) return;
    const newId = `STU-00${students.length + 1}`;
    const created = {
      id: newId,
      name: newStudentForm.name.trim(),
      age: Number(newStudentForm.age) || 10,
      track: newStudentForm.track,
      studentType: newStudentForm.studentType,
      scheduleSlots: [newStudentForm.scheduleSlot],
      assignedClassId: null,
      waitlistStatus: 'Pending Placement',
      assessment: {
        criteriaScores:
          newStudentForm.studentType === 'Type 1'
            ? { c1: 2, c2: 2, c3: 1, c4: 2 }
            : { c1: 3, c2: 3, c3: 3 },
        stoppingPhase: 'phase_2',
        needMentor: true,
        khanTotalScore: 60,
        knownModules: [],
        missingPrerequisites: ['Cần đánh giá chi tiết qua bài test đầu vào']
      },
      studyPlan: {
        currentPhase: 'phase_2',
        completedPhases: ['phase_1']
      },
      checkUps: [
        {
          id: `CHK-${Math.floor(100 + Math.random() * 900)}`,
          week: 'Tuần 1',
          topic: `Bài tập khởi động ${newStudentForm.track}`,
          codeSpaceUrl: `https://code.io/space/${newId.toLowerCase()}-init`,
          status: 'Pending',
          remediationActive: false,
          masteryChallenge: null
        }
      ]
    };

    setStudents(prev => [...prev, created]);
    setSelectedPlacementStudentId(newId);
    setShowNewStudentModal(false);
    setNewStudentForm({ name: '', age: 10, track: 'Scratch', studentType: 'Type 1', scheduleSlot: 'T6 (19:00 - 20:30)' });
    triggerToast(`Đã thêm học sinh ${created.name} (${newId}) vào danh sách chờ đánh giá.`);
  };

  // Update Placement Assessment
  const updateStudentAssessment = (studentId, updates) => {
    setStudents(prev =>
      prev.map(stu => {
        if (stu.id !== studentId) return stu;
        const updatedAssessment = { ...stu.assessment, ...updates };
        // Sync study plan current phase with stopping phase if updated
        const stoppingIndex = PHASES.findIndex(p => p.id === updatedAssessment.stoppingPhase);
        const completed = stoppingIndex > 0 ? PHASES.slice(0, stoppingIndex).map(p => p.id) : [];
        return {
          ...stu,
          studentType: updates.studentType || stu.studentType,
          track: updates.track || stu.track,
          assessment: updatedAssessment,
          studyPlan: {
            currentPhase: updatedAssessment.stoppingPhase,
            completedPhases: completed
          }
        };
      })
    );
  };

  // Assign student to existing class
  const handleAssignToClass = (studentId, classId) => {
    setStudents(prev =>
      prev.map(s =>
        s.id === studentId ? { ...s, assignedClassId: classId, waitlistStatus: 'Assigned' } : s
      )
    );
    setClasses(prev =>
      prev.map(c =>
        c.id === classId && !c.enrolledIds.includes(studentId)
          ? { ...c, enrolledIds: [...c.enrolledIds, studentId] }
          : c
      )
    );
    triggerToast(`Đã xếp học sinh vào lớp ${classId} thành công!`);
  };

  // Create new class based on matched schedule
  const handleCreateNewClass = (student, slot) => {
    const newClassId = `CLS-${student.track.slice(0, 2).toUpperCase()}-0${classes.length + 1}`;
    const newClass = {
      id: newClassId,
      name: `${student.track} Custom Group #${classes.length + 1}`,
      track: student.track,
      level: `${student.studentType}`,
      schedule: slot,
      capacity: 6,
      enrolledIds: [student.id],
      status: 'Active'
    };
    setClasses(prev => [...prev, newClass]);
    setStudents(prev =>
      prev.map(s =>
        s.id === student.id ? { ...s, assignedClassId: newClassId, waitlistStatus: 'Assigned' } : s
      )
    );
    triggerToast(`Đã mở lớp mới ${newClassId} (${slot}) và gán học sinh!`);
  };

  // Put student on Waitlist
  const handleAddToWaitlist = (studentId) => {
    setStudents(prev =>
      prev.map(s =>
        s.id === studentId ? { ...s, assignedClassId: null, waitlistStatus: 'Waitlist (Chờ mở lớp)' } : s
      )
    );
    triggerToast('Đã đưa học sinh vào danh sách chờ (Waitlist).', 'info');
  };

  // Check-up Pass / Fail & Remediation Workflow
  const handleCheckupVerdict = (studentId, checkupId, verdict) => {
    setStudents(prev =>
      prev.map(stu => {
        if (stu.id !== studentId) return stu;

        const currentPhaseIdx = PHASES.findIndex(p => p.id === stu.studyPlan.currentPhase);
        const currentPhaseObj = PHASES[currentPhaseIdx] || PHASES[0];

        if (verdict === 'Fail') {
          // Remediation workflow: Start over missing part + Assign Khan Academy Mastery Challenge
          const updatedCheckups = stu.checkUps.map(chk =>
            chk.id === checkupId
              ? {
                  ...chk,
                  status: 'Fail',
                  remediationActive: true,
                  masteryChallenge: `Khan Academy Mastery Challenge: Ôn lại [${currentPhaseObj.title}]`
                }
              : chk
          );
          // Remove current phase from completedPhases to enforce "Start over missing part"
          const filteredCompleted = stu.studyPlan.completedPhases.filter(
            pId => pId !== stu.studyPlan.currentPhase
          );

          return {
            ...stu,
            assessment: {
              ...stu.assessment,
              needMentor: true
            },
            studyPlan: {
              ...stu.studyPlan,
              completedPhases: filteredCompleted
            },
            checkUps: updatedCheckups
          };
        } else {
          // Pass -> Advance to next phase
          const nextIdx = Math.min(currentPhaseIdx + 1, PHASES.length - 1);
          const nextPhaseId = PHASES[nextIdx].id;
          const updatedCompleted = Array.from(
            new Set([...stu.studyPlan.completedPhases, stu.studyPlan.currentPhase])
          );

          const updatedCheckups = stu.checkUps.map(chk =>
            chk.id === checkupId
              ? {
                  ...chk,
                  status: 'Pass',
                  remediationActive: false,
                  masteryChallenge: null
                }
              : chk
          );

          return {
            ...stu,
            studyPlan: {
              currentPhase: nextPhaseId,
              completedPhases: updatedCompleted
            },
            checkUps: updatedCheckups
          };
        }
      })
    );

    if (verdict === 'Fail') {
      triggerToast(
        'Đã kích hoạt Remediation: Reset phase hiện tại & giao Khan Academy Mastery Challenge!',
        'warning'
      );
    } else {
      triggerToast('Đạt Check-up! Học sinh đã được mở khóa Phase tiếp theo.');
    }
  };

  // Export JSON database
  const getFullDatabaseJson = () => {
    return JSON.stringify(
      {
        schemaVersion: '1.0.0',
        exportedAt: new Date().toISOString(),
        tables: {
          Students: students,
          Classes: classes,
          Curriculum_Modules: modules,
          Instructor_Schedule: INSTRUCTOR_SCHEDULE
        }
      },
      null,
      2
    );
  };

  const handleCopyJson = () => {
    navigator.clipboard.writeText(getFullDatabaseJson());
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 2000);
    triggerToast('Đã sao chép JSON Database Schema vào bộ nhớ tạm!');
  };

  const handleDownloadJson = () => {
    const blob = new Blob([getFullDatabaseJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'coding-lms-database-schema.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  // ==========================================
  // 4. SUB-VIEWS RENDERERS
  // ==========================================

  const activePlacementStudent =
    students.find(s => s.id === selectedPlacementStudentId) || students[0];
  const activeMatcherStudent =
    students.find(s => s.id === selectedMatcherStudentId) || students[0];
  const activeCheckupStudent =
    students.find(s => s.id === selectedCheckupStudentId) || students[0];
  const activePortalStudent =
    students.find(s => s.id === studentPortalId) || students[0];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col">
      {/* TOP NAVIGATION BAR */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-200">
              <Code2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-slate-900 text-base sm:text-lg leading-tight">
                  CodeMentor OS
                </h1>
                <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-100">
                  LMS & Placement System
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">
                Scratch • Blocky • Python Adaptive Workflow
              </p>
            </div>
          </div>

          {/* Center Role Switcher */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              onClick={() => setRole('instructor')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                role === 'instructor'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              <span>Instructor Workspace</span>
            </button>
            <button
              onClick={() => setRole('student')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                role === 'student'
                  ? 'bg-white text-emerald-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              <span>Student Portal</span>
            </button>
          </div>

          {/* Right Action: Schema & Storage Inspector */}
          <button
            onClick={() => setShowSchemaDrawer(true)}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-medium transition-colors shadow-sm"
          >
            <Database className="w-4 h-4 text-emerald-400" />
            <span className="hidden sm:inline">Storage & Schema</span>
          </button>
        </div>

        {/* Instructor Sub-Navigation Tabs */}
        {role === 'instructor' && (
          <div className="bg-slate-50/80 border-t border-slate-200/80">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex overflow-x-auto no-scrollbar gap-2 py-2">
              {[
                { id: 'dashboard', label: '1. Tổng quan (Dashboard)', icon: LayoutDashboard },
                { id: 'placement', label: '2. Test đầu vào & Rubrics', icon: ClipboardCheck },
                { id: 'matcher', label: '3. Phân lớp & Lịch học', icon: Calendar },
                { id: 'checkup', label: '4. Lộ trình & Check-up', icon: RefreshCw }
              ].map(tab => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                      isActive
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-white hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </header>

      {/* TOAST NOTIFICATION */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-md animate-bounce">
          <div
            className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium ${
              toast.type === 'warning'
                ? 'bg-amber-50 border-amber-300 text-amber-900'
                : toast.type === 'info'
                ? 'bg-blue-50 border-blue-300 text-blue-900'
                : 'bg-emerald-50 border-emerald-300 text-emerald-900'
            }`}
          >
            {toast.type === 'warning' ? (
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {role === 'instructor' ? (
          <>
            {/* ============================================================== */}
            {/* TAB 1: DASHBOARD                                               */}
            {/* ============================================================== */}
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                {/* Top Header & Quick Add */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">
                      Trung tâm Điều hành Giảng dạy (Instructor Overview)
                    </h2>
                    <p className="text-sm text-slate-500">
                      Theo dõi trạng thái đánh giá đầu vào, xếp lớp tự động và cảnh báo hổng kiến thức.
                    </p>
                  </div>
                  <button
                    onClick={() => setShowNewStudentModal(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition-all"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Tiếp nhận Học sinh mới</span>
                  </button>
                </div>

                {/* Metrics Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Tổng Học Sinh
                      </span>
                      <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                        <Users className="w-5 h-5" />
                      </div>
                    </div>
                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="text-3xl font-bold text-slate-900">{metrics.totalStudents}</span>
                      <span className="text-xs text-slate-500">Scratch / Python / Blocky</span>
                    </div>
                  </div>

                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Chờ Phân Lớp
                      </span>
                      <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                        <Clock className="w-5 h-5" />
                      </div>
                    </div>
                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="text-3xl font-bold text-amber-600">
                        {metrics.pendingPlacement}
                      </span>
                      <span className="text-xs text-slate-500">Cần khớp lịch GV-HS</span>
                    </div>
                  </div>

                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Lớp Đang Hoạt Động
                      </span>
                      <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                        <Layers className="w-5 h-5" />
                      </div>
                    </div>
                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="text-3xl font-bold text-emerald-600">
                        {metrics.activeClasses}
                      </span>
                      <span className="text-xs text-slate-500">Lớp phân tầng theo Type</span>
                    </div>
                  </div>

                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Cảnh Báo Cần Mentor
                      </span>
                      <div className="w-9 h-9 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
                        <ShieldAlert className="w-5 h-5" />
                      </div>
                    </div>
                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="text-3xl font-bold text-rose-600">
                        {metrics.needMentorAlerts}
                      </span>
                      <span className="text-xs text-slate-500">
                        {metrics.failedCheckups} trượt Check-up tuần
                      </span>
                    </div>
                  </div>
                </div>

                {/* Two-Column Actionable Panels */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Left: Alerts & Remediation Queue */}
                  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-rose-50/40">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5 text-rose-600" />
                        <h3 className="font-bold text-slate-900">
                          Cần Can Thiệp & Mentor (Priority Alerts)
                        </h3>
                      </div>
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-rose-100 text-rose-700">
                        Action Required
                      </span>
                    </div>
                    <div className="divide-y divide-slate-100">
                      {students
                        .filter(
                          s =>
                            s.assessment.needMentor ||
                            s.checkUps.some(c => c.status === 'Fail') ||
                            !s.assignedClassId
                        )
                        .map(stu => {
                          const hasFailed = stu.checkUps.some(c => c.status === 'Fail');
                          return (
                            <div
                              key={stu.id}
                              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50 transition-colors"
                            >
                              <div>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-bold text-slate-900">{stu.name}</span>
                                  <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                                    {stu.track} • {stu.studentType}
                                  </span>
                                  {hasFailed && (
                                    <span className="text-xs px-2 py-0.5 rounded bg-rose-100 text-rose-700 font-semibold">
                                      Failed Check-up
                                    </span>
                                  )}
                                  {!stu.assignedClassId && (
                                    <span className="text-xs px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-semibold">
                                      Chưa xếp lớp
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-slate-500 mt-1">
                                  Điểm dừng hiện tại:{' '}
                                  <strong className="text-slate-700">
                                    {PHASES.find(p => p.id === stu.studyPlan.currentPhase)?.title}
                                  </strong>
                                </p>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                {!stu.assignedClassId ? (
                                  <button
                                    onClick={() => {
                                      setSelectedMatcherStudentId(stu.id);
                                      setActiveTab('matcher');
                                    }}
                                    className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold flex items-center gap-1"
                                  >
                                    <span>Xếp lớp</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => {
                                      setSelectedCheckupStudentId(stu.id);
                                      setActiveTab('checkup');
                                    }}
                                    className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1"
                                  >
                                    <span>Check-up</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </div>

                  {/* Right: Student Roster Overview */}
                  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                      <h3 className="font-bold text-slate-900">Danh Sách Học Sinh & Phân Loại</h3>
                      <span className="text-xs text-slate-500">Click để chấm Test đầu vào</span>
                    </div>
                    <div className="divide-y divide-slate-100">
                      {students.map(stu => (
                        <div
                          key={stu.id}
                          className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-slate-900">{stu.name}</span>
                              <span
                                className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                                  stu.studentType === 'Type 1'
                                    ? 'bg-sky-100 text-sky-800'
                                    : 'bg-purple-100 text-purple-800'
                                }`}
                              >
                                {stu.studentType}
                              </span>
                            </div>
                            <div className="text-xs text-slate-500 mt-1 flex items-center gap-3">
                              <span>Track: {stu.track}</span>
                              <span>•</span>
                              <span>Khan Test: {stu.assessment.khanTotalScore}%</span>
                              <span>•</span>
                              <span>
                                Lớp:{' '}
                                <strong className="text-slate-700">
                                  {stu.assignedClassId || stu.waitlistStatus || 'Chưa có'}
                                </strong>
                              </span>
                            </div>
                          </div>
                          <button
                            onClick={() => {
                              setSelectedPlacementStudentId(stu.id);
                              setActiveTab('placement');
                            }}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 text-xs font-medium transition-colors"
                          >
                            Rubrics
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* TAB 2: PLACEMENT & RUBRICS (TEST ĐẦU VÀO)                      */}
            {/* ============================================================== */}
            {activeTab === 'placement' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      Đánh Giá Đầu Vào & Phân Loại Năng Lực (Placement & Diagnostic Check)
                    </h2>
                    <p className="text-sm text-slate-500">
                      Phân loại Type 1 (Chưa biết code) / Type 2 (Đã biết code), xác định điểm dừng & lỗ hổng kiến thức.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-semibold text-slate-500">Chọn học sinh:</label>
                    <select
                      value={activePlacementStudent.id}
                      onChange={e => setSelectedPlacementStudentId(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      {students.map(s => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.track} - {s.studentType})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Left Column: Type Classification & Criteria Rubrics */}
                  <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                        <h3 className="font-bold text-slate-900 flex items-center gap-2">
                          <Sliders className="w-5 h-5 text-indigo-600" />
                          <span>1. Phân loại nhóm học sinh (Classify Student Level)</span>
                        </h3>
                        <div className="flex rounded-xl bg-slate-100 p-1 border border-slate-200">
                          {['Type 1', 'Type 2'].map(t => (
                            <button
                              key={t}
                              onClick={() =>
                                updateStudentAssessment(activePlacementStudent.id, {
                                  studentType: t,
                                  criteriaScores:
                                    t === 'Type 1'
                                      ? { c1: 3, c2: 3, c3: 2, c4: 3 }
                                      : { c1: 3, c2: 3, c3: 3 }
                                })
                              }
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                                activePlacementStudent.studentType === t
                                  ? 'bg-indigo-600 text-white shadow-sm'
                                  : 'text-slate-600 hover:text-slate-900'
                              }`}
                            >
                              {t === 'Type 1'
                                ? 'Type 1: Never knew Scratch/Python/Blocky'
                                : 'Type 2: Already knew Scratch/Python/Blocky'}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Criteria Sliders */}
                      <div className="space-y-4">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                          {activePlacementStudent.studentType === 'Type 1'
                            ? 'Check 4 Criteria (Đánh giá khả năng tiếp cận ban đầu - Thang 1 đến 5):'
                            : 'Check 3 Criteria (Đánh giá chiều sâu tư duy & tự giải quyết vấn đề - Thang 1 đến 5):'}
                        </p>

                        {(activePlacementStudent.studentType === 'Type 1'
                          ? TYPE_1_CRITERIA
                          : TYPE_2_CRITERIA
                        ).map(crit => {
                          const score = activePlacementStudent.assessment.criteriaScores[crit.id] || 3;
                          return (
                            <div
                              key={crit.id}
                              className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div>
                                  <div className="font-semibold text-sm text-slate-900">
                                    {crit.label}
                                  </div>
                                  <div className="text-xs text-slate-500">{crit.desc}</div>
                                </div>
                                <span
                                  className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                                    score <= 2
                                      ? 'bg-rose-100 text-rose-700'
                                      : score === 3
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-emerald-100 text-emerald-700'
                                  }`}
                                >
                                  {score} / 5 {score <= 2 ? '(Weak)' : ''}
                                </span>
                              </div>
                              <input
                                type="range"
                                min="1"
                                max="5"
                                value={score}
                                onChange={e =>
                                  updateStudentAssessment(activePlacementStudent.id, {
                                    criteriaScores: {
                                      ...activePlacementStudent.assessment.criteriaScores,
                                      [crit.id]: Number(e.target.value)
                                    }
                                  })
                                }
                                className="w-full accent-indigo-600 cursor-pointer"
                              />
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Center Module Library & Prerequisites */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                      <h3 className="font-bold text-slate-900 flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-indigo-600" />
                        <span>2. Map to Center Library (Kiến thức đã biết & Tiên quyết)</span>
                      </h3>
                      <p className="text-xs text-slate-500">
                        Chọn các module học sinh đã nắm vững trong thư viện trung tâm để hệ thống tự động lọc kiến thức tiên quyết còn thiếu:
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {modules.map(mod => {
                          const isChecked = activePlacementStudent.assessment.knownModules.includes(
                            mod.id
                          );
                          return (
                            <label
                              key={mod.id}
                              className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                                isChecked
                                  ? 'bg-indigo-50/70 border-indigo-300'
                                  : 'bg-white border-slate-200 hover:bg-slate-50'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => {
                                  const current = activePlacementStudent.assessment.knownModules;
                                  const updated = isChecked
                                    ? current.filter(id => id !== mod.id)
                                    : [...current, mod.id];
                                  updateStudentAssessment(activePlacementStudent.id, {
                                    knownModules: updated
                                  });
                                }}
                                className="mt-1 rounded text-indigo-600 focus:ring-indigo-500"
                              />
                              <div className="text-xs">
                                <div className="font-bold text-slate-900">
                                  [{mod.track}] {mod.name}
                                </div>
                                <div className="text-slate-500 mt-1">
                                  Tiên quyết: {mod.prerequisites.join(', ')}
                                </div>
                              </div>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Stopping Point, Mentor Flag & Khan Academy Total Test */}
                  <div className="space-y-6">
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
                      <h3 className="font-bold text-slate-900">
                        3. Identify Stopping Point & Gaps
                      </h3>

                      {/* Track Selector */}
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                          Ngôn ngữ / Công cụ giảng dạy (Track)
                        </label>
                        <select
                          value={activePlacementStudent.track}
                          onChange={e =>
                            updateStudentAssessment(activePlacementStudent.id, {
                              track: e.target.value
                            })
                          }
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-medium"
                        >
                          <option value="Scratch">Scratch</option>
                          <option value="Blocky">Blocky</option>
                          <option value="Python">Python</option>
                        </select>
                      </div>

                      {/* Stopping Phase Selector */}
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                          Which phase do they stop at? (Điểm dừng lộ trình)
                        </label>
                        <select
                          value={activePlacementStudent.assessment.stoppingPhase}
                          onChange={e =>
                            updateStudentAssessment(activePlacementStudent.id, {
                              stoppingPhase: e.target.value
                            })
                          }
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-medium bg-indigo-50/50 text-indigo-950"
                        >
                          {PHASES.map(p => (
                            <option key={p.id} value={p.id}>
                              {p.title}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Khan Academy Total Test Score */}
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                          Khan Academy Total Test Score (%)
                        </label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={activePlacementStudent.assessment.khanTotalScore}
                          onChange={e =>
                            updateStudentAssessment(activePlacementStudent.id, {
                              khanTotalScore: Number(e.target.value)
                            })
                          }
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold"
                        />
                      </div>

                      {/* Need a Mentor Toggle */}
                      <div className="p-4 rounded-xl bg-rose-50/70 border border-rose-200 flex items-center justify-between">
                        <div>
                          <div className="text-sm font-bold text-rose-900">Need a Mentor?</div>
                          <div className="text-xs text-rose-700">
                            Cần kèm 1-1 để vá lỗ hổng trước khi vào lớp
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            updateStudentAssessment(activePlacementStudent.id, {
                              needMentor: !activePlacementStudent.assessment.needMentor
                            })
                          }
                          className={`w-12 h-6 rounded-full transition-colors p-1 ${
                            activePlacementStudent.assessment.needMentor
                              ? 'bg-rose-600'
                              : 'bg-slate-300'
                          }`}
                        >
                          <div
                            className={`w-4 h-4 rounded-full bg-white transition-transform ${
                              activePlacementStudent.assessment.needMentor
                                ? 'translate-x-6'
                                : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                      <button
                        onClick={() => {
                          triggerToast(
                            `Đã lưu hồ sơ Placement Test cho ${activePlacementStudent.name}!`
                          );
                          setSelectedMatcherStudentId(activePlacementStudent.id);
                          setActiveTab('matcher');
                        }}
                        className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-sm flex items-center justify-center gap-2 transition-all"
                      >
                        <span>Lưu & Chuyển sang Phân Lớp</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* TAB 3: CLASS & SCHEDULE MATCHER (PHÂN LỚP & LỊCH HỌC)          */}
            {/* ============================================================== */}
            {activeTab === 'matcher' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      Hệ Thống Khớp Lịch & Phân Lớp Tự Động (Class & Schedule Matcher)
                    </h2>
                    <p className="text-sm text-slate-500">
                      Đối chiếu lịch rảnh học sinh, lịch trống giáo viên và sĩ số lớp hiện có để Xếp lớp / Mở lớp mới / Đưa vào Waitlist.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-semibold text-slate-500">Học sinh cần xếp:</label>
                    <select
                      value={activeMatcherStudent.id}
                      onChange={e => setSelectedMatcherStudentId(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-800"
                    >
                      {students.map(s => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.track} • {s.assignedClassId || 'Chưa có lớp'})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Student Availability & Constraints */}
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                    <h3 className="font-bold text-slate-900">Hồ sơ Lịch Rảnh Học Sinh</h3>
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Học sinh:</span>
                        <span className="font-bold text-slate-900">{activeMatcherStudent.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Track & Level:</span>
                        <span className="font-semibold text-indigo-700">
                          {activeMatcherStudent.track} ({activeMatcherStudent.studentType})
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Trạng thái hiện tại:</span>
                        <span className="font-semibold text-emerald-700">
                          {activeMatcherStudent.assignedClassId ||
                            activeMatcherStudent.waitlistStatus ||
                            'Chưa xếp lớp'}
                        </span>
                      </div>
                    </div>

                    <div>
                      <div className="text-xs font-semibold text-slate-600 mb-2">
                        Khung giờ rảnh của học sinh (Click để bật/tắt khung giờ):
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {INSTRUCTOR_SCHEDULE.map(slot => {
                          const isSelected = activeMatcherStudent.scheduleSlots.includes(slot);
                          return (
                            <button
                              key={slot}
                              onClick={() => {
                                setStudents(prev =>
                                  prev.map(s => {
                                    if (s.id !== activeMatcherStudent.id) return s;
                                    const updatedSlots = isSelected
                                      ? s.scheduleSlots.filter(x => x !== slot)
                                      : [...s.scheduleSlots, slot];
                                    return { ...s, scheduleSlots: updatedSlots };
                                  })
                                );
                              }}
                              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                                isSelected
                                  ? 'bg-indigo-600 text-white border-indigo-600'
                                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                              }`}
                            >
                              {slot}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Matching Engine Results */}
                  <div className="lg:col-span-2 space-y-4">
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                      <h3 className="font-bold text-slate-900 flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-amber-500" />
                        <span>Kết Quả Khớp Lịch & Đề Xuất Điều Phối</span>
                      </h3>

                      {/* Evaluate matching classes */}
                      {(() => {
                        const matchingClasses = classes.filter(
                          c =>
                            c.track === activeMatcherStudent.track &&
                            activeMatcherStudent.scheduleSlots.includes(c.schedule) &&
                            c.enrolledIds.length < c.capacity
                        );

                        const instructorFreeSlots = activeMatcherStudent.scheduleSlots.filter(slot =>
                          INSTRUCTOR_SCHEDULE.includes(slot)
                        );

                        return (
                          <div className="space-y-4">
                            {matchingClasses.length > 0 ? (
                              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-3">
                                <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
                                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                                  <span>
                                    Available Class Found → Đề xuất xếp vào lớp có sẵn
                                  </span>
                                </div>
                                {matchingClasses.map(cls => (
                                  <div
                                    key={cls.id}
                                    className="bg-white p-4 rounded-xl border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                                  >
                                    <div>
                                      <div className="font-bold text-slate-900">
                                        {cls.name} ({cls.id})
                                      </div>
                                      <div className="text-xs text-slate-500 mt-0.5">
                                        Lịch học: <strong>{cls.schedule}</strong> • Sĩ số:{' '}
                                        {cls.enrolledIds.length}/{cls.capacity} • Trình độ:{' '}
                                        {cls.level}
                                      </div>
                                    </div>
                                    <button
                                      onClick={() =>
                                        handleAssignToClass(activeMatcherStudent.id, cls.id)
                                      }
                                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm"
                                    >
                                      Assign to Class
                                    </button>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-3">
                                <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
                                  <AlertTriangle className="w-5 h-5 text-amber-600" />
                                  <span>
                                    No Existing Class Match → Đề xuất Mở lớp mới hoặc Đưa vào Waitlist
                                  </span>
                                </div>
                                <p className="text-xs text-amber-800">
                                  Không có lớp {activeMatcherStudent.track} nào đang mở trùng khung giờ rảnh của học sinh.
                                </p>

                                <div className="flex flex-wrap gap-3 pt-1">
                                  {instructorFreeSlots.map(slot => (
                                    <button
                                      key={slot}
                                      onClick={() =>
                                        handleCreateNewClass(activeMatcherStudent, slot)
                                      }
                                      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm flex items-center gap-1.5"
                                    >
                                      <Plus className="w-4 h-4" />
                                      <span>Create New Class ({slot})</span>
                                    </button>
                                  ))}
                                  <button
                                    onClick={() => handleAddToWaitlist(activeMatcherStudent.id)}
                                    className="px-4 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold"
                                  >
                                    Add to Waitlist (Chờ ghép lớp)
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })()}

                      {/* All Active Classes Overview */}
                      <div className="pt-4 border-t border-slate-100">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                          Danh sách toàn bộ lớp hiện tại ({classes.length} lớp)
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {classes.map(cls => (
                            <div
                              key={cls.id}
                              className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 text-xs space-y-1"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-slate-900">{cls.name}</span>
                                <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 font-semibold">
                                  {cls.track}
                                </span>
                              </div>
                              <div className="text-slate-600">Lịch: {cls.schedule}</div>
                              <div className="text-slate-500">
                                Sĩ số: {cls.enrolledIds.length}/{cls.capacity} học sinh
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* TAB 4: STUDY PLAN & CHECK-UP SYSTEM                            */}
            {/* ============================================================== */}
            {activeTab === 'checkup' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      Theo Dõi Lộ Trình & Kiểm Tra Bài Tập (Study Plan & Check-Up System)
                    </h2>
                    <p className="text-sm text-slate-500">
                      Chấm bài trên Code.io Code Space. Nếu <strong>Fail</strong>, hệ thống tự động reset phần kiến thức hổng & giao Khan Academy Mastery Challenge.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-semibold text-slate-500">Học sinh:</label>
                    <select
                      value={activeCheckupStudent.id}
                      onChange={e => setSelectedCheckupStudentId(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-800"
                    >
                      {students.map(s => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.track})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* 6-Phase Progression Stepper */}
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                    <h3 className="font-bold text-slate-900">
                      Core Module Progression (6 Phases)
                    </h3>
                    <div className="space-y-3">
                      {PHASES.map(phase => {
                        const isCompleted = activeCheckupStudent.studyPlan.completedPhases.includes(
                          phase.id
                        );
                        const isCurrent =
                          activeCheckupStudent.studyPlan.currentPhase === phase.id;
                        return (
                          <div
                            key={phase.id}
                            className={`p-3.5 rounded-xl border transition-all ${
                              isCurrent
                                ? 'bg-indigo-50 border-indigo-400 shadow-sm'
                                : isCompleted
                                ? 'bg-emerald-50/50 border-emerald-200'
                                : 'bg-slate-50 border-slate-200 opacity-70'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-slate-900">
                                {phase.title}
                              </span>
                              {isCompleted ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                              ) : isCurrent ? (
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-600 text-white">
                                  In Progress
                                </span>
                              ) : null}
                            </div>
                            <p className="text-xs text-slate-500 mt-1">{phase.desc}</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Exercises Check-Up & Remediation Trigger */}
                  <div className="lg:col-span-2 space-y-4">
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-slate-900">
                          Exercises Check-Up System (Daily / Weekly Tracking)
                        </h3>
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">
                          Code.io Code Space Integration
                        </span>
                      </div>

                      {activeCheckupStudent.checkUps.map(chk => (
                        <div
                          key={chk.id}
                          className="p-5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-4"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold px-2 py-0.5 rounded bg-indigo-100 text-indigo-800">
                                  {chk.week}
                                </span>
                                <h4 className="font-bold text-slate-900">{chk.topic}</h4>
                              </div>
                              <a
                                href={chk.codeSpaceUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs text-indigo-600 hover:underline mt-1.5 font-medium"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                                <span>Mở bài làm trên Code.io Code Space ({chk.codeSpaceUrl})</span>
                              </a>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                onClick={() =>
                                  handleCheckupVerdict(activeCheckupStudent.id, chk.id, 'Pass')
                                }
                                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                                  chk.status === 'Pass'
                                    ? 'bg-emerald-600 text-white shadow-sm'
                                    : 'bg-white border border-slate-300 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700'
                                }`}
                              >
                                <CheckCircle2 className="w-4 h-4" />
                                <span>Pass</span>
                              </button>
                              <button
                                onClick={() =>
                                  handleCheckupVerdict(activeCheckupStudent.id, chk.id, 'Fail')
                                }
                                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                                  chk.status === 'Fail'
                                    ? 'bg-rose-600 text-white shadow-sm'
                                    : 'bg-white border border-slate-300 text-slate-700 hover:bg-rose-50 hover:text-rose-700'
                                }`}
                              >
                                <XCircle className="w-4 h-4" />
                                <span>Fail (Trigger Remediation)</span>
                              </button>
                            </div>
                          </div>

                          {/* Remediation Alert Box when Failed */}
                          {chk.remediationActive && (
                            <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 space-y-2">
                              <div className="flex items-center gap-2 text-amber-900 font-bold text-xs uppercase tracking-wider">
                                <RotateCcw className="w-4 h-4 text-amber-600" />
                                <span>Automated Remediation Activated (If Fail → Start Over Missing Part)</span>
                              </div>
                              <p className="text-xs text-amber-900">
                                • Hệ thống đã đặt lại trạng thái hoàn thành của{' '}
                                <strong>
                                  {
                                    PHASES.find(
                                      p => p.id === activeCheckupStudent.studyPlan.currentPhase
                                    )?.title
                                  }
                                </strong>{' '}
                                để học sinh luyện lại phần hổng.
                              </p>
                              <p className="text-xs text-amber-900 font-semibold">
                                • Bài tập bổ trợ đã giao: {chk.masteryChallenge}
                              </p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          /* ================================================================ */
          /* STUDENT PORTAL VIEW                                              */
          /* ================================================================ */
          <div className="space-y-6">
            {/* Student Switcher Banner */}
            <div className="bg-emerald-900 text-white p-6 rounded-2xl shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-800 text-emerald-200 text-xs font-semibold mb-2">
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>Student Learning Portal (Góc nhìn Học sinh)</span>
                </div>
                <h2 className="text-2xl font-bold">
                  Xin chào, {activePortalStudent.name}!
                </h2>
                <p className="text-sm text-emerald-100 mt-1">
                  Lộ trình cá nhân hóa môn <strong>{activePortalStudent.track}</strong> • Lớp:{' '}
                  <strong>{activePortalStudent.assignedClassId || 'Đang chờ xếp lớp'}</strong>
                </p>
              </div>
              <div className="bg-emerald-800/80 p-3 rounded-xl border border-emerald-700">
                <label className="block text-[11px] uppercase tracking-wider text-emerald-200 font-semibold mb-1">
                  Xem thử dưới góc nhìn học sinh:
                </label>
                <select
                  value={activePortalStudent.id}
                  onChange={e => setStudentPortalId(e.target.value)}
                  className="px-3 py-1.5 rounded-lg bg-white text-slate-900 text-sm font-bold"
                >
                  {students.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.track})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left: Personalized 6-Phase Roadmap */}
              <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                <h3 className="font-bold text-slate-900 text-lg">
                  Lộ Trình Học Tập Của Bạn (My Study Plan)
                </h3>
                <div className="space-y-3">
                  {PHASES.map(phase => {
                    const isDone = activePortalStudent.studyPlan.completedPhases.includes(phase.id);
                    const isCurrent = activePortalStudent.studyPlan.currentPhase === phase.id;
                    return (
                      <div
                        key={phase.id}
                        className={`p-4 rounded-xl border flex items-center justify-between gap-4 ${
                          isCurrent
                            ? 'bg-emerald-50/70 border-emerald-400 shadow-sm'
                            : isDone
                            ? 'bg-slate-50 border-slate-200'
                            : 'bg-white border-slate-100 opacity-60'
                        }`}
                      >
                        <div>
                          <div className="font-bold text-sm text-slate-900">{phase.title}</div>
                          <div className="text-xs text-slate-500 mt-0.5">{phase.desc}</div>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold shrink-0 ${
                            isDone
                              ? 'bg-emerald-100 text-emerald-800'
                              : isCurrent
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {isDone ? 'Hoàn thành' : isCurrent ? 'Đang học' : 'Chưa mở'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right: Tasks, Prerequisites & Mastery Challenge */}
              <div className="space-y-6">
                {/* Active Exercises & Mastery Challenges */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                  <h3 className="font-bold text-slate-900">Bài Tập & Thử Thách Tuần Này</h3>
                  {activePortalStudent.checkUps.map(chk => (
                    <div
                      key={chk.id}
                      className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
                    >
                      <div className="text-xs font-bold text-indigo-700">{chk.week}</div>
                      <div className="font-bold text-sm text-slate-900">{chk.topic}</div>
                      <a
                        href={chk.codeSpaceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full py-2 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                      >
                        <Code2 className="w-4 h-4" />
                        <span>Mở Code.io Code Space</span>
                      </a>

                      {chk.remediationActive && chk.masteryChallenge && (
                        <div className="p-3 rounded-lg bg-amber-50 border border-amber-300 text-xs text-amber-900 space-y-1">
                          <div className="font-bold flex items-center gap-1">
                            <RotateCcw className="w-3.5 h-3.5 text-amber-600" />
                            <span>Nhiệm vụ ôn tập bổ sung:</span>
                          </div>
                          <p>{chk.masteryChallenge}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Prerequisites */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                  <h3 className="font-bold text-slate-900">Kiến Thức Nền Cần Lưu Ý</h3>
                  {activePortalStudent.assessment.missingPrerequisites.length > 0 ? (
                    <ul className="space-y-2">
                      {activePortalStudent.assessment.missingPrerequisites.map((pre, i) => (
                        <li
                          key={i}
                          className="text-xs p-2.5 rounded-lg bg-rose-50 text-rose-800 border border-rose-100 font-medium"
                        >
                          • {pre}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-emerald-700 font-medium">
                      Bạn đã nắm vững toàn bộ kiến thức tiên quyết cho giai đoạn hiện tại!
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ==================================================================== */}
      {/* NEW STUDENT MODAL                                                    */}
      {/* ==================================================================== */}
      {showNewStudentModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-slate-900">Tiếp Nhận Học Sinh Mới</h3>
              <button
                onClick={() => setShowNewStudentModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddNewStudent} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Họ và tên học sinh
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Đặng Minh Anh"
                  value={newStudentForm.name}
                  onChange={e => setNewStudentForm({ ...newStudentForm, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Tuổi</label>
                  <input
                    type="number"
                    min="6"
                    max="18"
                    value={newStudentForm.age}
                    onChange={e => setNewStudentForm({ ...newStudentForm, age: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Môn học</label>
                  <select
                    value={newStudentForm.track}
                    onChange={e => setNewStudentForm({ ...newStudentForm, track: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  >
                    <option value="Scratch">Scratch</option>
                    <option value="Blocky">Blocky</option>
                    <option value="Python">Python</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Phân loại đầu vào sơ bộ
                </label>
                <select
                  value={newStudentForm.studentType}
                  onChange={e =>
                    setNewStudentForm({ ...newStudentForm, studentType: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                >
                  <option value="Type 1">Type 1: Chưa từng học lập trình</option>
                  <option value="Type 2">Type 2: Đã từng học Scratch/Python/Blocky</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Khung giờ rảnh ưu tiên
                </label>
                <select
                  value={newStudentForm.scheduleSlot}
                  onChange={e =>
                    setNewStudentForm({ ...newStudentForm, scheduleSlot: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                >
                  {INSTRUCTOR_SCHEDULE.map(slot => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewStudentModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium text-slate-700"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold"
                >
                  Tạo hồ sơ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* LIVE DATA SCHEMA & STORAGE INSPECTOR DRAWER                          */}
      {/* ==================================================================== */}
      {showSchemaDrawer && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex justify-end">
          <div className="bg-slate-900 text-slate-100 w-full max-w-2xl h-full flex flex-col shadow-2xl border-l border-slate-800">
            <div className="p-5 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Database className="w-5 h-5 text-emerald-400" />
                <div>
                  <h3 className="font-bold text-white text-base">
                    Live Storage & Database Schema Inspector
                  </h3>
                  <p className="text-xs text-slate-400">
                    Dữ liệu JSON cập nhật thời gian thực để import vào Supabase / Firebase / Airtable
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowSchemaDrawer(false)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="px-5 py-3 bg-slate-950 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs text-slate-400">
                Tables: <span className="text-emerald-400 font-mono">Students</span>,{' '}
                <span className="text-emerald-400 font-mono">Classes</span>,{' '}
                <span className="text-emerald-400 font-mono">Curriculum_Modules</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyJson}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white"
                >
                  {copiedJson ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedJson ? 'Copied!' : 'Copy JSON'}</span>
                </button>
                <button
                  onClick={handleDownloadJson}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export .JSON</span>
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-5 font-mono text-xs text-emerald-300 bg-slate-950">
              <pre>{getFullDatabaseJson()}</pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}