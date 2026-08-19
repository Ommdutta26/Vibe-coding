const express = require("express");
const router = express.Router();
const Subscription = require("../models/Subscription");
const { calculateMonthlyBurnRate } = require("../utils/costEngine");
const { daysUntilRenewal, isRenewingSoon, countUpcomingRenewals } = require("../utils/dateEngine");

// Shape a raw Mongo document into the API response shape the frontend expects,
// enriching it with the derived fields from the Cost Uniformity Engine and
// the Date Intersect Calculator.
function enrichSubscription(subDoc) {
  const sub = subDoc.toObject ? subDoc.toObject() : subDoc;
  return {
    ...sub,
    normalizedMonthlyCost:
      sub.billingCycle === "Yearly" ? Math.round((sub.cost / 12) * 100) / 100 : sub.cost,
    daysUntilRenewal: daysUntilRenewal(sub.nextRenewalDate),
    isRenewingSoon: isRenewingSoon(sub.nextRenewalDate),
  };
}

// GET /api/subscriptions  -> list all subscriptions (enriched) + dashboard metrics
router.get("/", async (req, res) => {
  try {
    const subscriptions = await Subscription.find().sort({ nextRenewalDate: 1 });
    const enriched = subscriptions.map(enrichSubscription);

    const metrics = {
      totalMonthlyBurnRate: calculateMonthlyBurnRate(subscriptions),
      upcomingRenewalsCount: countUpcomingRenewals(subscriptions),
    };

    res.json({ subscriptions: enriched, metrics });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch subscriptions", error: err.message });
  }
});

// POST /api/subscriptions -> create a new subscription from the onboarding form
router.post("/", async (req, res) => {
  try {
    const { serviceName, cost, billingCycle, nextRenewalDate } = req.body;

    if (!serviceName || cost === undefined || !billingCycle || !nextRenewalDate) {
      return res.status(400).json({ message: "All fields are required." });
    }

    const subscription = new Subscription({
      serviceName,
      cost,
      billingCycle,
      nextRenewalDate,
    });

    const saved = await subscription.save();
    res.status(201).json(enrichSubscription(saved));
  } catch (err) {
    res.status(400).json({ message: "Failed to create subscription", error: err.message });
  }
});

// PATCH /api/subscriptions/:id/toggle -> flip Active/Paused without deleting the record.
// This is the endpoint the row's toggle switch hits; it drives the real-time
// savings simulation because Paused items are excluded from burn rate math.
router.patch("/:id/toggle", async (req, res) => {
  try {
    const subscription = await Subscription.findById(req.params.id);
    if (!subscription) {
      return res.status(404).json({ message: "Subscription not found" });
    }

    subscription.status = subscription.status === "Active" ? "Paused" : "Active";
    const saved = await subscription.save();

    // Recompute metrics across the whole collection so the dashboard cards
    // update immediately alongside the row's visual state.
    const all = await Subscription.find();
    const metrics = {
      totalMonthlyBurnRate: calculateMonthlyBurnRate(all),
      upcomingRenewalsCount: countUpcomingRenewals(all),
    };

    res.json({ subscription: enrichSubscription(saved), metrics });
  } catch (err) {
    res.status(400).json({ message: "Failed to toggle subscription", error: err.message });
  }
});

// DELETE /api/subscriptions/:id -> optional hard delete (separate from pausing)
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Subscription.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Subscription not found" });
    }
    res.json({ message: "Subscription deleted" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete subscription", error: err.message });
  }
});

module.exports = router;
