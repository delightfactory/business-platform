const paths = {
  home: 'M4 11.2 12 4.5l8 6.7M6 9.8V19a1 1 0 0 0 1 1h3.5v-5h3v5H17a1 1 0 0 0 1-1V9.8',
  people: 'M9 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.8 19.5c.5-3.3 2.9-5.2 6.2-5.2s5.7 1.9 6.2 5.2M16 4.9a3.3 3.3 0 0 1 0 6.2M17.8 14.7c1.9.7 3 2.3 3.4 4.8',
  clock: 'M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17ZM12 7.5V12l3 2',
  users: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM5 20c.6-3.7 3.3-5.7 7-5.7s6.4 2 7 5.7',
  building: 'M5 20V5.5a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1V20M14 10h4a1 1 0 0 1 1 1v9M3.5 20h17M8 8.5h3M8 12h3M8 15.5h3',
  palette: 'M12 20.5a8.5 8.5 0 1 1 8.5-8.5c0 2.3-1.7 3.2-3.4 3.2h-1.8c-1.7 0-2.4 1.7-1.4 3 .7 1 .1 2.3-1.9 2.3ZM7.8 12.3h.01M9.7 8.2h.01M14.3 8.2h.01',
  mail: 'M4.5 6h15a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1ZM4 7.5l8 5.8 8-5.8',
  plus: 'M12 5.5v13M5.5 12h13',
  gauge: 'M4.7 18a9 9 0 1 1 14.6 0M12 14.5l3.6-4.6M12 14.5h.01',
  modules: 'M4.5 4.5h6v6h-6zM13.5 4.5h6v6h-6zM4.5 13.5h6v6h-6zM16.5 13.5v6M13.5 16.5h6',
  shield: 'M12 3.5 19 6v5.5c0 4.3-2.8 7.5-7 9-4.2-1.5-7-4.7-7-9V6l7-2.5ZM9 11.8l2.2 2.2 4-4.3',
  pin: 'M12 21c4.3-4.3 6.5-7.7 6.5-10.5a6.5 6.5 0 1 0-13 0C5.5 13.3 7.7 16.7 12 21ZM12 13a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
  check: 'm5 12.5 4.5 4.5L19 7.5',
  menu: 'M4.5 7h15M4.5 12h15M4.5 17h15',
  close: 'm6.5 6.5 11 11M17.5 6.5l-11 11',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12 2.8v1.7M12 19.5v1.7M2.8 12h1.7M19.5 12h1.7M5.5 5.5l1.2 1.2M17.3 17.3l1.2 1.2M18.5 5.5l-1.2 1.2M6.7 17.3l-1.2 1.2',
  moon: 'M19.5 14.3A8 8 0 0 1 9.7 4.5a8 8 0 1 0 9.8 9.8Z',
  logout: 'M10 4.5H6a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h4M15 8l4 4-4 4M19 12H9.5',
  swap: 'M7 4.5 3.5 8 7 11.5M3.5 8h14M17 12.5l3.5 3.5-3.5 3.5M20.5 16h-14',
  forward: 'm14.5 6-6 6 6 6',
  enter: 'M14 4.5h4a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-4M9 8l-4 4 4 4M5 12h9.5',
} as const;

/** A soft second tone inside the outline. Only closed shapes that read at 20px have one. */
const tones: Partial<Record<keyof typeof paths, string>> = {
  home: 'M6 9.8 12 4.5l6 5.3V19a1 1 0 0 1-1 1h-3.5v-5h-3v5H7a1 1 0 0 1-1-1Z',
  people: 'M9 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.8 19.5c.5-3.3 2.9-5.2 6.2-5.2s5.7 1.9 6.2 5.2Z',
  clock: 'M12 3.5a8.5 8.5 0 0 1 7.4 12.7L12 12Z',
  users: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM5 20c.6-3.7 3.3-5.7 7-5.7s6.4 2 7 5.7Z',
  building: 'M5 20V5.5a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1V20Z',
  palette: 'M12 20.5a8.5 8.5 0 1 1 8.5-8.5c0 2.3-1.7 3.2-3.4 3.2h-1.8c-1.7 0-2.4 1.7-1.4 3 .7 1 .1 2.3-1.9 2.3Z',
  mail: 'M4 7.5l8 5.8 8-5.8V17a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1Z',
  gauge: 'M4.7 18a9 9 0 0 1 10.9-13.3L12 14.5Z',
  modules: 'M4.5 4.5h6v6h-6zM13.5 4.5h6v6h-6zM4.5 13.5h6v6h-6z',
  shield: 'M12 3.5 19 6v5.5c0 4.3-2.8 7.5-7 9Z',
  pin: 'M12 21c4.3-4.3 6.5-7.7 6.5-10.5a6.5 6.5 0 1 0-13 0C5.5 13.3 7.7 16.7 12 21Z',
};

export type IconName = keyof typeof paths;

/** Decorative by design: the adjacent text or aria-label always carries the meaning. */
export function Icon({ name }: { name: IconName }) {
  return <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    {tones[name] && <path className="icon-tone" d={tones[name]} />}<path d={paths[name]} />
  </svg>;
}
