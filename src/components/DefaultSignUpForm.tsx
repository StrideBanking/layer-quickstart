import React, { useState } from "react";

interface Props {
  phoneNumber: string;
  onCompleteManual: (profile: { fullName: string; email: string; phoneNumber: string }) => void;
}

export const DefaultSignUpForm: React.FC<Props> = ({ phoneNumber, onCompleteManual }) => {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCompleteManual({ fullName, email, phoneNumber });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-slate-900">Standard Sign-Up Fallback</h2>
        <p className="text-sm text-slate-600">
          Layer &amp; Extended Autofill are unavailable for this user. Complete traditional onboarding:
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <input
          type="text"
          required
          placeholder="Full Name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          type="email"
          required
          placeholder="Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </div>

      <button
        type="submit"
        className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
      >
        Complete Manual Sign-Up
      </button>
    </form>
  );
};
