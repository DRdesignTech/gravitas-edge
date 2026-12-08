import Link from 'next/link';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  tone?: 'light' | 'dark';
  className?: string;
}

export default function Breadcrumbs({
  items,
  tone = 'light',
  className = '',
}: BreadcrumbsProps) {
  const linkCls =
    tone === 'dark'
      ? 'text-[#F0C27B] hover:text-white transition-colors'
      : 'text-[#5B6479] hover:text-[#C8842D] dark:text-slate-400 dark:hover:text-[#F0C27B] transition-colors';

  const sepCls =
    tone === 'dark'
      ? 'text-[#8C9AC0]'
      : 'text-[#94A3B8] dark:text-slate-600';

  const activeCls =
    tone === 'dark'
      ? 'text-white/90 font-medium'
      : 'font-semibold text-[#061B36] dark:text-white';

  return (
    <nav
      aria-label="Breadcrumb"
      className={`flex flex-wrap items-center gap-1.5 text-xs ${className}`}
    >
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <span key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5 min-w-0">
            {idx > 0 && (
              <span aria-hidden="true" className={sepCls}>
                /
              </span>
            )}
            {item.href && !isLast ? (
              <Link href={item.href} className={`${linkCls} no-underline`}>
                {item.label}
              </Link>
            ) : (
              <span
                aria-current={isLast ? 'page' : undefined}
                className={`${activeCls} truncate max-w-[210px] sm:max-w-md`}
              >
                {item.label}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
