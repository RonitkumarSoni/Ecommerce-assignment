export function getDateRanges() {
  const now = new Date();

  // Today: from 00:00:00 today until now
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);

  // Yesterday: 00:00:00 yesterday to 00:00:00 today
  const startOfYesterday = new Date(startOfToday);
  startOfYesterday.setDate(startOfYesterday.getDate() - 1);
  const endOfYesterday = new Date(startOfToday);

  // This week: Monday 00:00 until now
  const dayOfWeek = now.getDay(); // 0 is Sunday
  const diffToMonday = (dayOfWeek + 6) % 7;
  const startOfThisWeek = new Date(startOfToday);
  startOfThisWeek.setDate(startOfThisWeek.getDate() - diffToMonday);

  // Last week: previous Monday 00:00 to this week Monday 00:00
  const startOfLastWeek = new Date(startOfThisWeek);
  startOfLastWeek.setDate(startOfLastWeek.getDate() - 7);
  const endOfLastWeek = new Date(startOfThisWeek);

  return {
    today: { start: startOfToday, end: now },
    yesterday: { start: startOfYesterday, end: endOfYesterday },
    thisWeek: { start: startOfThisWeek, end: now },
    lastWeek: { start: startOfLastWeek, end: endOfLastWeek },
  };
}
