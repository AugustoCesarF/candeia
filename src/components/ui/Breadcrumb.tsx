import { Link } from 'react-router-dom';

interface BreadcrumbItem {
  label: string;
  path?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
}

export function Breadcrumb({ items }: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6">
      <ol className="flex items-center gap-2 text-sm text-[#c2b8d6]/70 flex-wrap" style={{ fontFamily: 'Inter, sans-serif' }}>
        {items.map((item, i) => (
          <li key={i} className="flex items-center gap-2">
            {i > 0 && <span className="text-[#2b1f47]">/</span>}
            {item.path ? (
              <Link to={item.path} className="hover:text-[#f2a54a] transition-colors">
                {item.label}
              </Link>
            ) : (
              <span className="text-[#efe6d2]">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
