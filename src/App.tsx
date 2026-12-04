import React, { useState } from "react";
import { PhoneInputStep } from "./components/PhoneInputStep";
import { BirthdayInputStep } from "./components/BirthdayInputStep";
import { DefaultSignUpForm } from "./components/DefaultSignUpForm";
import { SuccessDisplay } from "./components/SuccessDisplay";
import { DebugCard } from "./components/DebugCard";

type Step = "PHONE" | "BIRTHDAY" | "OTP" | "MANUAL" | "SUCCESS";

export default function App() {
  const [step, setStep] = useState<Step>("PHONE");
  const [phoneNumber, setPhoneNumber] = useState("+201001234567");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [otpCode, setOtpCode] = useState("123456");
  const [resultData, setResultData] = useState<any>(null);
  const [events, setEvents] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const pushEvent = (ev: string) =>
    setEvents((prev) => [`${new Date().toLocaleTimeString()} · ${ev}`, ...prev].slice(0, 12));

  const enrollDemo = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/layer/enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneNumber: "+201001234567" }),
      });
      const data = await res.json();
      if (!res.ok) setErrorMsg(data.error || "Enrollment failed");
      else pushEvent(`PASSPORT_ENROLLED (+201001234567)`);
    } finally {
      setLoading(false);
    }
  };

  const handlePhoneSubmit = async (phone: string) => {
    setPhoneNumber(phone);
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/layer/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneNumber: phone, deviceTrustScore: 92 }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Session check failed");
        return;
      }
      const sid = data.sessionId || data.id;
      const eligible = Boolean(data.eligible ?? data.layerReady ?? (sid && data.status !== "NOT_ELIGIBLE"));
      if (eligible && sid) {
        setSessionId(sid);
        pushEvent(`LAYER_READY (sessionId=${sid})`);
        setStep("OTP");
      } else {
        pushEvent("LAYER_NOT_AVAILABLE -> Trying Extended Autofill");
        setStep("BIRTHDAY");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleBirthdaySubmit = async (dob: string) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/layer/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneNumber, dateOfBirth: dob, deviceTrustScore: 90 }),
      });
      const data = await res.json();
      const sid = data.sessionId || data.id;
      const eligible = Boolean(data.eligible ?? data.extendedAutofillEligible ?? sid);
      if (eligible && sid) {
        setSessionId(sid);
        pushEvent(`EXTENDED_AUTOFILL_READY (sessionId=${sid})`);
        setStep("OTP");
      } else {
        pushEvent("LAYER_AUTOFILL_NOT_AVAILABLE -> Standard Sign-Up");
        setStep("MANUAL");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleOtpVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionId) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/layer/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, otpCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "OTP verification failed");
        return;
      }
      pushEvent("LAYER_VERIFIED_AND_RETRIEVED");
      setResultData(data);
      setStep("SUCCESS");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setStep("PHONE");
    setSessionId(null);
    setResultData(null);
    setErrorMsg(null);
    pushEvent("RESET");
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="mx-auto max-w-2xl space-y-6 px-4">
        <header>
          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
            StrideBanking · Layer
          </span>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">One-Click Onboarding Quickstart</h1>
        </header>

        {errorMsg && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
            {errorMsg}
          </div>
        )}

        <main className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          {step === "PHONE" && (
            <PhoneInputStep
              onSubmitPhone={handlePhoneSubmit}
              onEnrollDemo={enrollDemo}
              loading={loading}
            />
          )}

          {step === "BIRTHDAY" && (
            <BirthdayInputStep
              phoneNumber={phoneNumber}
              onSubmitBirthday={handleBirthdaySubmit}
              onSkipToManual={() => {
                pushEvent("USER_SKIPPED_TO_MANUAL");
                setStep("MANUAL");
              }}
              loading={loading}
            />
          )}

          {step === "OTP" && (
            <form onSubmit={handleOtpVerify} className="space-y-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Verify Phone Number</h2>
                <p className="text-sm text-slate-600">
                  Enter the Sandbox OTP code (<code>123456</code>) to share your Layer identity &amp; bank details.
                </p>
              </div>
              <input
                type="text"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                disabled={loading}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                {loading ? "Verifying..." : "Verify & Retrieve Profile"}
              </button>
            </form>
          )}

          {step === "MANUAL" && (
            <DefaultSignUpForm
              phoneNumber={phoneNumber}
              onCompleteManual={(profile) => {
                pushEvent("MANUAL_SIGNUP_COMPLETED");
                setResultData({ mode: "TRADITIONAL_FALLBACK", profile });
                setStep("SUCCESS");
              }}
            />
          )}

          {step === "SUCCESS" && <SuccessDisplay data={resultData} onReset={reset} />}
        </main>

        <DebugCard step={step} events={events} />
      </div>
    </div>
  );
}
