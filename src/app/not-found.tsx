import type { Metadata } from 'next';
import Link from 'next/link';
import { ThemeToggle } from '@/components/theme-toggle';

export const metadata: Metadata = { title: 'الصفحة غير موجودة | منصة الأعمال' };

export default function NotFound() {
  return <main className="app-shell">
    <header className="topbar"><Link className="brand" href="/">منصة الأعمال</Link></header>
    <section className="auth-card" aria-labelledby="not-found-title">
      <p className="eyebrow">404</p>
      <h1 id="not-found-title">الصفحة غير موجودة</h1>
      <p className="intro">ربما تغيّر الرابط أو كُتب بشكل غير صحيح. يمكنك العودة إلى شركاتك والمتابعة من هناك.</p>
      <Link className="primary-button" href="/tenant/select">الانتقال إلى شركاتك</Link>
    </section>
    <ThemeToggle variant="floating" />
  </main>;
}
