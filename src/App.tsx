import React, { useCallback, useEffect, useRef, useState } from "react";
import type { Language, SafeContact, VaultMode } from "./types/gasha";
import { LanguageProvider } from "./i18n";
import {
  ensureVaultInitialized,
  loadSafeContact,
  unlockVaultWithPin,
} from "./services/vaultDb";
import { WeatherDisguise } from "./components/WeatherDisguise";
import { PinModal } from "./components/PinModal";
import { DecoyVaultView } from "./components/DecoyVaultView";
import { LoginPage } from "./components/LoginPage";
import { RegisterPage } from "./components/RegisterPage";
import { Fayda } from "./components/FaydaVerification";
import {
  Dashboard,
  type EvidenceItem,
  type ReportItem,
} from "./components/mainPage";
import {
  DEFAULT_EVIDENCE_RECORDS,
  EvidenceLocker,
  type EvidenceRecord,
} from "./components/EvidenceLocker";
import { ThreatAssessment } from "./components/ThreatAssessment";
import {
  AnonymousReporting,
  type AnonymousReportData,
} from "./components/AnonReporting";
import { DeepfakeSafetyCenter } from "./components/DeepFake";
import { PrivacySettings } from "./components/settings";

type AppRoute =
  | "/"
  | "/login"
  | "/register"
  | "/fayda-verification"
  | "/dashboard"
  | "/evidence-locker"
  | "/threat-assessment"
  | "/anonymous-reporting"
  | "/deepfake-safety"
  | "/settings";

const VALID_ROUTES = new Set<string>([
  "/",
  "/login",
  "/register",
  "/fayda-verification",
  "/dashboard",
  "/evidence-locker",
  "/threat-assessment",
  "/anonymous-reporting",
  "/deepfake-safety",
  "/settings",
]);

function normalizeRoute(raw: string): AppRoute {
  const cleaned = raw.replace(/^#/, "").trim() || "/";
  return VALID_ROUTES.has(cleaned) ? (cleaned as AppRoute) : "/";
}

function getInitialRoute(): AppRoute {
  if (typeof window === "undefined") return "/";
  if (window.location.hash) {
    return normalizeRoute(window.location.hash);
  }
  return normalizeRoute(window.location.pathname);
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "SB";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const EMPTY_CONTACT: SafeContact = {
  name: "",
  phone: "",
  relationship: "",
};

const INITIAL_REPORTS: ReportItem[] = [
  {
    id: "rep-1",
    title: "Online Harassment · #ANON-4821",
    meta: "Submitted Dec 03, 2026 · Addis Ababa",
    status: "Logged",
  },
];

function getInitialLanguage(): Language {
  if (typeof window === "undefined") return "en";
  try {
    const saved = window.localStorage.getItem("gasha_language");
    if (saved === "en" || saved === "am" || saved === "om") return saved;
  } catch {
    // Ignore storage errors
  }
  return "en";
}

export function App() {
  const [route, setRoute] = useState<AppRoute>(getInitialRoute);
  const [vaultMode, setVaultMode] = useState<VaultMode>("locked");
  const [vaultKey, setVaultKey] = useState<CryptoKey | null>(null);
  const [pinModalOpen, setPinModalOpen] = useState(false);

  const [lang, setLang] = useState<Language>(getInitialLanguage);

  const handleLanguageChange = useCallback((nextLang: Language) => {
    setLang(nextLang);
    try {
      window.localStorage.setItem("gasha_language", nextLang);
    } catch {
      // Ignore storage errors
    }
  }, []);
  const [displayName, setDisplayName] = useState("Selamawit Bekele");
  const [recoveryContact, setRecoveryContact] = useState(
    "selam.demo@example.et",
  );
  const [safeContact, setSafeContact] = useState<SafeContact>(EMPTY_CONTACT);
  const [faydaVerified, setFaydaVerified] = useState(false);

  const [evidenceRecords, setEvidenceRecords] = useState<EvidenceRecord[]>(
    DEFAULT_EVIDENCE_RECORDS,
  );
  const [reports, setReports] = useState<ReportItem[]>(INITIAL_REPORTS);
  const [threatAssessmentsCount, setThreatAssessmentsCount] = useState(2);
  const [lastThreatCheckLabel, setLastThreatCheckLabel] = useState(
    "Last check: Dec 04, 2026",
  );

  const lastEscTimeRef = useRef<number>(0);

  useEffect(() => {
    void ensureVaultInitialized();
  }, []);

  const navigate = useCallback((nextRawRoute: string) => {
    const next = normalizeRoute(nextRawRoute);
    setRoute(next);
    if (typeof window !== "undefined") {
      const targetHash = `#${next}`;
      if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
      }
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, []);

  // Sync browser back/forward hash navigation
  useEffect(() => {
    const onHashChange = () => {
      setRoute(normalizeRoute(window.location.hash));
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  // Update page title by active route
  useEffect(() => {
    document.title =
      route === "/" ? "GASHA (ጋሻ) • Digital Safety" : "GASHA (ጋሻ) • Safety Vault";
  }, [route]);

  const handlePanicExit = useCallback(() => {
    setVaultKey(null);
    setVaultMode("locked");
    setPinModalOpen(false);
    setSafeContact(EMPTY_CONTACT);
    navigate("/");
  }, [navigate]);

  // Panic Quick-Exit: Pressing Escape twice within 1.5s wipes keys & snaps to Landing
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && (vaultMode !== "locked" || route !== "/")) {
        const now = Date.now();
        if (now - lastEscTimeRef.current < 1500) {
          lastEscTimeRef.current = 0;
          handlePanicExit();
        } else {
          lastEscTimeRef.current = now;
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [vaultMode, route, handlePanicExit]);

  const handlePinSubmit = async (pin: string): Promise<boolean> => {
    const result = await unlockVaultWithPin(pin);
    if (!result) return false;

    setVaultKey(result.key);
    setVaultMode(result.mode);
    setPinModalOpen(false);

    if (result.mode === "real") {
      const contact = await loadSafeContact(result.key);
      setSafeContact(contact);
      navigate("/dashboard");
    }
    return true;
  };

  if (vaultMode === "decoy" && vaultKey) {
    return (
      <LanguageProvider
        initialLanguage={lang}
        onLanguageChange={handleLanguageChange}
      >
        <DecoyVaultView
          vaultKey={vaultKey}
          lang={lang}
          onToggleLang={(nextLang) =>
            handleLanguageChange(
              nextLang ?? (lang === "en" ? "am" : lang === "am" ? "om" : "en"),
            )
          }
          onPanicExit={handlePanicExit}
        />
      </LanguageProvider>
    );
  }

  const firstName = displayName.trim().split(/\s+/)[0] || "Selamawit";
  const userInitials = getInitials(displayName);
  const shortUserName =
    displayName.trim().split(/\s+/).length > 1
      ? `${firstName} ${displayName.trim().split(/\s+/).slice(-1)[0][0]}.`
      : displayName;

  const recentEvidence: EvidenceItem[] = evidenceRecords
    .slice(0, 3)
    .map((rec) => ({
      id: rec.id,
      fileName: rec.fileName,
      meta: rec.shortMeta,
      icon: rec.icon,
      badgeText: "SHA-256",
    }));

  const handleSubmitReport = (data: AnonymousReportData) => {
    const todayLabel = new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });
    const newReport: ReportItem = {
      id: `rep-${Date.now()}`,
      title: `${data.category} · ${data.referenceId}`,
      meta: `Submitted ${todayLabel}${data.location ? ` · ${data.location}` : ""}`,
      status: data.isAnonymous ? "Anonymous" : "Logged",
    };
    setReports((prev) => [newReport, ...prev]);
  };

  const handleLogOut = (e: React.MouseEvent<HTMLElement>) => {
    e.preventDefault();
    setVaultKey(null);
    setVaultMode("locked");
    navigate("/login");
  };

  const renderPage = () => {
    switch (route) {
      case "/login":
        return (
          <LoginPage
            onNavigate={navigate}
            onTriggerPinModal={() => setPinModalOpen(true)}
            onSubmitLogin={({ identifier }) => {
              if (identifier.trim()) {
                setRecoveryContact(identifier.trim());
              }
              setVaultMode("real");
              navigate("/dashboard");
            }}
          />
        );

      case "/register":
        return (
          <RegisterPage
            onNavigate={navigate}
            onSubmitRegistration={({ fullName, contact }) => {
              if (fullName.trim()) setDisplayName(fullName.trim());
              if (contact.trim()) setRecoveryContact(contact.trim());
              setVaultMode("real");
              navigate("/dashboard");
            }}
          />
        );

      case "/fayda-verification":
        return (
          <Fayda
            onNavigate={navigate}
            onContinueToFayda={(e) => {
              e.preventDefault();
              setFaydaVerified(true);
              setVaultMode("real");
              navigate("/dashboard");
            }}
            onContinueWithoutVerification={(e) => {
              e.preventDefault();
              setVaultMode("real");
              navigate("/dashboard");
            }}
          />
        );

      case "/dashboard":
        return (
          <Dashboard
            userName={firstName}
            userInitials={userInitials}
            preservedEvidenceCount={evidenceRecords.length}
            threatAssessmentsCount={threatAssessmentsCount}
            lastThreatCheckLabel={lastThreatCheckLabel}
            anonymousReportsCount={reports.length}
            recentEvidence={recentEvidence}
            recentReports={reports.slice(0, 3)}
            onNavigate={navigate}
          />
        );

      case "/evidence-locker":
        return (
          <EvidenceLocker
            userName={shortUserName}
            userInitials={userInitials}
            records={evidenceRecords}
            onRecordsChange={setEvidenceRecords}
            onNavigate={navigate}
          />
        );

      case "/threat-assessment":
        return (
          <ThreatAssessment
            lang={lang}
            userName={shortUserName}
            userInitials={userInitials}
            onNavigate={navigate}
            onAssessmentComplete={() => {
              setThreatAssessmentsCount((c) => c + 1);
              setLastThreatCheckLabel("Last check: Just now");
            }}
          />
        );

      case "/anonymous-reporting":
        return (
          <AnonymousReporting
            userName={shortUserName}
            userInitials={userInitials}
            onSubmitReport={handleSubmitReport}
            onNavigate={navigate}
          />
        );

      case "/deepfake-safety":
        return (
          <DeepfakeSafetyCenter
            userName={shortUserName}
            userInitials={userInitials}
            onNavigate={navigate}
          />
        );

      case "/settings":
        return (
          <PrivacySettings
            vaultKey={vaultKey ?? undefined}
            lang={lang}
            onChangeLang={handleLanguageChange}
            safeContact={safeContact}
            onSafeContactUpdated={setSafeContact}
            userName={shortUserName}
            userInitials={userInitials}
            initialDisplayName={displayName}
            initialRecoveryContact={recoveryContact}
            onDisplayNameChange={setDisplayName}
            onRecoveryContactChange={setRecoveryContact}
            faydaVerified={faydaVerified}
            faydaStatusLabel={
              faydaVerified ? "Verified via Fayda ID" : "Optional — Not Linked"
            }
            storageSummary={`${evidenceRecords.length} sealed file${evidenceRecords.length === 1 ? "" : "s"} · Local Vault`}
            storagePercent={Math.min(100, evidenceRecords.length * 4)}
            onNavigate={navigate}
            onLogOut={handleLogOut}
          />
        );

      case "/":
      default:
        return (
          <WeatherDisguise
            onNavigate={navigate}
            onTriggerPinModal={() => setPinModalOpen(true)}
          />
        );
    }
  };

  return (
    <LanguageProvider
      initialLanguage={lang}
      onLanguageChange={handleLanguageChange}
    >
      {renderPage()}
      <PinModal
        isOpen={pinModalOpen}
        lang={lang}
        onClose={() => setPinModalOpen(false)}
        onSubmitPin={handlePinSubmit}
      />
    </LanguageProvider>
  );
}

export default App;
