'use client';

import Image from 'next/image';
import Link, { useLinkStatus } from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { signOutAction } from '@/app/auth/actions';
import { Icon, type IconName } from './icon';
import { ThemeToggle } from './theme-toggle';

export type ContextLink = { href: string; label: string; icon: IconName };

type Props = {
  homeHref: string;
  homeLabel: string;
  contextLabel: string;
  links: ContextLink[];
  businessLinks: ContextLink[];
  mode: 'operator' | 'tenant';
  logoUrl?: string | null;
  switchHref?: string;
  switchLabel?: string;
};

function LinkProgress() {
  const { pending } = useLinkStatus();
  return <>
    <span className={`workspace-link-progress${pending ? ' is-pending' : ''}`} aria-hidden="true" />
    {pending && <span className="workspace-link-loading" role="status" aria-label="جارٍ فتح الصفحة" />}
  </>;
}

function WorkspaceLink({ item, pathname, onClick, exact = false }: {
  item: ContextLink;
  pathname: string;
  onClick?: () => void;
  exact?: boolean;
}) {
  const current = pathname === item.href || (!exact && pathname.startsWith(`${item.href}/`));
  return <Link className="nav-item" href={item.href} aria-current={current ? 'page' : undefined} onClick={onClick}>
    <Icon name={item.icon} /><span className="nav-label">{item.label}</span><LinkProgress />
  </Link>;
}

export function ContextNavigationClient({
  homeHref, homeLabel, contextLabel, links, businessLinks, mode, logoUrl, switchHref, switchLabel,
}: Props) {
  const pathname = usePathname();
  const mobileDialog = useRef<HTMLDialogElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const previousOverflow = useRef('');
  const menuOwnsScrollLock = useRef(false);
  const homeLink: ContextLink = { href: homeHref, label: 'الرئيسية', icon: 'home' };
  const switchLink: ContextLink | null = switchHref && switchLabel ? { href: switchHref, label: switchLabel, icon: 'swap' } : null;
  const allLinks = [...businessLinks, ...links];
  const activeLink = allLinks.find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`));
  const pageTitle = pathname === homeHref ? 'الرئيسية' : activeLink?.label ?? contextLabel;
  const primaryLinks = (mode === 'tenant' && businessLinks.length > 0 ? businessLinks : links).slice(0, 2);

  useEffect(() => {
    if (mobileDialog.current?.open) mobileDialog.current.close();
  }, [pathname]);
  useEffect(() => () => {
    if (menuOwnsScrollLock.current) document.body.style.overflow = previousOverflow.current;
  }, []);

  function openMobileMenu() {
    const dialog = mobileDialog.current;
    if (!dialog || dialog.open) return;
    previousOverflow.current = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    menuOwnsScrollLock.current = true;
    setMenuOpen(true);
  }

  function closeMobileMenu() {
    mobileDialog.current?.close();
  }

  function handleMobileMenuClose() {
    if (menuOwnsScrollLock.current) document.body.style.overflow = previousOverflow.current;
    menuOwnsScrollLock.current = false;
    setMenuOpen(false);
  }

  const mark = logoUrl ? <Image src={logoUrl} alt="" width={44} height={44} unoptimized className="workspace-logo" />
      : <span className="workspace-logo workspace-monogram" aria-hidden="true">م</span>;
  const signOut = <form action={signOutAction}><button type="submit" className="nav-item"><Icon name="logout" /><span className="nav-label">تسجيل الخروج</span></button></form>;

  return <div className="workspace-navigation">
    <aside className="workspace-sidebar" aria-label="التنقل الرئيسي">
      <Link className="workspace-identity" href={homeHref} aria-label={`${homeLabel}، الرئيسية`}>{mark}
        <span className="workspace-identity-text"><small>{mode === 'operator' ? 'وضع المشغّل' : homeLabel}</small><bdi>{mode === 'operator' ? homeLabel : contextLabel}</bdi></span>
      </Link>
      <nav className="workspace-sidebar-links" aria-label="أقسام مساحة العمل">
        <WorkspaceLink item={homeLink} pathname={pathname} exact />
        {businessLinks.length > 0 && <div className="workspace-nav-group">
          <p>مجالات العمل</p>
          {businessLinks.map((item) => <WorkspaceLink key={item.href} item={item} pathname={pathname} />)}
        </div>}
        {links.length > 0 && <div className="workspace-nav-group">
          <p>{mode === 'operator' ? 'تشغيل المنصة' : 'إدارة الشركة'}</p>
          {links.map((item) => <WorkspaceLink key={item.href} item={item} pathname={pathname} />)}
        </div>}
      </nav>
      <div className="workspace-sidebar-footer">
        <ThemeToggle />
        {switchLink && <WorkspaceLink item={switchLink} pathname={pathname} />}
        {signOut}
      </div>
    </aside>

    <header className="workspace-mobile-header">
      <Link className="workspace-mobile-identity" href={homeHref} aria-label={`${homeLabel}، الرئيسية`}>{mark}
        <span className="workspace-identity-text"><small>{mode === 'operator' ? homeLabel : contextLabel}</small><bdi>{pageTitle}</bdi></span>
      </Link>
      <button type="button" className="icon-button" onClick={openMobileMenu}
        aria-label="فتح قائمة التنقل" aria-haspopup="dialog" aria-expanded={menuOpen}>
        <Icon name="menu" />
      </button>
    </header>

    <nav className="workspace-mobile-tabs" aria-label="التنقل السريع">
      <WorkspaceLink item={homeLink} pathname={pathname} exact />
      {primaryLinks.map((item) => <WorkspaceLink key={item.href} item={item} pathname={pathname} />)}
      <button type="button" className="nav-item" onClick={openMobileMenu} aria-label="عرض كل الأقسام" aria-haspopup="dialog" aria-expanded={menuOpen}>
        <Icon name="menu" /><span className="nav-label">المزيد</span>
      </button>
    </nav>

    <dialog className="workspace-mobile-dialog" ref={mobileDialog} aria-label="قائمة أقسام المنصة"
      onClose={handleMobileMenuClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) closeMobileMenu();
      }}>
      <div className="workspace-dialog-heading">
        <span>{mode === 'operator' ? 'تشغيل المنصة' : contextLabel}</span>
        <button type="button" className="icon-button" onClick={closeMobileMenu} aria-label="إغلاق القائمة"><Icon name="close" /></button>
      </div>
      <nav aria-label="كل الأقسام">
        <WorkspaceLink item={homeLink} pathname={pathname} onClick={closeMobileMenu} exact />
        {businessLinks.length > 0 && <div className="workspace-dialog-group"><p>مجالات العمل</p>
          {businessLinks.map((item) => <WorkspaceLink key={item.href} item={item} pathname={pathname} onClick={closeMobileMenu} />)}
        </div>}
        {links.length > 0 && <div className="workspace-dialog-group"><p>{mode === 'operator' ? 'تشغيل المنصة' : 'إدارة الشركة'}</p>
          {links.map((item) => <WorkspaceLink key={item.href} item={item} pathname={pathname} onClick={closeMobileMenu} />)}
        </div>}
      </nav>
      <div className="workspace-dialog-footer">
        <ThemeToggle />
        {switchLink && <WorkspaceLink item={switchLink} pathname={pathname} onClick={closeMobileMenu} />}
        {signOut}
      </div>
    </dialog>
  </div>;
}
