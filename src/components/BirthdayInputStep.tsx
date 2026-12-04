import React, { useState } from "react";

interface Props {
  phoneNumber: string;
  onSubmitBirthday: (dob: string) => void;
  onSkipToManual: () => void;
  loading: boolean;
}

export const BirthdayInputStep: React.FC<Props> = ({
  phoneNumber,
  onSubmitBirthday,
  onSkipToManual,
  loading,
}) => {
  const [dob, setDob] = useState("1992-05-14");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (dob) onSubmitBirthday(dob);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-slate-900">Extended Autofill Check</h2>
        <p className="text-sm text-slate-600">
          No Layer Passport found for <code>{phoneNumber}</code>. Enter your date of birth to try{" "}
          <strong>Extended Autofill</strong>.
        </p>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700">Date of Birth</label>
        <input
          type="date"
          value={dob}
          onChange={(e) => setDob(e.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
        >
          {loading ? "Checking..." : "Check Extended Autofill"}
        </button>
        <button
          type="button"
          onClick={onSkipToManual}
          className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
        >
          Use Standard Sign-Up
        </button>
      </div>
    </form>
  );
};
