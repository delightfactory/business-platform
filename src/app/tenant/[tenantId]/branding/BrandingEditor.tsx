'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, useTransition, type FormEvent } from 'react';
import { brandHex, brandStyle, storedBrandColor } from '@/lib/brand-color';
import { saveTenantBrandingFormAction } from './actions';
import { ColorPicker } from './ColorPicker';

export function BrandingEditor({
  tenantId,
  initialName,
  baseName,
  savedColor,
  logoUrl,
  hasStoredLogo,
  canManage,
}: {
  tenantId: string;
  initialName: string;
  baseName: string;
  savedColor: string;
  logoUrl: string | null;
  hasStoredLogo: boolean;
  canManage: boolean;
}) {
  const [name, setName] = useState(initialName);
  const [color, setColor] = useState(brandHex(savedColor));
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [removeLogo, setRemoveLogo] = useState(false);
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [pending, startTransition] = useTransition();
  const fileInput = useRef<HTMLInputElement>(null);
  const root = useRef<HTMLDivElement>(null);

  // The whole workspace tries the colour on. Leaving without saving puts the saved one back.
  useEffect(() => {
    const frame = root.current?.closest<HTMLElement>('.workspace-frame');
    if (!frame) return;
    const paint = (value: string) => Object.entries(brandStyle(value)).forEach(([name, tone]) => frame.style.setProperty(name, String(tone)));
    paint(color);
    return () => paint(savedColor);
  }, [color, savedColor]);

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  function clearSelectedFile() {
    if (fileInput.current) fileInput.current.value = '';
    setFile(null);
    setPreviewUrl(null);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setError('');
    startTransition(async () => {
      const result = await saveTenantBrandingFormAction({ error: '' }, formData);
      setError(result.error);
    });
  }

  return (
    <div className="branding-editor-layout" ref={root} style={brandStyle(color)}>
      <section className="branding-preview" aria-labelledby="branding-preview-title">
        <p className="eyebrow" id="branding-preview-title">معاينة الهوية</p>
        {(['light', 'dark'] as const).map((mode) => <div key={mode} className="branding-preview-card theme-sample" data-theme={mode}>
          {file && previewUrl ? <Image src={previewUrl} alt={`معاينة شعار ${name || baseName}`} width={80} height={80} unoptimized />
            : !removeLogo && logoUrl ? <Image src={logoUrl} alt={`شعار ${name || baseName}`} width={80} height={80} unoptimized />
              : <span className="branding-preview-mark" aria-hidden="true">م</span>}
          <strong><bdi>{name || baseName}</bdi></strong>
          <small>{mode === 'light' ? 'الوضع الفاتح' : 'الوضع الداكن'}</small>
          <div className="branding-preview-parts" aria-hidden="true">
            <span className="branding-preview-track"><span>مختار</span><span>آخر</span></span>
            <span className="primary-button">زر رئيسي</span>
          </div>
        </div>)}
        <p className="field-hint">سيظهر الاسم واللون في مساحة الشركة. يظل الاسم القانوني للكيان منفصلًا.</p>
      </section>

      {!canManage ? <p className="form-message" role="status">تغيير الهوية متاح لمسؤول الشركة فقط.</p> : (
        <form onSubmit={submit} className="auth-form" aria-busy={pending}>
          <input type="hidden" name="tenantId" value={tenantId} />
          <div className="form-field">
            <label htmlFor="tenant-brand-name">اسم العرض</label>
            <input id="tenant-brand-name" name="displayName" value={name} maxLength={160}
              onChange={(event) => setName(event.currentTarget.value)} />
          </div>
          <p className="field-hint">اتركه فارغًا لاستخدام اسم الشركة الحالي. لا يغيّر الاسم القانوني للكيان.</p>

          <input type="hidden" name="color" value={storedBrandColor(color)} />
          <ColorPicker value={color} saved={brandHex(savedColor)} onChange={setColor} />

          <label htmlFor="tenant-brand-logo">الشعار</label>
          <p className="field-hint" id="tenant-brand-logo-help">اختر صورة PNG أو JPG أو WebP بحجم لا يتجاوز 2 ميجابايت.</p>
          <div className="branding-file-picker">
            <input ref={fileInput} className="branding-file-input" id="tenant-brand-logo" name="logo" type="file"
              accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
              aria-describedby="tenant-brand-logo-help tenant-brand-logo-selection"
            onChange={(event) => {
              const nextFile = event.currentTarget.files?.[0] ?? null;
              setFile(nextFile);
              setRemoveLogo(false);
              setPreviewUrl(nextFile ? URL.createObjectURL(nextFile) : null);
            }} />
            <label className="secondary-button branding-file-trigger" htmlFor="tenant-brand-logo">اختيار ملف الشعار</label>
            {file && <button className="secondary-button branding-file-clear" type="button" onClick={clearSelectedFile}
              aria-label={`إلغاء اختيار ملف ${file.name}`}>إلغاء الاختيار</button>}
            <span className="branding-file-name" id="tenant-brand-logo-selection" role="status" aria-live="polite" aria-atomic="true">
              {file?.name ?? (hasStoredLogo ? 'سيبقى الشعار الحالي كما هو.' : 'لم يتم اختيار ملف.')}
            </span>
          </div>
          {hasStoredLogo && <label className="check-option"><input name="removeLogo" type="checkbox" checked={removeLogo}
            disabled={Boolean(file)} onChange={(event) => setRemoveLogo(event.currentTarget.checked)} />إزالة الشعار من العرض</label>}
          {hasStoredLogo && !logoUrl && <p className="form-message" role="status">تعذرت معاينة الشعار الحالي؛ يمكنك استبداله أو إزالة عرضه.</p>}
          {hasStoredLogo && <p className="field-hint">سيبقى الشعار السابق محفوظًا عند تغييره أو إزالته من العرض.</p>}

          <div className="form-field">
            <label htmlFor="tenant-brand-reason">سبب التغيير</label>
            <textarea id="tenant-brand-reason" name="reason" required minLength={3} maxLength={500} rows={3}
              value={reason} onChange={(event) => setReason(event.currentTarget.value)} />
          </div>
          {error && <p className="form-message form-error" role="alert">{error}</p>}
          <button className="primary-button" type="submit" disabled={pending} aria-busy={pending}>
            {pending && <span className="button-spinner" aria-hidden="true" />}
            {pending ? 'جارٍ الحفظ…' : 'حفظ الهوية'}
          </button>
        </form>
      )}
    </div>
  );
}
