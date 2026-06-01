/**
 * Wraps tables for horizontal scroll (tablet) and stacked card rows (mobile).
 * Add data-label on each <td> matching the column header.
 */
export default function ResponsiveTable({ children, hint }) {
  return (
    <div className="table-responsive">
      {hint && <p className="table-scroll-hint">{hint}</p>}
      {children}
    </div>
  );
}
