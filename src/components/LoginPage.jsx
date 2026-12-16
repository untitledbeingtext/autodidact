import React, { useState } from 'react';
import { LogIn, ShieldCheck } from 'lucide-react';

export default function LoginPage({ onLoginSuccess }) {
  const [email, setEmail] = useState('giaophan@autodidact.edu');
  const [password, setPassword] = useState('123456');
  const [error, setError] = useState('');

  // Mốt gắn Google / Firebase / Supabase thì thay logic xác thực trong hàm này
  const authenticateLocal = async (inputEmail, inputPassword) => {
    const cleanEmail = String(inputEmail || '').trim();
    if (!cleanEmail) {
      throw new Error('Vui lòng nhập email hoặc tên đăng nhập.');
    }
    if (!String(inputPassword || '').trim()) {
      throw new Error('Vui lòng nhập mật khẩu.');
    }

    const displayName =
      cleanEmail.toLowerCase().startsWith('giaophan')
        ? 'Giao Phan'
        : cleanEmail.split('@')[0];

    return {
      name: displayName,
      email: cleanEmail,
      role: 'Instructor',
      loggedInAt: new Date().toISOString()
    };
  };

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      setError('');
      const sessionUser = await authenticateLocal(email, password);
      onLoginSuccess(sessionUser);
    } catch (err) {
      setError(err?.message || 'Đăng nhập thất bại.');
    }
  };

  return (
    <div className="min-h-screen w-screen bg-[#f8f9fa] text-[#1f2328] flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white border border-[#e5e7eb] rounded-sm p-6 space-y-5 shadow-xs">
        <div className="space-y-1.5 border-b border-[#f1f3f5] pb-4">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 bg-[#111827] text-white text-xs rounded-sm">
              Autodidact
            </span>
            <span className="text-xs text-[#6b7280]">Instructor Workspace</span>
          </div>
          <h1 className="text-lg text-[#111827] pt-1">Sign in to workspace</h1>
          <p className="text-xs text-[#6b7280]">
            Đăng nhập để quản lý lớp học, học sinh và nhật ký giảng dạy.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-[11px] text-[#374151] mb-1">
              Email / Username
            </label>
            <input
              type="text"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="giaophan@autodidact.edu"
              className="w-full px-3 py-2 text-xs border border-[#e5e7eb] rounded-sm bg-white focus:outline-none focus:border-[#111827]"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-[11px] text-[#374151] mb-1">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3 py-2 text-xs border border-[#e5e7eb] rounded-sm bg-white focus:outline-none focus:border-[#111827]"
            />
          </div>

          {error && <div className="text-xs text-[#991b1b]">{error}</div>}

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-1.5 px-3 py-2 text-xs bg-[#111827] text-white hover:bg-[#1f2937] rounded-sm cursor-pointer"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign in</span>
          </button>
        </form>

        <div className="pt-2 border-t border-[#f1f3f5] flex items-center justify-between text-[11px] text-[#6b7280]">
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            Local session (persists on F5)
          </span>
          <button
            type="button"
            onClick={() =>
              onLoginSuccess({
                name: 'Giao Phan',
                email: 'giaophan@autodidact.edu',
                role: 'Instructor',
                loggedInAt: new Date().toISOString()
              })
            }
            className="underline text-[#111827] cursor-pointer"
          >
            Quick sign in
          </button>
        </div>
      </div>
    </div>
  );
}