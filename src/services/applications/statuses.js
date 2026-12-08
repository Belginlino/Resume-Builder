/**
 * Application tracker statuses.
 * A job match creates an application in the `saved` state; the user then moves
 * it through the pipeline manually.
 */

export const APPLICATION_STATUSES = [
  { id: 'saved', label: 'Saved', hint: 'Matched but not applied yet' },
  { id: 'applied', label: 'Applied', hint: 'Application submitted' },
  { id: 'interviewing', label: 'Interviewing', hint: 'In active conversations' },
  { id: 'offer', label: 'Offer', hint: 'Offer received' },
  { id: 'rejected', label: 'Rejected', hint: 'Closed without an offer' }
];

export const STATUS_IDS = APPLICATION_STATUSES.map((status) => status.id);

export const normalizeStatus = (status) => (
  STATUS_IDS.includes(status) ? status : 'saved'
);

export const getStatusLabel = (status) => (
  APPLICATION_STATUSES.find((item) => item.id === normalizeStatus(status))?.label || 'Saved'
);

export const STATUS_STYLES = {
  saved: 'bg-neutral-100 text-neutral-700 border-neutral-200 dark:bg-neutral-800 dark:text-neutral-300 dark:border-neutral-700',
  applied: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-900',
  interviewing: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-900',
  offer: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-900',
  rejected: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950 dark:text-rose-300 dark:border-rose-900'
};
