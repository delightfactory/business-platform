import type { CSSProperties } from 'react';

type Props = { expectedStart: string; expectedEnd: string; firstIn: string; lastOut: string; timeZone: string };

const HOUR = 3_600_000;

/** Draws the recorded day over the scheduled one. Exact times stay in the facts beside it. */
export function DayTrack({ expectedStart, expectedEnd, firstIn, lastOut, timeZone }: Props) {
  const [planStart, planEnd, workStart, workEnd] = [expectedStart, expectedEnd, firstIn, lastOut].map((value) => new Date(value).getTime());
  if (![planStart, planEnd, workStart, workEnd].every(Number.isFinite) || planEnd <= planStart || workEnd <= workStart) return null;

  const from = Math.min(planStart, workStart) - HOUR / 2;
  const span = Math.max(planEnd, workEnd) + HOUR / 2 - from;
  const at = (time: number) => ((time - from) / span) * 100;
  const range = (start: number, end: number) => ({ insetInlineStart: `${at(start)}%`, width: `${at(end) - at(start)}%` }) as CSSProperties;
  const hours: number[] = [];
  for (let time = Math.ceil(from / HOUR) * HOUR; time < from + span; time += HOUR) hours.push(time);
  const labelEvery = Math.max(1, Math.ceil(hours.length / 6));
  const hourLabel = new Intl.DateTimeFormat('ar-EG', { hour: 'numeric', timeZone });

  return <figure className="day-track">
    <div className="day-track-lane" aria-hidden="true">
      <span className="day-track-plan" style={range(planStart, planEnd)} />
      <span className="day-track-work" style={range(workStart, workEnd)} />
    </div>
    <div className="day-track-hours" aria-hidden="true">
      {hours.map((time, index) => <span key={time} style={{ insetInlineStart: `${at(time)}%` }}>
        {index % labelEvery === 0 && <small>{hourLabel.format(time)}</small>}
      </span>)}
    </div>
    <figcaption><span className="is-plan">الدوام المقرر</span><span className="is-work">من الدخول إلى الخروج</span></figcaption>
  </figure>;
}
