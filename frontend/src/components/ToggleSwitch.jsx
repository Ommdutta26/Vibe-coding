import React from "react";

// Visual Active/Paused toggle. Never removes the item from the data set —
// it only flips status, which the parent then persists to the backend.
export default function ToggleSwitch({ isActive, onToggle }) {
  return (
    <button
      type="button"
      className={`toggle-switch ${isActive ? "toggle-switch--on" : "toggle-switch--off"}`}
      role="switch"
      aria-checked={isActive}
      onClick={onToggle}
      title={isActive ? "Active — click to pause" : "Paused — click to reactivate"}
    >
      <span className="toggle-switch__thumb" />
      <span className="toggle-switch__label">{isActive ? "Active" : "Paused"}</span>
    </button>
  );
}
