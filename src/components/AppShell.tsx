import React, { useState } from "react";
import {
  FolderKanban,
  LayoutDashboard,
  Megaphone,
  Menu,
  ScanFace,
  Settings,
  Shield,
  ShieldCheck,
  X,
} from "lucide-react";
import { useTranslation } from "../i18n";
import { LanguageDropdown } from "./LanguageDropdown";

export interface NavItem {
  id: string;
  label: string;
  href: string;
  route?: string;
  icon: string;
  active?: boolean;
}

export interface AppShellProps {
  activeId: "dashboard" | "locker" | "threat" | "report" | "deepfake" | "settings";
  userName?: string;
  userInitials?: string;
  accountLabel?: string;
  homeHref?: string;
  dashboardHref?: string;
  evidenceLockerHref?: string;
  threatAssessmentHref?: string;
  anonymousReportingHref?: string;
  deepfakeSafetyHref?: string;
  privacySettingsHref?: string;
  navItems?: NavItem[];
  onNavigate?: (route: string) => void;
  children: React.ReactNode;
}

const DEFAULT_ROUTE_BY_ID: Record<string, string> = {
  dashboard: "/dashboard",
  locker: "/evidence-locker",
  threat: "/threat-assessment",
  report: "/anonymous-reporting",
  deepfake: "/deepfake-safety",
  settings: "/settings",
};

function renderNavIcon(icon: string) {
  const cls = "h-5 w-5 shrink-0";
  switch (icon) {
    case "dashboard":
      return <LayoutDashboard className={cls} aria-hidden="true" />;
    case "folder_managed":
      return <FolderKanban className={cls} aria-hidden="true" />;
    case "shield_with_heart":
      return <ShieldCheck className={cls} aria-hidden="true" />;
    case "campaign":
      return <Megaphone className={cls} aria-hidden="true" />;
    case "face_retouching_off":
      return <ScanFace className={cls} aria-hidden="true" />;
    case "settings":
    default:
      return <Settings className={cls} aria-hidden="true" />;
  }
}

export const AppShell: React.FC<AppShellProps> = ({
  activeId,
  userName = "Selamawit B.",
  userInitials = "SB",
  accountLabel = "Sample Demo Account",
  homeHref = "#/",
  dashboardHref = "#/dashboard",
  evidenceLockerHref = "#/evidence-locker",
  threatAssessmentHref = "#/threat-assessment",
  anonymousReportingHref = "#/anonymous-reporting",
  deepfakeSafetyHref = "#/deepfake-safety",
  privacySettingsHref = "#/settings",
  navItems,
  onNavigate,
  children,
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { t } = useTranslation();

  const navigation: NavItem[] = navItems ?? [
    {
      id: "dashboard",
      label: t("nav.dashboard"),
      href: dashboardHref,
      route: "/dashboard",
      icon: "dashboard",
      active: activeId === "dashboard",
    },
    {
      id: "locker",
      label: t("nav.evidence"),
      href: evidenceLockerHref,
      route: "/evidence-locker",
      icon: "folder_managed",
      active: activeId === "locker",
    },
    {
      id: "threat",
      label: t("nav.threat"),
      href: threatAssessmentHref,
      route: "/threat-assessment",
      icon: "shield_with_heart",
      active: activeId === "threat",
    },
    {
      id: "report",
      label: t("nav.report"),
      href: anonymousReportingHref,
      route: "/anonymous-reporting",
      icon: "campaign",
      active: activeId === "report",
    },
    {
      id: "deepfake",
      label: t("nav.deepfake"),
      href: deepfakeSafetyHref,
      route: "/deepfake-safety",
      icon: "face_retouching_off",
      active: activeId === "deepfake",
    },
    {
      id: "settings",
      label: t("nav.settings"),
      href: privacySettingsHref,
      route: "/settings",
      icon: "settings",
      active: activeId === "settings",
    },
  ];

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    route: string,
  ) => {
    setSidebarOpen(false);
    if (onNavigate) {
      e.preventDefault();
      onNavigate(route);
    }
  };

  const activeNav = navigation.find((item) => item.active) ?? navigation[0];

  return (
    <div className="bg-surface-container text-on-surface font-body min-h-screen flex flex-col lg:flex-row">
      {/* Mobile Top Navbar */}
      <header className="lg:hidden sticky top-0 z-30 bg-surface border-b border-outline px-gutter-md h-16 flex items-center justify-between gap-2">
        <a
          href={homeHref}
          onClick={(e) => handleLinkClick(e, "/")}
          className="flex items-center gap-gutter-sm"
        >
          <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-primary text-on-primary">
            <Shield className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="font-headline text-headline-sm text-on-surface">
            {t("app.brand")}
          </span>
          <span className="font-ethiopic text-ethiopic-sm text-primary">
            ጋሻ
          </span>
        </a>
        <div className="flex items-center gap-2">
          <LanguageDropdown />
          <button
            type="button"
            id="mobile-nav-btn"
            aria-label="Open navigation menu"
            aria-expanded={sidebarOpen}
            aria-controls="app-sidebar"
            onClick={() => setSidebarOpen(true)}
            className="inline-flex items-center justify-center w-10 h-10 rounded border border-outline text-on-surface hover:bg-surface-container"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-on-surface/30 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Navigation */}
      <aside
        id="app-sidebar"
        className={`${
          sidebarOpen ? "fixed inset-y-0 left-0 w-64 flex flex-col" : "hidden"
        } lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-surface border-r border-outline z-40 min-h-screen`}
      >
        <div className="h-16 px-gutter-lg border-b border-outline flex items-center justify-between">
          <a
            href={homeHref}
            onClick={(e) => handleLinkClick(e, "/")}
            className="flex items-center gap-gutter-sm"
          >
            <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-primary text-on-primary">
              <Shield className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-headline text-headline-sm text-on-surface">
              {t("app.brand")}
            </span>
            <span className="font-ethiopic text-ethiopic-sm text-primary">
              ጋሻ
            </span>
          </a>
          <button
            type="button"
            id="mobile-nav-close"
            aria-label="Close navigation menu"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-on-surface-variant hover:text-on-surface"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav
          className="flex-1 px-gutter-md py-gutter-lg flex flex-col gap-gutter-xs"
          aria-label="Authenticated navigation"
        >
          {navigation.map((item) => {
            const targetRoute =
              item.route ?? DEFAULT_ROUTE_BY_ID[item.id] ?? "/dashboard";
            return (
              <a
                key={item.id}
                href={item.href}
                aria-current={item.active ? "page" : undefined}
                onClick={(e) => handleLinkClick(e, targetRoute)}
                className={
                  item.active
                    ? "flex items-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-primary-container text-on-primary-container font-label text-label-lg"
                    : "flex items-center gap-gutter-sm px-gutter-md py-2.5 rounded text-on-surface-variant hover:bg-surface-container hover:text-on-surface font-label text-label-lg transition-colors duration-state-change"
                }
              >
                {renderNavIcon(item.icon)}
                <span>{item.label}</span>
              </a>
            );
          })}
        </nav>

        <div className="p-gutter-md border-t border-outline flex flex-col gap-gutter-xs">
          <div className="flex items-center gap-gutter-sm">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-primary-container text-on-primary-container font-label text-label-lg">
              {userInitials}
            </span>
            <div className="flex flex-col">
              <span className="font-label text-label-lg text-on-surface">
                {userName}
              </span>
              <span className="text-label-sm text-on-surface-variant">
                {accountLabel}
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Desktop Top Navbar */}
        <header className="hidden lg:flex sticky top-0 z-20 h-16 bg-surface border-b border-outline px-gutter-xl items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <span className="font-label text-label-lg text-on-surface">
              {activeNav?.label}
            </span>
            <span className="px-gutter-sm py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
              {t("app.localPrivacy")}
            </span>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <LanguageDropdown />
          </div>
        </header>

        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
};
