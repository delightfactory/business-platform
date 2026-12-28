'use client';

import { useEffect, useRef, useState } from 'react';

export type SectionLink = { id: string; label: string };

/** In-page index for long records. Without JavaScript the links still work as plain anchors. */
export function SectionNav({ label, sections }: { label: string; sections: SectionLink[] }) {
  const [active, setActive] = useState(sections[0]?.id);
  const track = useRef<HTMLDivElement>(null);
  const ids = sections.map((section) => section.id).join(' ');

  useEffect(() => {
    const headings = new Map<Element, string>();
    for (const id of ids.split(' ')) {
      const section = document.getElementById(id)?.closest('section');
      if (section) headings.set(section, id);
    }
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.find((entry) => entry.isIntersecting);
      if (visible) setActive(headings.get(visible.target) ?? '');
    }, { rootMargin: '-25% 0px -65% 0px' });
    headings.forEach((_, section) => observer.observe(section));
    return () => observer.disconnect();
  }, [ids]);

  useEffect(() => {
    const container = track.current;
    const link = container?.querySelector<HTMLElement>('[aria-current]');
    if (!container || !link || container.scrollWidth <= container.clientWidth) return;
    const offset = link.getBoundingClientRect().left - container.getBoundingClientRect().left;
    container.scrollBy({ left: offset - (container.clientWidth - link.offsetWidth) / 2 });
  }, [active]);

  return <nav className="section-nav" aria-label={label}>
    <div className="section-nav-track" ref={track}>
      {sections.map((section) => <a key={section.id} href={`#${section.id}`}
        aria-current={active === section.id ? 'location' : undefined}>{section.label}</a>)}
    </div>
  </nav>;
}
