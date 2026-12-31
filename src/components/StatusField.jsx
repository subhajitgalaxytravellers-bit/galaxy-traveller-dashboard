import {
  IconFile,
  IconCheck,
  IconX,
  IconClock,
  IconBan,
  IconRefresh,
  IconCircleDot,
} from '@tabler/icons-react';

// One colour per meaning, used by every status badge in the dashboard:
// green = done/live, amber = waiting, red = stopped/failed, violet = money returned.
const TONE = {
  success: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  warning: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  danger: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  info: 'bg-violet-100 text-violet-800 dark:bg-violet-900/30 dark:text-violet-300',
  neutral: 'bg-muted text-muted-foreground',
};

const ic = 'h-3.5 w-3.5';
const STATUS_CONFIG = {
  // Content
  draft: { label: 'Draft', tone: 'warning', icon: <IconFile className={ic} /> },
  published: { label: 'Published', tone: 'success', icon: <IconCheck className={ic} /> },
  rejected: { label: 'Rejected', tone: 'danger', icon: <IconX className={ic} /> },
  approved: { label: 'Approved', tone: 'success', icon: <IconCheck className={ic} /> },
  active: { label: 'Active', tone: 'success', icon: <IconCheck className={ic} /> },
  paused: { label: 'Paused', tone: 'warning', icon: <IconClock className={ic} /> },
  // Booking
  pending: { label: 'Pending', tone: 'warning', icon: <IconClock className={ic} /> },
  confirmed: { label: 'Confirmed', tone: 'success', icon: <IconCheck className={ic} /> },
  cancelled: { label: 'Cancelled', tone: 'danger', icon: <IconBan className={ic} /> },
  // Payment
  partial: { label: 'Part paid', tone: 'warning', icon: <IconClock className={ic} /> },
  paid: { label: 'Paid', tone: 'success', icon: <IconCheck className={ic} /> },
  failed: { label: 'Failed', tone: 'danger', icon: <IconX className={ic} /> },
  refund_pending: { label: 'Refund pending', tone: 'info', icon: <IconRefresh className={ic} /> },
  refunded: { label: 'Refunded', tone: 'info', icon: <IconRefresh className={ic} /> },
};

const humanStatus = (s) =>
  String(s || '')
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());

function statusConfig(status) {
  const c = STATUS_CONFIG[status];
  if (c) return { ...c, className: TONE[c.tone] };
  return {
    label: status ? humanStatus(status) : '—',
    className: TONE.neutral,
    icon: <IconCircleDot className={ic} />,
  };
}

const StatusPill = ({ status, showIcon = true }) => {
  const config = statusConfig(status);
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium transition-colors duration-300 ${config.className}`}>
      {showIcon && config.icon}
      {config.label}
    </span>
  );
};

export default StatusPill;
