export default function Card({ children, className = '', as: Element = 'section', ...props }) {
  return (
    <Element
      className={`rounded-card border border-border bg-surface p-5 shadow-card sm:p-6 ${className}`}
      {...props}
    >
      {children}
    </Element>
  );
}
