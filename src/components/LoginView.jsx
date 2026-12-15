import React, { useState } from 'react';
import { LogIn } from 'lucide-react';

export function LoginView({ onLoginSuccess }) {
  const [username, setUsername] = useState('giaophan');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = e => {
    e.preventDefault();
    const cleanUser = username.trim();
    if (!cleanUser || !password) {
      setError('Vui lòng nhập đầy đủ tài khoản và mật khẩu.');
      return;
    }
    if (cleanUser !== 'giaophan' || password !== 'Bangyoo7916@') {
      setError('Tên đăng nhập hoặc mật khẩu không đúng.');
      return;
    }
    setError('');
    onLoginSuccess({
      username: cleanUser,
      displayName: 'Giao Phan',
      role: 'Personal Instructor',
      loggedInAt: new Date().toISOString()
    });
  };

  return (
    <div className="min-h-screen w-screen bg-[#f8f9fa] flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm bg-white border border-[#e5e7eb] rounded-sm p-6 space-y-4 shadow-xs"
      >
        <div className="space-y-1">
          <span className="px-2 py-0.5 bg-[#111827] text-white text-[11px] rounded-sm">
            Autodidact
          </span>
          <h1 className="text-lg font-medium text-[#111827] pt-2">
            Đăng nhập giáo viên
          </h1>
          <p className="text-xs text-[#6b7280]">
            Quản lý lớp học, học viên cá nhân và đồng bộ dữ liệu JSON.
          </p>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <label className="block text-[11px] text-[#374151] mb-1">Tài khoản</label>
            <input
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              className="w-full px-3 py-2 border border-[#e5e7eb] rounded-sm focus:outline-none focus:border-[#111827]"
            />
          </div>

          <div>
            <label className="block text-[11px] text-[#374151] mb-1">Mật khẩu</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu"
              className="w-full px-3 py-2 border border-[#e5e7eb] rounded-sm focus:outline-none focus:border-[#111827]"
            />
          </div>

          {error && <div className="text-xs text-[#991b1b]">{error}</div>}
        </div>

        <button
          type="submit"
          className="w-full inline-flex items-center justify-center gap-1.5 py-2 text-xs bg-[#111827] text-white rounded-sm hover:bg-[#1f2937] cursor-pointer"
        >
          <LogIn className="w-3.5 h-3.5" />
          <span>Đăng nhập</span>
        </button>
      </form>
    </div>
  );
}