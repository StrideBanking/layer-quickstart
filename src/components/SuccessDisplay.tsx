import React from "react";

interface Props {
  data: any;
  onReset: () => void;
}

export const SuccessDisplay: React.FC<Props> = ({ data, onReset }) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
            Onboarding Complete
          </span>
          <h2 className="mt-2 text-lg font-bold text-slate-900">Retrieved Identity &amp; Bank Data</h2>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          Start Over
        </button>
      </div>

      <pre className="max-h-72 overflow-auto rounded-xl bg-slate-950 p-4 text-xs text-emerald-300">
        {JSON.stringify(data, null, 2)}
      </pre>
    </div>
  );
};
