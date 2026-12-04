import React from "react";

interface Props {
  step: string;
  events: string[];
}

export const DebugCard: React.FC<Props> = ({ step, events }) => {
  return (
    <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-900">Layer Debug Inspector</h3>
        <code className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-700">step={step}</code>
      </div>
      <ul className="mt-3 space-y-1 text-xs text-slate-600">
        {events.length === 0 ? (
          <li>No events yet.</li>
        ) : (
          events.map((ev, idx) => (
            <li key={idx} className="rounded bg-slate-50 px-2.5 py-1 font-mono">
              {ev}
            </li>
          ))
        )}
      </ul>
    </aside>
  );
};
