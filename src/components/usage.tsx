import type { CSSProperties } from 'react';

type UsageInput = { used: unknown; mode: unknown; limit: unknown };
type Usage = { used: number; limit: number | null; unlimited: boolean; share: number; reached: boolean; over: boolean };

/** One reading of a limit, so a dial and a bar can never disagree about the same numbers. */
export function readUsage({ used, mode, limit }: UsageInput): Usage {
  const count = Math.max(0, Number(used ?? 0) || 0);
  const cap = mode === 'limited' && limit !== null && limit !== undefined && Number.isFinite(Number(limit)) ? Number(limit) : null;
  return {
    used: count,
    limit: cap,
    unlimited: mode === 'unlimited',
    share: cap === null ? 0 : cap <= 0 ? 100 : Math.min(100, (count / cap) * 100),
    reached: cap !== null && count >= cap,
    over: cap !== null && count > cap,
  };
}

export function remainingText(usage: Usage) {
  if (usage.unlimited) return 'بلا حد أقصى';
  if (usage.limit === null) return 'الحد غير متاح';
  if (usage.over) return 'أعلى من الحد';
  if (usage.reached) return 'اكتمل الحد';
  return `المتبقي ${usage.limit - usage.used}`;
}

const share = (value: number) => ({ '--share': value.toFixed(2) }) as CSSProperties;

/** The drawing is decorative; the numbers in the centre are real text. */
export function UsageDial(props: UsageInput) {
  const usage = readUsage(props);
  return <span className={`dial${usage.reached ? ' is-reached' : ''}`} style={share(usage.share)}>
    <svg className="dial-scale" viewBox="0 0 200 200" aria-hidden="true" focusable="false">
      <circle className="dial-channel" cx="100" cy="100" r="88" />
      <circle className="dial-ticks" cx="100" cy="100" r="74.5" pathLength="360" />
      {usage.share > 0 && <>
        <circle className="dial-halo" cx="100" cy="100" r="88" pathLength="100" />
        <circle className="dial-arc" cx="100" cy="100" r="88" pathLength="100" />
        <g className="dial-marker"><circle cx="188" cy="100" r="6.5" /></g>
      </>}
    </svg>
    <span className="dial-face">
      <strong>{usage.used}</strong>
      {usage.limit !== null && <small>من {usage.limit}</small>}
    </span>
  </span>;
}

/** Always rendered beside the same figures in text, so it adds nothing to the accessibility tree. */
export function UsageMeter({ size = 'regular', ...props }: UsageInput & { size?: 'regular' | 'slim' }) {
  const usage = readUsage(props);
  if (usage.limit === null) return null;
  const reached = usage.reached && size === 'regular';
  return <span className={`meter${size === 'slim' ? ' is-slim' : ''}${reached ? ' is-reached' : ''}`} style={share(usage.share)} aria-hidden="true">
    {usage.share > 0 && <span className="meter-fill" />}
  </span>;
}
