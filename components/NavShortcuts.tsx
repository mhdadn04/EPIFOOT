'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

const LINKS: [string, string][] = [
  ['club', 'Le club'],
  ['seances', 'Séances'],
  ['bureau', 'Le staff'],
  ['actus', 'Actus'],
  ['reglement', 'Tenue'],
];

export function NavShortcuts() {
  const navRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState('club');
  const [bar, setBar] = useState({ x: 0, w: 0 });

  const moveBar = useCallback((id: string) => {
    const nav = navRef.current;
    const el = nav?.querySelector<HTMLAnchorElement>(`a[href="#${id}"]`);
    if (!nav || !el) return;
    const n = nav.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    setBar({ x: r.left - n.left, w: r.width });
  }, []);

  useEffect(() => {
    const onScroll = () => {
      let current = LINKS[0][0];
      for (const [id] of LINKS) {
        const section = document.getElementById(id);
        if (section && section.getBoundingClientRect().top <= 140) current = id;
      }
      setActive(current);
      moveBar(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [moveBar]);

  const goTo = (id: string) => {
    const section = document.getElementById(id);
    if (!section) return;
    setActive(id);
    moveBar(id);
    history.replaceState(null, '', `#${id}`);
    section.classList.remove('section-enter');
    void section.offsetWidth;
    section.classList.add('section-enter');
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <nav ref={navRef} className="nav-shortcuts">
      <span className="nav-indicator" style={{ transform: `translateX(${bar.x}px)`, width: bar.w }} />
      {LINKS.map(([id, label]) => (
        <a
          key={id}
          href={`#${id}`}
          className={active === id ? 'on' : ''}
          onMouseEnter={() => moveBar(id)}
          onMouseLeave={() => moveBar(active)}
          onClick={(e) => {
            e.preventDefault();
            goTo(id);
          }}
        >{label}</a>
      ))}
    </nav>
  );
}
