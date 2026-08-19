/**
 * Cost Uniformity Engine
 * ------------------------------------------------------------------
 * Subscriptions come in with varying billing cycles (Monthly / Yearly).
 * Before any dashboard metric can be computed, every subscription's cost
 * must be normalized down to a single, comparable monthly rate.
 */

/**
 * Normalize a single subscription's cost to a monthly value.
 * @param {number} cost - raw cost as entered on the form
 * @param {"Monthly"|"Yearly"} billingCycle
 * @returns {number} monthly-normalized cost
 */
function normalizeToMonthly(cost, billingCycle) {
  const numericCost = Number(cost) || 0;
  if (billingCycle === "Yearly") {
    return numericCost / 12;
  }
  return numericCost;
}

/**
 * Calculate Total Monthly Burn Rate across a list of subscriptions.
 * Only "Active" subscriptions count toward burn rate — Paused ones are
 * excluded, which is what powers the real-time savings simulation when a
 * user flips the toggle switch.
 * @param {Array} subscriptions - array of subscription documents/objects
 * @returns {number} total monthly burn rate, rounded to 2 decimals
 */
function calculateMonthlyBurnRate(subscriptions) {
  const total = subscriptions
    .filter((sub) => sub.status === "Active")
    .reduce((sum, sub) => sum + normalizeToMonthly(sub.cost, sub.billingCycle), 0);

  return Math.round(total * 100) / 100;
}

module.exports = {
  normalizeToMonthly,
  calculateMonthlyBurnRate,
};
