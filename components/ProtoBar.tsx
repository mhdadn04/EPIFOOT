'use client';

import Link from 'next/link';
import { useApp } from '@/lib/context';
import { ROLES, type RoleKey } from '@/lib/data';

export function ProtoBar() {
  const { role, setRole } = useApp();
  return (
    <div id="proto-bar">
      <span className="cond">MAQUETTE</span>
      <label>
        Voir en tant que
        <select
          id="role-select"
          value={role}
          onChange={(e) => setRole(e.target.value as RoleKey)}
        >
          {(Object.keys(ROLES) as RoleKey[]).map((key) => (
            <option key={key} value={key}>
              {key === 'membre' ? 'Membre permanent'
                : key === 'president' ? 'Président (admin total)'
                : key === 'vp' ? 'Vice-président (admin total)'
                : key === 'tech' ? 'Chargé tech (admin temporaire)'
                : 'Chargé de communication'}
            </option>
          ))}
        </select>
      </label>
      <Link href="/">Vitrine</Link>
      <Link href="/login">Connexion</Link>
      <Link href="/app/dashboard">Espace club</Link>
      <Link href="/scan">Scan mobile</Link>
    </div>
  );
}
