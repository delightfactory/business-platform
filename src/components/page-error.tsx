'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useLayoutEffect, useTransition } from 'react';
import { restoreTheme } from '@/lib/theme';

export type PageErrorProps = { error: Error & { digest?: string }; reset: () => void };

/** Shown when a page fails to load. The digest lets support match the server log without exposing details. */
export function PageError({ error, reset }: PageErrorProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  // A server failure makes React rebuild <html>, which drops the theme set before first paint.
  useLayoutEffect(restoreTheme, []);
  useEffect(() => { console.error(error); }, [error]);

  return <main className="app-shell">
    <section className="auth-card" aria-labelledby="page-error-title">
      <p className="eyebrow">خطأ غير متوقع</p>
      <h1 id="page-error-title">تعذر فتح هذه الصفحة</h1>
      <p className="intro" role="alert">حدث خطأ أثناء التحميل. أعد المحاولة، وإذا كنت تحفظ بيانات فتحقق من حفظها قبل إدخالها مرة أخرى.</p>
      {error.digest && <p className="field-hint">رقم الخطأ للدعم: <bdi>{error.digest}</bdi></p>}
      <button className="primary-button" type="button" disabled={pending} aria-busy={pending}
        onClick={() => startTransition(() => { router.refresh(); reset(); })}>
        {pending && <span className="button-spinner" aria-hidden="true" />}{pending ? 'جارٍ إعادة المحاولة…' : 'إعادة المحاولة'}
      </button>
    </section>
  </main>;
}
