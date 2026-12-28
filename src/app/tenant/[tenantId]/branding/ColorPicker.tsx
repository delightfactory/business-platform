'use client';

import { useId, useState, type CSSProperties } from 'react';
import { Icon } from '@/components/icon';
import { findInPalette, inkOn, nearestFamily, palette, shadeNames } from '@/lib/brand-color';

const swatch = (hex: string) => ({ '--swatch': hex, '--swatch-ink': inkOn(hex) }) as CSSProperties;

/** Hue first, shade second, and an exact code for companies that already have one. */
export function ColorPicker({ value, saved, onChange }: { value: string; saved: string; onChange: (hex: string) => void }) {
  const id = useId();
  const match = findInPalette(value);
  const [draft, setDraft] = useState(value);
  const family = match?.family ?? nearestFamily(value);

  function choose(hex: string) {
    setDraft(hex);
    onChange(hex);
  }

  function type(text: string) {
    setDraft(text);
    const hex = `#${text.trim().replace(/^#/, '').toLowerCase()}`;
    if (/^#[0-9a-f]{6}$/.test(hex)) onChange(hex);
  }

  return <div className="color-picker" role="group" aria-labelledby={`${id}-title`} aria-describedby={`${id}-hint`}>
    <p className="field-hint" id={`${id}-hint`}><strong id={`${id}-title`}>اللون الرئيسي</strong> · تتلوّن المساحة كلها للمعاينة، ولا يُحفظ شيء قبل «حفظ الهوية».</p>

    <fieldset>
      <legend>اللون <span>{match ? family.name : 'مخصص'}</span></legend>
      <div className="swatch-grid">
        {palette.map((entry) => <label key={entry.id} className="swatch" style={swatch(entry.shades[entry.lead])} title={entry.name}>
          <input type="radio" name="colorFamily" value={entry.id} aria-label={entry.name} checked={match?.family.id === entry.id}
            onChange={() => choose(entry.shades[entry.lead])} />
          <span aria-hidden="true">{match?.family.id === entry.id && <Icon name="check" />}</span>
        </label>)}
      </div>
    </fieldset>

    <fieldset>
      <legend>الدرجة <span>{match ? shadeNames[match.shade] : `درجات ${family.name}`}</span></legend>
      <div className="shade-strip">
        {family.shades.map((hex, index) => <label key={hex} className="swatch" style={swatch(hex)} title={shadeNames[index]}>
          <input type="radio" name="colorShade" value={hex} aria-label={`${family.name} ${shadeNames[index]}`} checked={value === hex}
            onChange={() => choose(hex)} />
          <span aria-hidden="true">{value === hex && <Icon name="check" />}</span>
        </label>)}
      </div>
    </fieldset>

    <div className="custom-color">
      <input type="color" aria-label="اختيار لون مخصص" value={value} onChange={(event) => choose(event.currentTarget.value)} />
      <div className="form-field">
        <label htmlFor={`${id}-hex`}>كود اللون</label>
        <input id={`${id}-hex`} name="customHex" value={draft} required maxLength={7} pattern="#?[0-9a-fA-F]{6}" autoComplete="off" spellCheck={false}
          title="اكتب 6 خانات من 0 إلى 9 أو من A إلى F، مثل ‎#126b68" onChange={(event) => type(event.currentTarget.value)} />
      </div>
      {(value !== saved || draft !== value) && <button className="secondary-button" type="button"
        onClick={() => choose(saved)}>العودة للون المحفوظ</button>}
    </div>
    <p className="field-hint">تُضبط درجات النصوص والأزرار تلقائيًا لتظل مقروءة في الوضعين الفاتح والداكن.</p>
  </div>;
}
