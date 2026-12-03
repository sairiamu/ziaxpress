"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

export type OptionPickerProps = {
  optionGroups: {
    id: string;
    name: string;
    values: { id: string; label: string }[];
  }[];
  selectedValues: Record<string, string>;
  onSelect: (groupId: string, valueId: string) => void;
  isAvailable: (groupId: string, valueId: string) => boolean;
};

export function OptionPicker({
  optionGroups,
  selectedValues,
  onSelect,
  isAvailable,
}: OptionPickerProps) {
  const t = useTranslations("product");

  return (
    <div className="space-y-4">
      {optionGroups.map((group) => (
        <div key={group.id} className="space-y-2">
          <label className="text-text-primary text-sm font-semibold">{group.name}</label>
          <div role="radiogroup" aria-label={group.name} className="flex flex-wrap gap-2">
            {group.values.map((val) => {
              const isSelected = selectedValues[group.id] === val.id;
              const available = isAvailable(group.id, val.id);

              return (
                <button
                  key={val.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={!available}
                  onClick={() => onSelect(group.id, val.id)}
                  className={`relative rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                    isSelected
                      ? "bg-action-primary text-on-action-primary shadow-sm"
                      : available
                        ? "bg-bg-panel text-text-primary border-border-strong hover:border-action-primary border"
                        : "bg-bg-steel text-text-muted cursor-not-allowed opacity-50"
                  }`}
                >
                  {val.label}
                  {!available && <span className="sr-only">{t("unavailable")}</span>}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
