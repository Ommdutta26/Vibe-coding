import React from "react";

export default function MetricsRow({ metrics }) {
  const { totalMonthlyBurnRate, upcomingRenewalsCount } = metrics;

  return (
    <div className="metrics-row">
      <div className="metric-card metric-card--burn">
        <span className="metric-card__label">Total Monthly Burn Rate</span>
        <span className="metric-card__value">
          ${totalMonthlyBurnRate.toFixed(2)}
          <span className="metric-card__unit">/mo</span>
        </span>
        <span className="metric-card__hint">
          Normalized across monthly &amp; yearly plans · Active subscriptions only
        </span>
      </div>

      <div className="metric-card metric-card--alert">
        <span className="metric-card__label">Upcoming Renewals Alert</span>
        <span className="metric-card__value">{upcomingRenewalsCount}</span>
        <span className="metric-card__hint">Renewing within the next 7 days</span>
      </div>
    </div>
  );
}
