import React, { useState } from 'react';
import { motion } from 'motion/react';
import { RotateCcw, ArrowRight } from 'lucide-react';

// 4 lớp đường cong đối xứng trái & phải mô phỏng gáy sách ở giữa (x = 400, y = 430) mở ra
const BOOK_SPREAD_PATHS = [
  // Trang ngoài cùng
  {
    d: 'M 400 430 C 310 430, 180 410, 70 365 L 70 95 C 180 135, 310 155, 400 155',
    delay: 0.56,
    opacity: 0.25
  },
  {
    d: 'M 400 430 C 490 430, 620 410, 730 365 L 730 95 C 620 135, 490 155, 400 155',
    delay: 0.56,
    opacity: 0.25
  },
  // Trang giữa
  {
    d: 'M 400 430 C 315 430, 195 415, 95 380 L 95 110 C 195 145, 315 160, 400 160',
    delay: 0.63,
    opacity: 0.45
  },
  {
    d: 'M 400 430 C 485 430, 605 415, 705 380 L 705 110 C 605 145, 485 160, 400 160',
    delay: 0.63,
    opacity: 0.45
  },
  // Trang chính (mặt sách mở ra chứa ô Login)
  {
    d: 'M 400 430 C 320 430, 210 422, 120 395 L 120 125 C 210 152, 320 165, 400 165',
    delay: 0.7,
    opacity: 0.9
  },
  {
    d: 'M 400 430 C 480 430, 590 422, 680 395 L 680 125 C 590 152, 480 165, 400 165',
    delay: 0.7,
    opacity: 0.9
  },
  // Đường gáy sách ở giữa
  {
    d: 'M 400 430 L 400 155',
    delay: 0.56,
    opacity: 0.35
  }
];

export default function LoginPage({ onLoginSuccess }) {
  const [replayKey, setReplayKey] = useState(0);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = e => {
    e.preventDefault();
    onLoginSuccess?.({
      name: email.split('@')[0] || 'Giao Phan',
      email: email || 'instructor@autodidact.edu.vn'
    });
  };

  return (
    <div className="relative min-h-screen w-screen overflow-hidden bg-[#0b0f19] text-white flex items-center justify-center p-4">
      {/* Nút Replay nhỏ góc trên phải để bạn test lại animation bất cứ lúc nào */}
      <button
        type="button"
        onClick={() => setReplayKey(k => k + 1)}
        className="fixed top-4 right-4 z-30 inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] text-white/70 hover:text-white border border-white/15 bg-white/5 rounded-sm cursor-pointer"
      >
        <RotateCcw className="w-3 h-3" />
        <span>Replay intro</span>
      </button>

      <div
        key={replayKey}
        className="relative w-full max-w-[800px] h-[540px] flex items-center justify-center"
      >
        {/* Sân khấu SVG cho Dot rơi + Các line cong mở sách */}
        <svg
          viewBox="0 0 800 540"
          className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
        >
          {/* NHỊP 1: Dot trắng rơi từ trên xuống chạm điểm gáy sách (400, 430) */}
          <motion.circle
            cx={400}
            cy={430}
            r={5}
            fill="#ffffff"
            initial={{ y: -410, scaleY: 1.5, scaleX: 0.75, opacity: 1 }}
            animate={{
              y: [-410, 0, 0],
              scaleY: [1.5, 0.55, 0],
              scaleX: [0.75, 1.45, 0],
              opacity: [1, 1, 0]
            }}
            transition={{
              duration: 0.62,
              times: [0, 0.85, 1],
              ease: [0.55, 0, 1, 0.45]
            }}
          />

          {/* Vòng sóng nhẹ ngay điểm chạm đáy */}
          <motion.ellipse
            cx={400}
            cy={430}
            rx={6}
            ry={2}
            fill="none"
            stroke="#ffffff"
            strokeWidth="1.2"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: [0, 4.5], opacity: [0.85, 0] }}
            transition={{ delay: 0.53, duration: 0.45, ease: 'easeOut' }}
          />

          {/* NHỊP 2: Tung ra các line cong đối xứng như mở quyển sách */}
          {BOOK_SPREAD_PATHS.map((item, idx) => (
            <motion.path
              key={idx}
              d={item.d}
              fill="none"
              stroke="#ffffff"
              strokeWidth={idx >= 4 && idx <= 5 ? 1.5 : 1}
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: item.opacity }}
              transition={{
                pathLength: {
                  delay: item.delay,
                  duration: 0.75,
                  ease: [0.22, 1, 0.36, 1]
                },
                opacity: {
                  delay: item.delay,
                  duration: 0.2
                }
              }}
            />
          ))}
        </svg>

        {/* NHỊP 3: Ô Login hiện ra ở trung tâm trang sách vừa mở */}
        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 14, scale: 0.94, filter: 'blur(6px)' }}
          animate={{ opacity: 1, y: -12, scale: 1, filter: 'blur(0px)' }}
          transition={{
            delay: 1.05,
            duration: 0.55,
            ease: [0.22, 1, 0.36, 1]
          }}
          className="relative z-10 w-full max-w-[330px] bg-[#111827]/90 backdrop-blur-md border border-white/15 rounded-sm p-6 space-y-4 shadow-2xl"
        >
          <div className="space-y-1 text-center">
            <div className="inline-block px-2 py-0.5 text-[10px] uppercase tracking-widest bg-white text-[#0b0f19] font-medium rounded-sm">
              Autodidact
            </div>
            <h1 className="text-base font-medium text-white pt-1">
              Instructor Workspace
            </h1>
            <p className="text-[11px] text-white/60">
              Sign in to open your teaching book
            </p>
          </div>

          <div className="space-y-2.5">
            <div>
              <label className="block text-[11px] text-white/70 mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="giao.phan@autodidact.edu.vn"
                className="w-full px-3 py-2 text-xs bg-white/5 border border-white/15 rounded-sm text-white placeholder:text-white/30 focus:outline-none focus:border-white"
              />
            </div>

            <div>
              <label className="block text-[11px] text-white/70 mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3 py-2 text-xs bg-white/5 border border-white/15 rounded-sm text-white placeholder:text-white/30 focus:outline-none focus:border-white"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2 px-3 bg-white text-[#0b0f19] text-xs font-medium rounded-sm hover:bg-white/90 transition inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>Open Workspace</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </motion.form>
      </div>
    </div>
  );
}