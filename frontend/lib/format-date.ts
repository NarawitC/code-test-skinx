const formatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "2-digit",
  year: "numeric",
});

/** Format an ISO timestamp as `MMM dd, yyyy` (e.g. "Oct 12, 2023"). */
export function formatPostedAt(iso: string): string {
  return formatter.format(new Date(iso));
}
