const mongoose = require("mongoose");

const SubscriptionSchema = new mongoose.Schema(
  {
    serviceName: {
      type: String,
      required: [true, "Service name is required"],
      trim: true,
    },
    cost: {
      type: Number,
      required: [true, "Cost is required"],
      min: [0, "Cost cannot be negative"],
    },
    billingCycle: {
      type: String,
      required: true,
      enum: ["Monthly", "Yearly"],
      default: "Monthly",
    },
    nextRenewalDate: {
      type: Date,
      required: [true, "Next renewal date is required"],
    },
    // "Active / Paused" toggle switch state.
    // Paused subscriptions stay in the collection (never deleted) but are
    // excluded from the Monthly Burn Rate calculation.
    status: {
      type: String,
      enum: ["Active", "Paused"],
      default: "Active",
    },
  },
  { timestamps: true }
);

// Virtual: monthly-normalized cost (the "Cost Uniformity Engine" at the data layer).
// Yearly subscriptions are divided by 12 so every subscription can be compared
// and summed on the same monthly basis.
SubscriptionSchema.virtual("normalizedMonthlyCost").get(function () {
  if (this.billingCycle === "Yearly") {
    return this.cost / 12;
  }
  return this.cost;
});

SubscriptionSchema.set("toJSON", { virtuals: true });
SubscriptionSchema.set("toObject", { virtuals: true });

module.exports = mongoose.model("Subscription", SubscriptionSchema);
