/**
 * Date formatting helpers aligned strictly with backend TrackByDate logic:
 * Backend computes: userDate.getDate() + "/" + (userDate.getMonth() + 1) + "/" + userDate.getFullYear()
 */

export function getTodayIsoDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Converts an ISO YYYY-MM-DD date string into D/M/YYYY matching backend TrackByDate.
 */
export function formatDateForBackendStorage(isoDate) {
  const target = isoDate ? new Date(`${isoDate}T00:00:00`) : new Date();
  return `${target.getDate()}/${target.getMonth() + 1}/${target.getFullYear()}`;
}

export function formatReadableDate(isoOrTrackDate) {
  if (!isoOrTrackDate) return '';
  if (isoOrTrackDate.includes('/')) {
    const [d, m, y] = isoOrTrackDate.split('/');
    const parsed = new Date(Number(y), Number(m) - 1, Number(d));
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    }
    return isoOrTrackDate;
  }
  const parsed = new Date(`${isoOrTrackDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoOrTrackDate;
  return parsed.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
