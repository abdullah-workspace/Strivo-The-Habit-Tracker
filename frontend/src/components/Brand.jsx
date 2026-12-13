import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Brand({ light = false, linked = true }) {
  const content = (
    <>
      <span className="flex h-9 w-9 items-center justify-center rounded-control bg-accent text-accent-foreground">
        <ArrowUpRight aria-hidden="true" className="h-5 w-5" strokeWidth={2.5} />
      </span>
      <span className={`text-xl font-bold tracking-tight ${light ? 'text-primary-foreground' : 'text-text-primary'}`}>
        Strivo
      </span>
    </>
  );
  const className = 'inline-flex min-h-11 items-center gap-2.5';
  return linked ? (
    <Link aria-label="Strivo home" to="/" className={className}>{content}</Link>
  ) : (
    <div className={className}>{content}</div>
  );
}
