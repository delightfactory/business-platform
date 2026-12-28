import type { createSupabaseServerClient } from '@/lib/supabase/server';

type Client = NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>;

/** Where a signed-in person starts: their only company, a choice of companies, or the Operator workspace. */
export async function signedInHomePath(supabase: Client): Promise<string> {
  const { data: memberships } = await supabase.rpc('current_tenant_spaces');
  if (Array.isArray(memberships) && memberships.length === 1) {
    const tenantId = (memberships[0] as Record<string, unknown>).tenant_id;
    if (typeof tenantId === 'string' && /^[0-9a-f-]{36}$/i.test(tenantId)) return `/tenant/${tenantId}`;
  }
  return Array.isArray(memberships) && memberships.length > 1 ? '/tenant/select' : '/operator';
}
