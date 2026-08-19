import React, { useState } from "react";

const initialState = {
  serviceName: "",
  cost: "",
  billingCycle: "Monthly",
  nextRenewalDate: "",
};

export default function EntryForm({ onAdd }) {
  const [formData, setFormData] = useState(initialState);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.serviceName.trim()) {
      setError("Please enter a service name.");
      return;
    }
    if (!formData.cost || Number(formData.cost) <= 0) {
      setError("Please enter a valid cost.");
      return;
    }
    if (!formData.nextRenewalDate) {
      setError("Please select the next renewal date.");
      return;
    }

    try {
      setSubmitting(true);
      await onAdd({
        ...formData,
        cost: Number(formData.cost),
      });
      setFormData(initialState);
    } catch (err) {
      setError(err?.response?.data?.message || "Something went wrong adding this subscription.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="entry-form" onSubmit={handleSubmit}>
      <h2 className="entry-form__title">Add Subscription</h2>

      <div className="entry-form__grid">
        <div className="field">
          <label htmlFor="serviceName">Service Name</label>
          <input
            id="serviceName"
            name="serviceName"
            type="text"
            placeholder="e.g. Netflix"
            value={formData.serviceName}
            onChange={handleChange}
          />
        </div>

        <div className="field">
          <label htmlFor="cost">Cost</label>
          <div className="currency-input">
            <span className="currency-input__symbol">$</span>
            <input
              id="cost"
              name="cost"
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00"
              value={formData.cost}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor="billingCycle">Billing Cycle</label>
          <select
            id="billingCycle"
            name="billingCycle"
            value={formData.billingCycle}
            onChange={handleChange}
          >
            <option value="Monthly">Monthly</option>
            <option value="Yearly">Yearly</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="nextRenewalDate">Next Renewal Date</label>
          <input
            id="nextRenewalDate"
            name="nextRenewalDate"
            type="date"
            value={formData.nextRenewalDate}
            onChange={handleChange}
          />
        </div>
      </div>

      {error && <p className="entry-form__error">{error}</p>}

      <button type="submit" className="btn btn--primary" disabled={submitting}>
        {submitting ? "Adding..." : "Add Subscription"}
      </button>
    </form>
  );
}
