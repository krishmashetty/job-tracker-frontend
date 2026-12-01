import {
  BadgeCheck,
  CalendarClock,
  CircleCheck,
  CircleX,
  Send,
} from 'lucide-react';

const STATUS_CONFIG = {
  Applied: {
    className: 'badge-applied',
    Icon: Send,
  },
  Interview: {
    className: 'badge-interview',
    Icon: CalendarClock,
  },
  Selected: {
    className: 'badge-selected',
    Icon: CircleCheck,
  },
  Rejected: {
    className: 'badge-rejected',
    Icon: CircleX,
  },
  'Offer Received': {
    className: 'badge-offer',
    Icon: BadgeCheck,
  },
};

const StatusBadge = ({ status }) => {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.Applied;
  const { Icon, className } = config;

  return (
    <span className={`status-badge ${className}`}>
      <Icon size={13} strokeWidth={2} aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
};

export default StatusBadge;
