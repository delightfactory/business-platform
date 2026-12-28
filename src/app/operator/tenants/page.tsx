import Link from 'next/link';
import { redirect } from 'next/navigation';
import { signOutAction } from '@/app/auth/actions';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { OperatorListControls, operatorListQuery } from '@/app/operator/operator-list-controls';

export const dynamic = 'force-dynamic';

type Tenant = { tenant_id: string; display_name: string; lifecycle_state: 'active' | 'suspended' | 'archived' };

export default async function OperatorTenantsPage({ searchParams }: { searchParams: Promise<{ page?: string; q?: string }> }) {
  const { page, search } = operatorListQuery(await searchParams);
  const supabase = await createSupabaseServerClient();
  if (!supabase) return <Status title="إعداد الاتصال غير مكتمل" detail="أضف إعدادات Supabase العامة ثم أعد تشغيل التطبيق." />;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/auth/login?state=no-session');
  const [{ data: operatorStatus }, { data: canManageLifecycle }] = await Promise.all([
    supabase.rpc('current_platform_operator_status'),
    supabase.rpc('current_operator_can_manage_tenant_lifecycle'),
  ]);
  if (operatorStatus !== 'active' || !canManageLifecycle) {
    return <Status title="إدارة حالة الشركات غير متاحة" detail="تحتاج هذه الصفحة إلى صلاحية إدارة حالة الشركات الحالية." />;
  }
  const { data, error } = await supabase.rpc('platform_tenant_list_page', { p_scope: 'lifecycle', p_page: page, p_query: search });
  if (error || !data || typeof data !== 'object' || Array.isArray(data)) return <Status title="تعذر تحميل الشركات" detail="أعد المحاولة لاحقًا." />;
  const result = data as Record<string, unknown>;
  const tenants = Array.isArray(result.rows) ? result.rows as Tenant[] : [];
  const matchingCount = Number(result.matching_count ?? 0);

  return (
    <main className="app-shell">
      <header className="topbar">
        <Link className="brand" href="/operator">مهام تشغيل المنصة</Link>
        <nav className="topbar-actions" aria-label="إجراءات الحساب">
          <Link className="secondary-button" href="/operator">العودة للمهام</Link>
          <form action={signOutAction}><button className="secondary-button" type="submit">تسجيل الخروج</button></form>
        </nav>
      </header>
      <header className="workspace-page-heading"><div><p className="eyebrow">إدارة حالة الشركات</p>
        <h1 id="tenants-title">الشركات</h1>
        <p>تُسجل كل عملية تعليق أو استعادة أو أرشفة مع سببها.</p></div></header>
      <section className="work-card operator-collection" aria-labelledby="tenants-title">
        <OperatorListControls basePath="/operator/tenants" search={search} page={page} matchingCount={matchingCount} searchLabel="البحث باسم الشركة" inputId="tenant-search" />
        {tenants.length === 0 ? <p className="intro">{matchingCount ? 'لا توجد نتائج في هذه الصفحة.' : 'لا توجد شركات مطابقة.'}</p> : (
          <ul className="member-list">
            {tenants.map((tenant) => (
              <li className="member-card" key={tenant.tenant_id}>
                <div>
                  <div className="record-title-row"><h2>{tenant.display_name}</h2><p className={`entity-status ${tenant.lifecycle_state === 'active' ? 'is-active' : 'is-inactive'}`}>{stateLabel(tenant.lifecycle_state)}</p></div>
                </div>
                <Link className="secondary-button" href={`/operator/tenants/${tenant.tenant_id}`}>عرض الحالة والإجراءات</Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      <footer className="footer">منصة الأعمال · إدارة حالة الشركات</footer>
    </main>
  );
}

function stateLabel(state: string) {
  if (state === 'active') return 'نشطة';
  if (state === 'suspended') return 'معلّقة';
  if (state === 'archived') return 'مؤرشفة';
  return 'غير متاحة';
}

function Status({ title, detail }: { title: string; detail: string }) {
  return <main className="app-shell"><header className="topbar"><Link className="brand" href="/operator">مهام تشغيل المنصة</Link></header>
    <section className="auth-card" aria-labelledby="status-title"><p className="eyebrow">إدارة حالة الشركات</p>
      <h1 id="status-title">{title}</h1><p className="intro">{detail}</p></section></main>;
}
