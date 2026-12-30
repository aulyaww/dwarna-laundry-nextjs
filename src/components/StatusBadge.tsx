import { statusClass } from '@/lib/format';

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`status-chip ${statusClass(status)}`}>
      <i className="dot" /> {status}
    </span>
  );
}
