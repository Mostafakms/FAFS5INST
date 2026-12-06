import { IconExternalLink, IconFileText } from "@tabler/icons-react";
import { useMemo, useState } from "react";

import {
  TRANSMITTAL_CATEGORIES,
  TRANSMITTAL_CATEGORY_STYLES,
  formatTransmittalDate,
  transmittalStatusTone,
  type Transmittal,
  type TransmittalCategory,
} from "../lib/transmittals";

function chipClass(active: boolean) {
  return `inline-flex h-8 items-center gap-1 rounded-full border px-3 text-[11px] font-semibold ${
    active
      ? "border-[#142b3c] bg-[#142b3c] text-white"
      : "border-slate-200 bg-white text-slate-600 hover:border-slate-400"
  }`;
}

/** Small "TR n" chip that opens a building's transmittal window. */
export function TransmittalChip({
  count,
  onOpen,
  className = "ms-2",
}: {
  count: number;
  onOpen: () => void;
  className?: string;
}) {
  if (count === 0) return null;
  return (
    <button
      type="button"
      title="Transmittals covering this building"
      aria-label={`Show ${count} transmittals covering this building`}
      onClick={(event) => {
        event.stopPropagation();
        onOpen();
      }}
      onMouseDown={(event) => event.stopPropagation()}
      className={`${className} inline-flex items-center gap-1 rounded-full border border-[#cbdbe4] bg-[#eef4f7] px-2 py-[2px] align-middle text-[10px] font-bold tabular-nums text-[#1b3345] hover:border-[#142b3c] hover:bg-[#142b3c] hover:text-white`}
    >
      <IconFileText size={11} />
      TR {count}
    </button>
  );
}

/** Window body: same chips and fields as the register, scoped to one building. */
export function TransmittalWindowBody({ items }: { items: Transmittal[] }) {
  const [categories, setCategories] = useState<TransmittalCategory[]>([]);
  const counts = useMemo(() => {
    const result: Record<string, number> = { all: items.length };
    for (const { key } of TRANSMITTAL_CATEGORIES) result[key] = 0;
    for (const item of items) result[item.category] += 1;
    return result;
  }, [items]);
  const visible =
    categories.length === 0
      ? items
      : items.filter((item) => categories.includes(item.category));
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
        <div className="flex items-baseline gap-2">
          <h3 className="text-[13px] font-bold text-[#142636]">Transmittals</h3>
          <span className="text-[11px] text-slate-400">{items.length}</span>
        </div>
        {items.length > 0 && (
          <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-1.5">
            <button type="button" aria-pressed={categories.length === 0} onClick={() => setCategories([])} className={chipClass(categories.length === 0)}>
              All <span className={categories.length === 0 ? "opacity-70" : "text-slate-400"}>{counts.all}</span>
            </button>
            {TRANSMITTAL_CATEGORIES.map(({ key, label }) => {
              const active = categories.includes(key);
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategories((c) => (c.includes(key) ? c.filter((k) => k !== key) : [...c, key]))}
                  className={chipClass(active)}
                >
                  {label} <span className={active ? "opacity-70" : "text-slate-400"}>{counts[key] ?? 0}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
      {items.length === 0 ? (
        <p className="px-4 py-8 text-center text-xs text-slate-500">No transmittals cover this building yet.</p>
      ) : (
        <div className="divide-y divide-slate-100">
          {visible.length === 0 && (
            <p className="px-4 py-8 text-center text-xs text-slate-500">No transmittals in this category yet.</p>
          )}
          {visible.map((item) => {
            const style = TRANSMITTAL_CATEGORY_STYLES[item.category];
            const label = TRANSMITTAL_CATEGORIES.find((c) => c.key === item.category)?.label ?? item.category;
            return (
              <a key={item.tr} href={item.driveUrl || undefined} target="_blank" rel="noopener noreferrer" className="block px-4 py-3 transition-colors hover:bg-slate-50">
                <div className="flex items-start justify-between gap-3">
                  <span className="text-[12px] font-bold tabular-nums text-[#142636]">{item.tr}</span>
                  <span className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${style.chip}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                    {label}
                  </span>
                </div>
                <div title={item.title} className="mt-1 text-[13px] text-slate-700">{item.title}</div>
                <div className="mt-2 flex items-center justify-between gap-3 text-[11px] text-slate-500">
                  <span>
                    {formatTransmittalDate(item.issueDate)}
                    {item.status ? (<>{" · "}<span className={`font-medium ${transmittalStatusTone(item.status)}`}>{item.status}</span></>) : null}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#142b3c]">Open in Drive<IconExternalLink size={12} /></span>
                </div>
              </a>
            );
          })}
        </div>
      )}
    </>
  );
}
