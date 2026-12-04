import React, { useState } from "react";

interface Props {
  onSubmitPhone: (phone: string) => void;
  onEnrollDemo: () => void;
  loading: boolean;
}

export const PhoneInputStep: React.FC<Props> = ({ onSubmitPhone, onEnrollDemo, loading }) => {
  const [phone, setPhone] = useState("+201001234567");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.trim()) onSubmitPhone(phone.trim());
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-slate-900">Create your account</h2>
        <p className="text-sm text-slate-600">
          Enter your Egyptian mobile number to check instant <strong>Layer Passport</strong> eligibility.
        </p>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700">Phone Number</label>
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="+201001234567"
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
        >
          {loading ? "Checking..." : "Continue with Layer"}
        </button>
        <button
          type="button"
          onClick={onEnrollDemo}
          disabled={loading}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          Enroll Demo Passport (+201001234567)
        </button>
      </div>
    </form>
  );
};
