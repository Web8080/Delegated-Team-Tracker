// Author: Victor Ibhafidon
// Date: 26 Dec 2026
// Purpose: Shared UI primitives: icons, avatar, badges, logo.
// Connections: src/App.tsx, src/views/, src/styles.css.
import type { Member, Rag, KrStatus } from '../types';

export function Logo({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 96 96" role="img" aria-label="Delegated logo">
      <rect width="96" height="96" rx="22" fill="#1e3d33" />
      <circle cx="48" cy="14" r="5" fill="#f2b544" />
      <path d="M48 22 v6" stroke="#f2b544" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 6" />
      <path d="M70 34 A26 26 0 1 0 74 52" fill="none" stroke="#2fbf9b" strokeWidth="7" strokeLinecap="round" />
      <path d="M76 30 l-2 14 -13 -6 z" fill="#2fbf9b" />
      <path d="M36 56 l9 9 17 -19" fill="none" stroke="#f7f3ea" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const paths: Record<string, string> = {
  overview: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  scorecard: 'M4 20V10M10 20V4M16 20v-8M22 20H2',
  okr: 'M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18zM12 17a5 5 0 1 1 0-10 5 5 0 0 1 0 10zM12 13a1 1 0 1 1 0-2 1 1 0 0 1 0 2z',
  meeting: 'M8 2v4M16 2v4M3 9h18M5 4h14a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
  team: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',
  alert: 'M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
  check: 'M20 6 9 17l-5-5',
  clock: 'M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18zM12 7v5l3 2',
  plus: 'M12 5v14M5 12h14',
  download: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3',
  upload: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12',
  reset: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5',
  play: 'M6 4l14 8-14 8z',
  search: 'M11 19a8 8 0 1 1 0-16 8 8 0 0 1 0 16zM21 21l-4.3-4.3',
  flag: 'M4 22V4c4-2 8 2 12 0v10c-4 2-8-2-12 0',
};

export function Icon({ name, size = 18 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

export function Avatar({ member, size = 30 }: { member?: Member; size?: number }) {
  const initials = member
    ? member.name.split(' ').map((p) => p[0]).slice(0, 2).join('')
    : '?';
  return (
    <span className="avatar" style={{ width: size, height: size, background: member?.colour ?? '#666' }}
      title={member ? `${member.name}, ${member.role}` : 'Unassigned'}>
      {initials}
    </span>
  );
}

export function RagBadge({ rag }: { rag: Rag }) {
  const label = rag === 'green' ? 'On target' : rag === 'amber' ? 'Within 10%' : 'Off target';
  return <span className={`badge rag-${rag}`}>{label}</span>;
}

export function KrBadge({ status }: { status: KrStatus }) {
  const label = status === 'on-track' ? 'On track' : status === 'at-risk' ? 'At risk' : 'Off track';
  return <span className={`badge kr-${status}`}>{label}</span>;
}
