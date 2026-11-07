import React from 'react';
import { ChevronRight } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  href?: string;
  onClick?: () => void;
}

// Visible breadcrumb trail. Real anchors help Google read the hierarchy and
// are a common source for sitelinks.
export const Breadcrumbs: React.FC<{ items: BreadcrumbItem[]; className?: string }> = ({ items, className = '' }) => (
  <nav aria-label="Breadcrumb" className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 ${className}`}>
    <ol className="flex flex-wrap items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-stone-500">
      {items.map((item, index) => (
        <li key={`${item.label}-${index}`} className="flex items-center gap-1.5 min-w-0">
          {item.href ? (
            <a
              href={item.href}
              onClick={(event) => {
                if (item.onClick) {
                  event.preventDefault();
                  item.onClick();
                }
              }}
              className="hover:text-[#B5935A] transition-colors whitespace-nowrap"
            >
              {item.label}
            </a>
          ) : (
            <span aria-current="page" className="text-stone-800 font-medium truncate max-w-[220px] sm:max-w-[420px]">
              {item.label}
            </span>
          )}
          {index < items.length - 1 && <ChevronRight className="w-3 h-3 text-stone-300 shrink-0" />}
        </li>
      ))}
    </ol>
  </nav>
);
