"use client";

import * as React from "react";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { ProductOption, ProductVariant } from "@/dev/fixtures/seller/store";
import { generateCombinations, mergeVariants } from "./variants";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Plus, X, AlertCircle } from "@/components/icons";

type ProductVariantsSectionProps = {
  options: ProductOption[];
  variants: ProductVariant[];
  onChangeOptions: (options: ProductOption[]) => void;
  onChangeVariants: (variants: ProductVariant[]) => void;
  basePrice: number;
};

export function ProductVariantsSection({
  options,
  variants,
  onChangeOptions,
  onChangeVariants,
  basePrice,
}: ProductVariantsSectionProps) {
  const t = useTranslations("sellerVariants");
  const [enabled, setEnabled] = useState(options.length > 0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [valueInputs, setValueInputs] = useState<Record<number, string>>({});

  const handleToggle = (checked: boolean) => {
    setEnabled(checked);
    if (!checked) {
      onChangeOptions([]);
      onChangeVariants([]);
      setErrorMsg(null);
    } else if (options.length === 0) {
      const initial: ProductOption[] = [
        { name: "Size", values: ["S", "M", "L"] },
        { name: "Colour", values: ["Red", "Blue"] },
      ];
      onChangeOptions(initial);
      try {
        const gen = generateCombinations(initial);
        onChangeVariants(gen);
        setErrorMsg(null);
      } catch (err: unknown) {
        if (err instanceof Error) setErrorMsg(err.message);
      }
    }
  };

  const handleAddOption = () => {
    if (options.length >= 2) return;
    const nextName = options.length === 0 ? "Size" : "Colour";
    const next = [...options, { name: nextName, values: [] }];
    onChangeOptions(next);
  };

  const handleRemoveOption = (index: number) => {
    const next = options.filter((_, i) => i !== index);
    onChangeOptions(next);
    try {
      const gen = generateCombinations(next);
      const merged = mergeVariants(variants, gen);
      onChangeVariants(merged);
      setErrorMsg(null);
    } catch (err: unknown) {
      if (err instanceof Error) setErrorMsg(err.message);
    }
  };

  const handleOptionNameChange = (index: number, name: string) => {
    const next = [...options];
    next[index] = { ...next[index]!, name };
    onChangeOptions(next);
    try {
      const gen = generateCombinations(next);
      const merged = mergeVariants(variants, gen);
      onChangeVariants(merged);
      setErrorMsg(null);
    } catch (err: unknown) {
      if (err instanceof Error) setErrorMsg(err.message);
    }
  };

  const handleAddValue = (index: number, val: string) => {
    const trimmed = val.trim();
    if (!trimmed) return;
    const opt = options[index]!;
    if (opt.values.length >= 10) {
      setErrorMsg(t("maxValuesError", { defaultValue: "Maximum 10 values per option." }));
      return;
    }
    if (opt.values.some((v) => v.toLowerCase() === trimmed.toLowerCase())) {
      return;
    }
    const nextValues = [...opt.values, trimmed];
    const nextOptions = [...options];
    nextOptions[index] = { ...opt, values: nextValues };
    onChangeOptions(nextOptions);

    try {
      const gen = generateCombinations(nextOptions);
      const merged = mergeVariants(variants, gen);
      onChangeVariants(merged);
      setErrorMsg(null);
    } catch (err: unknown) {
      if (err instanceof Error) setErrorMsg(err.message);
    }
  };

  const handleRemoveValue = (optionIndex: number, valueIndex: number) => {
    const opt = options[optionIndex]!;
    const nextValues = opt.values.filter((_, i) => i !== valueIndex);
    const nextOptions = [...options];
    nextOptions[optionIndex] = { ...opt, values: nextValues };
    onChangeOptions(nextOptions);

    try {
      const gen = generateCombinations(nextOptions);
      const merged = mergeVariants(variants, gen);
      onChangeVariants(merged);
      setErrorMsg(null);
    } catch (err: unknown) {
      if (err instanceof Error) setErrorMsg(err.message);
    }
  };

  const handleVariantChange = (
    id: string,
    field: "price" | "quantity" | "enabled",
    value: string | number | boolean | undefined
  ) => {
    const next = variants.map((v) => {
      if (v.id === id) {
        return { ...v, [field]: value };
      }
      return v;
    });
    onChangeVariants(next);
  };

  return (
    <Card variant="raised">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>{t("title", { defaultValue: "Options and variants" })}</CardTitle>
            <CardDescription>
              {t("description", {
                defaultValue: "Add size, colour, or custom options with per-variant stock.",
              })}
            </CardDescription>
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={enabled}
              onChange={(e) => handleToggle(e.target.checked)}
              className="text-action-primary focus:ring-focus-ring border-border h-4 w-4 rounded"
            />
            <span>{t("toggleLabel", { defaultValue: "This product has options" })}</span>
          </label>
        </div>
      </CardHeader>

      {enabled && (
        <CardContent className="space-y-6">
          {errorMsg && (
            <div className="bg-status-danger-bg text-status-danger-fg flex items-center gap-2 rounded-md p-3 text-sm">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-text-primary text-xs font-semibold tracking-wider uppercase">
                {t("optionsHeader", { defaultValue: "Product Options (Up to 2)" })}
              </h4>
              {options.length < 2 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddOption}
                  className="h-7 gap-1 text-xs"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{t("addOption", { defaultValue: "Add option" })}</span>
                </Button>
              )}
            </div>

            {options.map((opt, optIndex) => (
              <div
                key={optIndex}
                className="bg-bg-steel/10 border-border-subtle flex flex-col gap-3 rounded-lg border p-3.5"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex flex-1 items-center gap-2">
                    <Label
                      htmlFor={`opt-name-${optIndex}`}
                      className="shrink-0 text-xs font-medium"
                    >
                      Option name:
                    </Label>
                    <Input
                      id={`opt-name-${optIndex}`}
                      value={opt.name}
                      onChange={(e) => handleOptionNameChange(optIndex, e.target.value)}
                      placeholder="e.g. Size or Colour"
                      maxLength={30}
                      className="h-8 max-w-xs text-xs"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemoveOption(optIndex)}
                    className="text-status-danger-fg h-7 px-2 text-xs"
                  >
                    Remove
                  </Button>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">
                    Option values (Press Enter or comma to add):
                  </Label>
                  {/* token-check-ignore: variant chip container min-height */}
                  <div className="bg-bg-input border-border-strong flex min-h-[36px] flex-wrap items-center gap-2 rounded-md border p-1.5">
                    {opt.values.map((val, valIndex) => (
                      <span
                        key={valIndex}
                        className="bg-bg-steel text-text-primary inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-medium"
                      >
                        {val}
                        <button
                          type="button"
                          onClick={() => handleRemoveValue(optIndex, valIndex)}
                          className="text-text-muted hover:text-status-danger-fg rounded p-0.5"
                          aria-label={`Remove value ${val}`}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                    {/* token-check-ignore: variant chip input min-width */}
                    <input
                      type="text"
                      value={valueInputs[optIndex] || ""}
                      onChange={(e) =>
                        setValueInputs({ ...valueInputs, [optIndex]: e.target.value })
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === ",") {
                          e.preventDefault();
                          const val = valueInputs[optIndex] || "";
                          handleAddValue(optIndex, val);
                          setValueInputs({ ...valueInputs, [optIndex]: "" });
                        }
                      }}
                      onBlur={() => {
                        const val = valueInputs[optIndex] || "";
                        if (val) {
                          handleAddValue(optIndex, val);
                          setValueInputs({ ...valueInputs, [optIndex]: "" });
                        }
                      }}
                      placeholder="Type value and press Enter..."
                      /* token-check-ignore: variant chip input min-width */
                      className="text-text-primary min-w-[140px] flex-1 bg-transparent px-1 text-xs focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {variants.length > 0 && (
            <div className="space-y-3 pt-2">
              <h4 className="text-text-primary text-xs font-semibold tracking-wider uppercase">
                {t("variantsHeader", { defaultValue: "Generated Variants" })} ({variants.length})
              </h4>

              {/* Desktop Table */}
              <div className="border-border-subtle hidden overflow-x-auto rounded-lg border sm:block">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-bg-steel/30 border-border-subtle text-text-muted border-b">
                      <th className="p-3 font-medium">Variant</th>
                      <th className="p-3 font-medium">Price (TSh)</th>
                      <th className="p-3 font-medium">Stock</th>
                      <th className="p-3 text-center font-medium">Enabled</th>
                    </tr>
                  </thead>
                  <tbody className="divide-border-subtle divide-y">
                    {variants.map((v) => (
                      <tr key={v.id} className={!v.enabled ? "opacity-50" : ""}>
                        <td className="text-text-primary p-3 font-semibold">{v.label}</td>
                        <td className="p-3">
                          {/* token-check-ignore: variant price input max-width */}
                          <Input
                            type="text"
                            inputMode="numeric"
                            value={v.price !== undefined ? v.price.toLocaleString("en-US") : ""}
                            onChange={(e) => {
                              const raw = e.target.value.replace(/[^0-9]/g, "");
                              const num = raw ? parseInt(raw, 10) : undefined;
                              handleVariantChange(v.id, "price", num);
                            }}
                            placeholder={
                              basePrice ? basePrice.toLocaleString("en-US") : "Product price"
                            }
                            /* token-check-ignore: variant price input max-width */
                            className="h-8 max-w-[140px] text-xs"
                          />
                        </td>
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            {/* token-check-ignore: variant stock input max-width */}
                            <Input
                              type="number"
                              inputMode="numeric"
                              min={0}
                              step={1}
                              value={v.quantity}
                              onChange={(e) => {
                                const q = parseInt(e.target.value, 10);
                                handleVariantChange(v.id, "quantity", isNaN(q) ? 0 : q);
                              }}
                              /* token-check-ignore: variant stock input max-width */
                              className="h-8 max-w-[90px] text-xs"
                            />
                            {v.quantity === 0 && (
                              <Badge variant="solid-danger" size="sm">
                                Out of stock
                              </Badge>
                            )}
                          </div>
                        </td>
                        <td className="p-3 text-center">
                          <input
                            type="checkbox"
                            checked={v.enabled}
                            onChange={(e) => handleVariantChange(v.id, "enabled", e.target.checked)}
                            className="text-action-primary focus:ring-focus-ring border-border h-4 w-4 rounded"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="block space-y-3 sm:hidden">
                {variants.map((v) => (
                  <div
                    key={v.id}
                    className={`border-border-subtle bg-bg-panel space-y-3 rounded-lg border p-3 shadow-sm ${
                      !v.enabled ? "opacity-50" : ""
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-text-primary text-sm font-bold">{v.label}</span>
                      <label className="flex items-center gap-1.5 text-xs">
                        <span>Enabled</span>
                        <input
                          type="checkbox"
                          checked={v.enabled}
                          onChange={(e) => handleVariantChange(v.id, "enabled", e.target.checked)}
                          className="text-action-primary focus:ring-focus-ring border-border h-4 w-4 rounded"
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        {/* token-check-ignore: compact mobile label size */}
                        <label className="text-text-muted text-[10px] font-semibold uppercase">
                          Price (TSh)
                        </label>
                        <Input
                          type="text"
                          inputMode="numeric"
                          value={v.price !== undefined ? v.price.toLocaleString("en-US") : ""}
                          onChange={(e) => {
                            const raw = e.target.value.replace(/[^0-9]/g, "");
                            const num = raw ? parseInt(raw, 10) : undefined;
                            handleVariantChange(v.id, "price", num);
                          }}
                          placeholder={basePrice ? basePrice.toLocaleString("en-US") : "Default"}
                          className="h-8 text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        {/* token-check-ignore: compact mobile label size */}
                        <label className="text-text-muted text-[10px] font-semibold uppercase">
                          Stock
                        </label>
                        <div className="flex items-center gap-1.5">
                          <Input
                            type="number"
                            inputMode="numeric"
                            min={0}
                            step={1}
                            value={v.quantity}
                            onChange={(e) => {
                              const q = parseInt(e.target.value, 10);
                              handleVariantChange(v.id, "quantity", isNaN(q) ? 0 : q);
                            }}
                            className="h-8 text-xs"
                          />
                          {v.quantity === 0 && (
                            <Badge variant="solid-danger" size="sm">
                              Out
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      )}
    </Card>
  );
}
