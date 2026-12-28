import { redirect } from 'next/navigation';
import { signedInHomePath } from '@/app/auth/home-path';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

/** The platform has no public page: the root address leads to work or to sign-in. */
export default async function Home() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect('/auth/login?state=setup');
  const { data: { user } } = await supabase.auth.getUser();
  redirect(user ? await signedInHomePath(supabase) : '/auth/login');
}
