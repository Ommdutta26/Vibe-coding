import React from "react";
import ToggleSwitch from "./ToggleSwitch";

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

export default function SubscriptionGrid({ subscriptions, onToggle }) {
  if (subscriptions.length === 0) {
    return (
      <div className="subscription-grid subscription-grid--empty">
        <p>No subscriptions yet. Add your first one above.</p>
      </div>
    );
  }

  return (
    <div className="subscription-grid">
      <table className="subscription-table">
        <thead>
          <tr>
            <th>Service</th>
            <th>Cost</th>
            <th>Billing Cycle</th>
            <th>Monthly Equivalent</th>
            <th>Next Renewal</th>
            <th>Status</th>
            <th>Toggle</th>
          </tr>
        </thead>
        <tbody>
          {subscriptions.map((sub) => {
            const isPaused = sub.status === "Paused";
            const rowClasses = [
              "subscription-row",
              isPaused ? "subscription-row--paused" : "",
              sub.isRenewingSoon && !isPaused ? "subscription-row--urgent" : "",
            ]
              .filter(Boolean)
              .join(" ");

            return (
              <tr key={sub._id} className={rowClasses}>
                <td className="subscription-row__name">{sub.serviceName}</td>
                <td>${Number(sub.cost).toFixed(2)}</td>
                <td>{sub.billingCycle}</td>
                <td>${Number(sub.normalizedMonthlyCost).toFixed(2)} / mo</td>
                <td>
                  <div className="renewal-cell">
                    <span>{formatDate(sub.nextRenewalDate)}</span>
                    {sub.isRenewingSoon && !isPaused && (
                      <span className="badge badge--amber">Renewing Soon</span>
                    )}
                    {!sub.isRenewingSoon && !isPaused && (
                      <span className="renewal-cell__days">
                        {sub.daysUntilRenewal >= 0
                          ? `${sub.daysUntilRenewal}d left`
                          : `${Math.abs(sub.daysUntilRenewal)}d overdue`}
                      </span>
                    )}
                  </div>
                </td>
                <td>
                  <span className={`status-pill ${isPaused ? "status-pill--paused" : "status-pill--active"}`}>
                    {sub.status}
                  </span>
                </td>
                <td>
                  <ToggleSwitch isActive={sub.status === "Active"} onToggle={() => onToggle(sub._id)} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
