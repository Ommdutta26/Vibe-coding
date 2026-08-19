/**
 * Date Intersect Calculator
 * ------------------------------------------------------------------
 * Evaluates a parsed renewal date string against a fixed "current date"
 * (today, normalized to midnight) to determine exactly how many days
 * remain until the next billing event, and whether that event falls
 * within the 7-day urgent renewal window.
 */

const URGENT_WINDOW_DAYS = 7;

/**
 * Normalize any date to midnight (00:00:00.000) so day-difference math
 * is not skewed by time-of-day components.
 */
function toMidnight(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

/**
 * Calculate the number of whole days between "today" and a target renewal date.
 * @param {Date|string} renewalDate
 * @param {Date} [referenceDate] - defaults to the real current date
 * @returns {number} days remaining (can be negative if the date is in the past)
 */
function daysUntilRenewal(renewalDate, referenceDate = new Date()) {
  const today = toMidnight(referenceDate);
  const target = toMidnight(renewalDate);

  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.round((target - today) / msPerDay);
}

/**
 * Determine whether a subscription's renewal falls within the urgent
 * "Renewing Soon" window (0-7 days from today, inclusive).
 * @param {Date|string} renewalDate
 * @param {Date} [referenceDate]
 * @returns {boolean}
 */
function isRenewingSoon(renewalDate, referenceDate = new Date()) {
  const days = daysUntilRenewal(renewalDate, referenceDate);
  return days >= 0 && days <= URGENT_WINDOW_DAYS;
}

/**
 * Count how many Active subscriptions fall within the urgent renewal window.
 * Powers the "Upcoming Renewals Alert Count" metric card.
 * @param {Array} subscriptions
 * @param {Date} [referenceDate]
 * @returns {number}
 */
function countUpcomingRenewals(subscriptions, referenceDate = new Date()) {
  return subscriptions.filter(
    (sub) => sub.status === "Active" && isRenewingSoon(sub.nextRenewalDate, referenceDate)
  ).length;
}

module.exports = {
  URGENT_WINDOW_DAYS,
  daysUntilRenewal,
  isRenewingSoon,
  countUpcomingRenewals,
};
