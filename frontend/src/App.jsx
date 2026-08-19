import React, { useEffect, useState, useCallback } from "react";
import EntryForm from "./components/EntryForm";
import MetricsRow from "./components/MetricsRow";
import SubscriptionGrid from "./components/SubscriptionGrid";
import { fetchSubscriptions, createSubscription, toggleSubscription } from "./api";

// Client-side mirror of the Cost Uniformity Engine + Date Intersect
// Calculator, used for instant optimistic UI updates before the server
// response lands. Keeps the "real-time savings simulation" feeling instant.
function normalizedMonthlyCost(sub) {
  return sub.billingCycle === "Yearly" ? sub.cost / 12 : sub.cost;
}

function recomputeMetrics(subscriptions) {
  const totalMonthlyBurnRate = subscriptions
    .filter((s) => s.status === "Active")
    .reduce((sum, s) => sum + normalizedMonthlyCost(s), 0);

  const upcomingRenewalsCount = subscriptions.filter(
    (s) => s.status === "Active" && s.isRenewingSoon
  ).length;

  return {
    totalMonthlyBurnRate: Math.round(totalMonthlyBurnRate * 100) / 100,
    upcomingRenewalsCount,
  };
}

export default function App() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [metrics, setMetrics] = useState({ totalMonthlyBurnRate: 0, upcomingRenewalsCount: 0 });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError("");
      const { data } = await fetchSubscriptions();
      setSubscriptions(data.subscriptions);
      setMetrics(data.metrics);
    } catch (err) {
      setLoadError("Could not reach the server. Is the backend running on port 5000?");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAdd = async (payload) => {
    const { data } = await createSubscription(payload);
    const next = [...subscriptions, data];
    setSubscriptions(next);
    setMetrics(recomputeMetrics(next));
  };

  // Vibe Check: toggling never deletes the row. It flips status locally
  // (instant grey-out + burn rate recalculation), then confirms with the
  // backend, which is the source of truth for the persisted state.
  const handleToggle = async (id) => {
    const next = subscriptions.map((sub) =>
      sub._id === id ? { ...sub, status: sub.status === "Active" ? "Paused" : "Active" } : sub
    );
    setSubscriptions(next);
    setMetrics(recomputeMetrics(next));

    try {
      const { data } = await toggleSubscription(id);
      setSubscriptions((current) =>
        current.map((sub) => (sub._id === id ? data.subscription : sub))
      );
      setMetrics(data.metrics);
    } catch (err) {
      // Roll back on failure
      loadData();
    }
  };

  return (
    <div className="app">
      <header className="app__header">
        <h1>Subscription Tracker &amp; Renewal Dashboard</h1>
        <p>Track SaaS &amp; streaming subscriptions, renewal dates, and monthly burn.</p>
      </header>

      <main className="app__main">
        <EntryForm onAdd={handleAdd} />

        {loadError && <p className="app__error">{loadError}</p>}

        <MetricsRow metrics={metrics} />

        {loading ? (
          <p className="app__loading">Loading subscriptions...</p>
        ) : (
          <SubscriptionGrid subscriptions={subscriptions} onToggle={handleToggle} />
        )}
      </main>
    </div>
  );
}
