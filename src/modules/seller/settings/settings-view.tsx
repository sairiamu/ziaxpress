"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { SettingsViewModel } from "./view-models";
import { PageHeader } from "@/components/composites/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { NativeSelect } from "@/components/ui/native-select";
import { ChangePasswordForm } from "@/components/auth/change-password-form";
import {
  updateStoreProfileSettingsAction,
  updateContactSettingsAction,
  updatePreferencesSettingsAction,
} from "./actions";

type SettingsViewProps = {
  model: SettingsViewModel;
};

export function SettingsView({ model }: SettingsViewProps) {
  const t = useTranslations("sellerSettings");
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("title")} description={t("description")} />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="bg-status-success-bg text-status-success-fg rounded-lg p-3 text-sm font-medium shadow-sm"
        >
          {toastMessage}
        </div>
      )}

      {/* 1. Store Profile */}
      <div className="elevation-raised border-border-subtle bg-bg-panel rounded-xl border p-6 shadow-sm">
        <h3 className="text-text-primary text-base font-semibold">{t("profile.title")}</h3>
        <p className="text-text-muted mt-1 text-xs">{t("profile.subtitle")}</p>

        <form
          action={async (fd) => {
            await updateStoreProfileSettingsAction(fd);
            showToast(t("savedToast"));
          }}
          className="mt-4 space-y-4"
        >
          <div className="space-y-1">
            <label className="text-text-secondary text-xs font-medium">
              {t("profile.storeName")}
            </label>
            <input
              name="storeName"
              defaultValue={model.settings.storeName}
              required
              minLength={2}
              maxLength={60}
              className="bg-bg-input border-border-subtle w-full rounded-lg border p-2 text-sm"
            />
          </div>

          <div className="space-y-1">
            <label className="text-text-secondary text-xs font-medium">
              {t("profile.description")}
            </label>
            <textarea
              name="description"
              defaultValue={model.settings.description}
              maxLength={160}
              rows={3}
              className="bg-bg-input border-border-subtle w-full rounded-lg border p-2 text-sm"
            />
            <span className="text-text-muted text-xs">{t("profile.descriptionHint")}</span>
          </div>

          <div className="space-y-1">
            <label className="text-text-secondary text-xs font-medium">{t("profile.slug")}</label>
            <input
              readOnly
              value={model.slug}
              className="bg-bg-steel text-text-muted w-full cursor-not-allowed rounded-lg border border-transparent p-2 text-sm"
            />
            <span className="text-text-muted text-xs">{t("profile.slugHint")}</span>
          </div>

          <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-text-secondary text-xs font-medium">{t("profile.logo")}</label>
              <div className="border-border-subtle bg-bg-steel/50 flex items-center justify-between rounded-lg border p-2 text-xs">
                <span className="text-text-muted">{t("profile.availableSoon")}</span>
                <Button type="button" variant="outline" size="sm" disabled className="text-xs">
                  Upload Logo
                </Button>
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-text-secondary text-xs font-medium">
                {t("profile.banner")}
              </label>
              <div className="border-border-subtle bg-bg-steel/50 flex items-center justify-between rounded-lg border p-2 text-xs">
                <span className="text-text-muted">{t("profile.availableSoon")}</span>
                <Button type="button" variant="outline" size="sm" disabled className="text-xs">
                  Upload Banner
                </Button>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" className="bg-action-primary text-on-action-primary">
              {t("saveButton")}
            </Button>
          </div>
        </form>
      </div>

      {/* 2. Contact */}
      <div className="elevation-raised border-border-subtle bg-bg-panel rounded-xl border p-6 shadow-sm">
        <h3 className="text-text-primary text-base font-semibold">{t("contact.title")}</h3>
        <p className="text-text-muted mt-1 text-xs">{t("contact.subtitle")}</p>

        <form
          action={async (fd) => {
            await updateContactSettingsAction(fd);
            showToast(t("savedToast"));
          }}
          className="mt-4 space-y-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-text-secondary text-xs font-medium">
                {t("contact.callPhone")}
              </label>
              <input
                name="callPhone"
                defaultValue={model.settings.callPhone}
                placeholder="+255..."
                className="bg-bg-input border-border-subtle w-full rounded-lg border p-2 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-text-secondary text-xs font-medium">
                {t("contact.whatsappPhone")}
              </label>
              <input
                name="whatsappPhone"
                defaultValue={model.settings.whatsappPhone}
                placeholder="+255..."
                className="bg-bg-input border-border-subtle w-full rounded-lg border p-2 text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" className="bg-action-primary text-on-action-primary">
              {t("saveButton")}
            </Button>
          </div>
        </form>
      </div>

      {/* 3. Verification */}
      <div className="elevation-raised border-border-subtle bg-bg-panel rounded-xl border p-6 shadow-sm">
        <h3 className="text-text-primary text-base font-semibold">{t("verification.title")}</h3>
        <p className="text-text-muted mt-1 text-xs">{t("verification.subtitle")}</p>

        <div className="mt-4 flex items-center gap-3">
          <span className="text-sm font-medium">Status:</span>
          <Badge
            variant={
              model.sellerStatus === "approved"
                ? "success"
                : model.sellerStatus === "suspended"
                  ? "danger"
                  : "warning"
            }
          >
            {model.sellerStatus}
          </Badge>
        </div>
        <p className="text-text-muted mt-2 text-xs">
          {model.sellerStatus === "approved"
            ? "Your store is fully approved. Publishing products and receiving orders are active."
            : model.sellerStatus === "suspended"
              ? "Your store has been suspended. Please contact platform administration."
              : "Your store is pending review. Publishing and receiving orders unlock after approval."}
        </p>
      </div>

      {/* 4. Preferences */}
      <div className="elevation-raised border-border-subtle bg-bg-panel rounded-xl border p-6 shadow-sm">
        <h3 className="text-text-primary text-base font-semibold">{t("preferences.title")}</h3>
        <p className="text-text-muted mt-1 text-xs">{t("preferences.subtitle")}</p>

        <form
          action={async (fd) => {
            await updatePreferencesSettingsAction(fd);
            showToast(t("savedToast"));
          }}
          className="mt-4 space-y-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-text-secondary text-xs font-medium">
                {t("preferences.language")}
              </label>
              <NativeSelect name="language" defaultValue={model.settings.language}>
                <option value="en">English</option>
                <option value="sw">Kiswahili</option>
              </NativeSelect>
            </div>
            <div className="space-y-1">
              <label className="text-text-secondary text-xs font-medium">
                {t("preferences.theme")}
              </label>
              <NativeSelect name="theme" defaultValue={model.settings.theme}>
                <option value="system">System</option>
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </NativeSelect>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" className="bg-action-primary text-on-action-primary">
              {t("saveButton")}
            </Button>
          </div>
        </form>
      </div>

      {/* 5. Account password */}
      <div className="elevation-raised border-border-subtle bg-bg-panel rounded-xl border p-6 shadow-sm">
        <h3 className="text-text-primary text-base font-semibold">{t("changePassword.title")}</h3>
        <p className="text-text-muted mt-1 text-xs">{t("changePassword.subtitle")}</p>
        <ChangePasswordForm />
      </div>
    </div>
  );
}
