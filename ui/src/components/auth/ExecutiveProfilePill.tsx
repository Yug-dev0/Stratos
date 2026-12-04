import React, { useState, useRef, useEffect } from 'react';
import { UserProfile } from '../../api';

interface ExecutiveProfilePillProps {
  user: UserProfile;
  onLogout: () => void;
}

export const ExecutiveProfilePill: React.FC<ExecutiveProfilePillProps> = ({ user, onLogout }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const initials = user.full_name
    ? user.full_name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((n) => n[0].toUpperCase())
        .join('')
    : user.email.slice(0, 2).toUpperCase();

  return (
    <div className="relative" ref={containerRef}>
      <button
        onClick={() => setDropdownOpen(!dropdownOpen)}
        className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#FFF8F7] hover:bg-[#FFF0F0] border border-[#E3BDBF] text-[#1E1415] transition-all text-xs focus:outline-none shadow-sm cursor-pointer"
        title="Executive Account Settings"
      >
        <div className="w-6 h-6 rounded-full bg-[#95002A] flex items-center justify-center text-white font-bold text-[10px] font-label">
          {initials}
        </div>
        <div className="text-left hidden xl:block">
          <p className="font-semibold text-[#1E1415] leading-tight truncate max-w-[130px] text-xs font-label">
            {user.full_name || user.email}
          </p>
        </div>
        <svg
          className={`w-3 h-3 text-[#5B4041] transition-transform ${dropdownOpen ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {dropdownOpen && (
        <div className="absolute right-0 mt-2 w-64 rounded-xl bg-white border border-[#E3BDBF] shadow-xl py-2 z-50">
          <div className="px-3.5 py-2.5 border-b border-[#E3BDBF]">
            <p className="text-xs font-semibold text-[#1E1415] font-title">{user.full_name}</p>
            <p className="text-[11px] text-[#5B4041] truncate">{user.email}</p>
            <div className="mt-2 flex items-center gap-1.5">
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#FFF0F0] text-[#95002A] border border-[#E3BDBF] font-mono">
                {user.role}
              </span>
              <span className="text-[10px] text-[#8F6F70] font-mono">
                ID: {user.id.slice(0, 10)}
              </span>
            </div>
          </div>

          <div className="py-1">
            <div className="px-3.5 py-1.5 text-[11px] text-[#5B4041] flex items-center justify-between">
              <span>Security</span>
              <span className="text-[#006A63] font-semibold">Session Active</span>
            </div>
            <div className="px-3.5 py-1.5 text-[11px] text-[#5B4041] flex items-center justify-between">
              <span>Governance</span>
              <span className="text-[#1E1415] font-medium">Human Sign-off</span>
            </div>
          </div>

          <div className="border-t border-[#E3BDBF] pt-1 mt-1">
            <button
              onClick={() => {
                setDropdownOpen(false);
                onLogout();
              }}
              className="w-full text-left px-3.5 py-2 text-xs text-[#BA1A1A] hover:bg-[#FFDAD6]/40 flex items-center gap-2 transition cursor-pointer font-label"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                />
              </svg>
              <span>Sign Out of Console</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
