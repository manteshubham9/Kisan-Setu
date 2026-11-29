import type { SVGProps } from "react";

type IlProps = SVGProps<SVGSVGElement>;

/** Warm illustrated hero artwork: rising turmeric sun, terraced farm horizon, monsoon river, and KisanSetu arch bridge. */
export function HeroFarmIllustration({ className = "h-44 w-full" }: IlProps) {
  return (
    <svg
      viewBox="0 0 560 220"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="560" height="220" rx="18" fill="var(--color-hero-sky)" />
      <circle cx="448" cy="58" r="32" fill="var(--color-accent)" opacity="0.92" />
      <circle cx="448" cy="58" r="46" stroke="var(--color-accent)" strokeWidth="2" opacity="0.4" />
      {/* Distant hills */}
      <path d="M0 142 Q115 92 230 138 T470 128 L560 118 L560 220 L0 220 Z" fill="var(--color-surface-subtle)" />
      {/* Green crop terrace */}
      <path d="M0 156 Q165 112 315 152 T560 146 L560 220 L0 220 Z" fill="var(--color-hero-field)" opacity="0.88" />
      {/* Foreground warm earth ridges */}
      <path d="M0 182 Q150 164 310 186 T560 178 L560 220 L0 220 Z" fill="var(--color-hero-soil)" opacity="0.85" />
      {/* Monsoon stream under the bridge */}
      <path d="M210 220 C235 190 280 176 318 164 C290 186 276 202 270 220 Z" fill="var(--color-water)" opacity="0.85" />
      {/* KisanSetu Arch Bridge */}
      <path d="M180 170 Q278 106 376 170" stroke="var(--color-primary)" strokeWidth="14" strokeLinecap="round" />
      <path d="M180 170 Q278 106 376 170" stroke="var(--color-accent)" strokeWidth="3.5" strokeLinecap="round" strokeDasharray="8 8" />
      <line x1="210" y1="158" x2="210" y2="178" stroke="var(--color-primary)" strokeWidth="5" />
      <line x1="346" y1="158" x2="346" y2="178" stroke="var(--color-primary)" strokeWidth="5" />
      {/* Left field wheat stalks */}
      <g stroke="var(--color-accent)" strokeWidth="2.5" strokeLinecap="round">
        <path d="M52 198 V152" />
        <path d="M52 162 L44 154 M52 168 L60 160 M52 176 L44 168" />
        <path d="M78 202 V158" />
        <path d="M78 168 L70 160 M78 175 L86 167 M78 182 L70 174" />
        <path d="M104 198 V162" />
        <path d="M104 170 L96 162 M104 178 L112 170" />
      </g>
      {/* Farmer walking toward bridge with tool / sheaf */}
      <circle cx="148" cy="148" r="8" fill="var(--color-text-ink)" />
      <path d="M138 144 H158" stroke="var(--color-accent)" strokeWidth="4" strokeLinecap="round" />
      <path d="M148 156 V178 L140 194 M148 178 L156 194" stroke="var(--color-text-ink)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M148 162 L134 170 M148 162 L162 168" stroke="var(--color-text-ink)" strokeWidth="3.5" strokeLinecap="round" />
      {/* Right farmstead silhouette */}
      <path d="M446 168 L472 146 L498 168 V188 H446 Z" fill="var(--color-surface-white)" stroke="var(--color-primary)" strokeWidth="2.5" />
      <rect x="466" y="172" width="12" height="16" fill="var(--color-warm)" />
    </svg>
  );
}

export function NeedIncomeIllustration({ className = "h-10 w-10" }: IlProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={className}>
      <circle cx="24" cy="24" r="21" fill="var(--color-hero-sky)" />
      <rect x="10" y="17" width="28" height="17" rx="4" fill="var(--color-surface-white)" stroke="var(--color-primary)" strokeWidth="2.2" />
      <circle cx="24" cy="25.5" r="5" fill="var(--color-accent)" />
      <path d="M22 23.5 H26 M22 25.5 H25.5 M23.5 23.5 L25.5 28" stroke="var(--color-text-ink)" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M14 14 Q24 10 34 14" stroke="var(--color-hero-field)" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function NeedIrrigationIllustration({ className = "h-10 w-10" }: IlProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={className}>
      <circle cx="24" cy="24" r="21" fill="var(--color-trust-live-bg)" />
      <path d="M24 10 C19 18 16 22 16 26.5 A8 8 0 0 0 32 26.5 C32 22 29 18 24 10 Z" fill="var(--color-water)" />
      <path d="M10 37 Q24 33 38 37" stroke="var(--color-hero-field)" strokeWidth="3" strokeLinecap="round" />
      <circle cx="15" cy="19" r="2" fill="var(--color-water)" />
      <circle cx="34" cy="17" r="2" fill="var(--color-water)" />
    </svg>
  );
}

export function NeedTractorIllustration({ className = "h-10 w-10" }: IlProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={className}>
      <circle cx="24" cy="24" r="21" fill="var(--color-warm-bg)" />
      <path d="M14 28 V17 H24 L27 23 H34 V29 H14 Z" fill="var(--color-warm)" />
      <rect x="16" y="19" width="6" height="4" fill="var(--color-surface-white)" />
      <circle cx="16.5" cy="31.5" r="5.5" fill="var(--color-text-ink)" stroke="var(--color-surface-white)" strokeWidth="2" />
      <circle cx="32.5" cy="33" r="4" fill="var(--color-text-ink)" stroke="var(--color-surface-white)" strokeWidth="2" />
      <line x1="29" y1="23" x2="29" y2="16" stroke="var(--color-text-ink)" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function NeedInsuranceIllustration({ className = "h-10 w-10" }: IlProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={className}>
      <circle cx="24" cy="24" r="21" fill="var(--color-trust-verified-bg)" />
      <path d="M24 9 L36 14 V24 C36 31.5 30.5 36.5 24 39 C17.5 36.5 12 31.5 12 24 V14 Z" fill="var(--color-primary)" />
      <path d="M24 30 V19 M24 22 Q29 19 29 24 M24 25 Q19 22 19 27" stroke="var(--color-accent)" strokeWidth="2.3" strokeLinecap="round" />
    </svg>
  );
}

export function NeedDairyIllustration({ className = "h-10 w-10" }: IlProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={className}>
      <circle cx="24" cy="24" r="21" fill="var(--color-surface-subtle)" />
      <path d="M17 17 H31 L33 35 H15 Z" fill="var(--color-surface-white)" stroke="var(--color-primary)" strokeWidth="2.2" strokeLinejoin="round" />
      <rect x="19" y="13" width="10" height="4" rx="1.5" fill="var(--color-accent)" />
      <path d="M17 24 H31" stroke="var(--color-water)" strokeWidth="2.5" />
    </svg>
  );
}

export function NeedLandTenantIllustration({ className = "h-10 w-10" }: IlProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={className}>
      <circle cx="24" cy="24" r="21" fill="var(--color-trust-preliminary-bg)" />
      <path d="M10 32 L18 18 H34 L38 32 Z" fill="var(--color-hero-field)" />
      <path d="M15 24 H35 M22 18 L19 32 M28 18 L30 32" stroke="var(--color-surface-white)" strokeWidth="1.6" />
      <circle cx="24" cy="14" r="3.5" fill="var(--color-accent)" />
    </svg>
  );
}

/** Unique artwork per wizard option ID so zero generic repeated icons appear in the eligibility check. */
export function WizardOptionArtwork({ optionId, className = "h-7 w-7" }: { optionId: string; className?: string }) {
  switch (optionId) {
    // Tenure
    case "tenure:OWNER":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <rect x="6" y="4" width="20" height="24" rx="3" fill="var(--color-hero-sky)" stroke="var(--color-primary)" strokeWidth="2" />
          <path d="M11 11 H21 M11 16 H21 M11 21 H16" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round" />
          <circle cx="21" cy="22" r="3.5" fill="var(--color-accent)" />
        </svg>
      );
    case "tenure:JOINT":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <path d="M4 15 L16 6 L28 15 V26 H4 Z" fill="var(--color-surface-subtle)" stroke="var(--color-primary)" strokeWidth="2" />
          <circle cx="12" cy="18" r="2.5" fill="var(--color-primary)" />
          <circle cx="20" cy="18" r="2.5" fill="var(--color-warm)" />
        </svg>
      );
    case "tenure:TENANT":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <path d="M5 17 L11 11 L16 15 L21 11 L27 17 L20 24 L16 21 L12 24 Z" fill="var(--color-accent)" stroke="var(--color-primary)" strokeWidth="1.8" />
        </svg>
      );
    case "tenure:SHARECROPPER":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <circle cx="16" cy="16" r="11" fill="var(--color-surface-subtle)" stroke="var(--color-primary)" strokeWidth="2" />
          <path d="M16 5 V27 M5 16 H27" stroke="var(--color-warm)" strokeWidth="2" />
        </svg>
      );
    case "tenure:LANDLESS_ALLIED":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <path d="M9 14 H23 L25 27 H7 Z" fill="var(--color-surface-white)" stroke="var(--color-primary)" strokeWidth="2" />
          <circle cx="16" cy="9" r="3" fill="var(--color-accent)" />
        </svg>
      );

    // Land size progression
    case "land:NONE":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <circle cx="16" cy="16" r="10" stroke="var(--color-text-muted)" strokeWidth="2" strokeDasharray="4 3" />
          <path d="M10 22 L22 10" stroke="var(--color-warm)" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "land:UP_TO_1_HA":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <rect x="9" y="13" width="14" height="10" rx="2" fill="var(--color-hero-field)" />
        </svg>
      );
    case "land:1_TO_2_HA":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <rect x="6" y="10" width="9" height="14" rx="2" fill="var(--color-hero-field)" />
          <rect x="17" y="10" width="9" height="14" rx="2" fill="var(--color-accent)" />
        </svg>
      );
    case "land:2_TO_5_HA":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <rect x="5" y="7" width="10" height="8" rx="1.5" fill="var(--color-hero-field)" />
          <rect x="17" y="7" width="10" height="8" rx="1.5" fill="var(--color-primary)" />
          <rect x="5" y="17" width="10" height="8" rx="1.5" fill="var(--color-accent)" />
          <rect x="17" y="17" width="10" height="8" rx="1.5" fill="var(--color-hero-field)" />
        </svg>
      );
    case "land:ABOVE_5_HA":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <path d="M4 22 Q16 10 28 22 V27 H4 Z" fill="var(--color-hero-field)" />
          <circle cx="24" cy="9" r="3.5" fill="var(--color-accent)" />
        </svg>
      );

    // Farmer activity & crops/allied
    case "activity:CROP":
    case "crop:paddy":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <path d="M16 28 V8 M16 13 L10 9 M16 13 L22 9 M16 19 L10 15 M16 19 L22 15" stroke="var(--color-accent)" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case "activity:HORTICULTURE":
    case "crop:horticulture":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <rect x="14.5" y="18" width="3" height="9" fill="var(--color-hero-soil)" />
          <circle cx="16" cy="13" r="8" fill="var(--color-hero-field)" />
          <circle cx="13" cy="12" r="2" fill="var(--color-warm)" />
          <circle cx="19" cy="14" r="2" fill="var(--color-accent)" />
        </svg>
      );
    case "activity:DAIRY":
    case "crop:dairy":
      return <NeedDairyIllustration className={className} />;
    case "activity:POULTRY":
    case "crop:poultry":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <ellipse cx="15" cy="18" rx="8" ry="6" fill="var(--color-water)" />
          <path d="M23 18 L28 13 V23 Z" fill="var(--color-water)" />
          <circle cx="11" cy="17" r="1.5" fill="var(--color-surface-white)" />
        </svg>
      );
    case "activity:MIXED":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <circle cx="11" cy="14" r="6" fill="var(--color-hero-field)" />
          <circle cx="21" cy="18" r="6" fill="var(--color-accent)" />
        </svg>
      );
    case "crop:cotton":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <circle cx="16" cy="11" r="5" fill="var(--color-surface-white)" stroke="var(--color-primary)" strokeWidth="2" />
          <circle cx="11" cy="16" r="4.5" fill="var(--color-surface-white)" stroke="var(--color-primary)" strokeWidth="2" />
          <circle cx="21" cy="16" r="4.5" fill="var(--color-surface-white)" stroke="var(--color-primary)" strokeWidth="2" />
          <path d="M16 21 V28" stroke="var(--color-hero-soil)" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case "crop:sugarcane":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <path d="M11 28 V6 M20 28 V8" stroke="var(--color-hero-field)" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M9 14 H13 M9 20 H13 M18 15 H22 M18 21 H22" stroke="var(--color-accent)" strokeWidth="2" />
        </svg>
      );
    case "crop:vegetables":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <circle cx="15" cy="19" r="7" fill="var(--color-warm)" />
          <path d="M15 12 Q18 7 22 9 M15 12 Q12 8 9 10" stroke="var(--color-hero-field)" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case "crop:beekeeping":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <polygon points="16,5 24,10 24,19 16,24 8,19 8,10" fill="var(--color-accent)" stroke="var(--color-hero-soil)" strokeWidth="2" />
          <circle cx="16" cy="14.5" r="2.5" fill="var(--color-hero-soil)" />
        </svg>
      );

    // Bank link
    case "bank:YES":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <path d="M4 12 L16 5 L28 12 H4 Z" fill="var(--color-primary)" />
          <rect x="6" y="14" width="20" height="11" rx="2" fill="var(--color-trust-verified-bg)" stroke="var(--color-trust-verified-border)" strokeWidth="2" />
          <path d="M12 19 L15 22 L21 16" stroke="var(--color-trust-verified-text)" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case "bank:NO":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <rect x="6" y="9" width="20" height="15" rx="2" fill="var(--color-warm-bg)" stroke="var(--color-warm)" strokeWidth="2" />
          <path d="M12 14 L20 20 M20 14 L12 20" stroke="var(--color-warm)" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case "bank:UNSURE":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <circle cx="16" cy="16" r="11" fill="var(--color-trust-estimate-bg)" stroke="var(--color-trust-estimate-border)" strokeWidth="2" />
          <path d="M13 13 C13 10.5 19 10.5 19 13.5 C19 15.5 16 16 16 18.5" stroke="var(--color-trust-estimate-text)" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="16" cy="22" r="1.4" fill="var(--color-trust-estimate-text)" />
        </svg>
      );

    // SHG
    case "shg:YES":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <circle cx="11" cy="13" r="4" fill="var(--color-primary)" />
          <circle cx="21" cy="13" r="4" fill="var(--color-accent)" />
          <circle cx="16" cy="21" r="4" fill="var(--color-warm)" />
        </svg>
      );
    case "shg:NO":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <circle cx="16" cy="12" r="4.5" stroke="var(--color-text-muted)" strokeWidth="2" />
          <path d="M9 26 C9 21 23 21 23 26" stroke="var(--color-text-muted)" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "shg:UNSURE":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <circle cx="16" cy="16" r="10" stroke="var(--color-primary)" strokeWidth="2" />
          <circle cx="16" cy="16" r="3" fill="var(--color-accent)" />
        </svg>
      );

    // Age stages (Youngest -> Senior)
    case "age:UNDER_18":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <path d="M16 26 V15 M16 17 Q11 11 8 15 Q12 19 16 17 Z M16 16 Q21 10 24 14 Q20 18 16 16 Z" fill="var(--color-hero-field)" stroke="var(--color-hero-field)" strokeWidth="1.5" />
        </svg>
      );
    case "age:18_TO_40":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <rect x="14.5" y="17" width="3" height="9" fill="var(--color-hero-soil)" />
          <circle cx="16" cy="12" r="7" fill="var(--color-primary)" />
        </svg>
      );
    case "age:41_TO_60":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <rect x="14" y="18" width="4" height="8" fill="var(--color-hero-soil)" />
          <circle cx="12" cy="13" r="5" fill="var(--color-hero-field)" />
          <circle cx="20" cy="13" r="5" fill="var(--color-hero-field)" />
          <circle cx="16" cy="9" r="5.5" fill="var(--color-primary)" />
        </svg>
      );
    case "age:ABOVE_60":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <rect x="14" y="17" width="4" height="10" fill="var(--color-hero-soil)" />
          <path d="M5 17 Q16 3 27 17 Z" fill="var(--color-accent)" />
        </svg>
      );

    // Income stages
    case "income:BELOW_1L":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <rect x="11" y="18" width="10" height="8" rx="2" fill="var(--color-accent)" />
        </svg>
      );
    case "income:1L_TO_3L":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <rect x="7" y="19" width="8" height="7" rx="1.5" fill="var(--color-accent)" />
          <rect x="17" y="14" width="8" height="12" rx="1.5" fill="var(--color-primary)" />
        </svg>
      );
    case "income:3L_TO_8L":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <rect x="5" y="20" width="6" height="6" rx="1" fill="var(--color-accent)" />
          <rect x="13" y="15" width="6" height="11" rx="1" fill="var(--color-primary)" />
          <rect x="21" y="10" width="6" height="16" rx="1" fill="var(--color-hero-field)" />
        </svg>
      );
    case "income:ABOVE_8L":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <rect x="4" y="20" width="5" height="6" rx="1" fill="var(--color-accent)" />
          <rect x="11" y="16" width="5" height="10" rx="1" fill="var(--color-primary)" />
          <rect x="18" y="11" width="5" height="15" rx="1" fill="var(--color-hero-field)" />
          <rect x="25" y="7" width="4" height="19" rx="1" fill="var(--color-warm)" />
        </svg>
      );

    // Gender & Category & District distinct small art
    case "gender:FEMALE":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <circle cx="16" cy="11" r="4.5" fill="var(--color-warm)" />
          <path d="M10 26 L16 17 L22 26 Z" fill="var(--color-warm)" />
        </svg>
      );
    case "gender:MALE":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <circle cx="16" cy="11" r="4.5" fill="var(--color-primary)" />
          <rect x="11" y="17" width="10" height="9" rx="3" fill="var(--color-primary)" />
        </svg>
      );
    case "gender:OTHER":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <polygon points="16,5 26,16 16,27 6,16" fill="var(--color-accent)" />
        </svg>
      );
    default:
      if (optionId.startsWith("district:")) {
        return (
          <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
            <path d="M16 4 C10.5 4 7 8 7 13 C7 19.5 16 28 16 28 C16 28 25 19.5 25 13 C25 8 21.5 4 16 4 Z" fill="var(--color-surface-subtle)" stroke="var(--color-primary)" strokeWidth="2" />
            <circle cx="16" cy="13" r="3" fill="var(--color-warm)" />
          </svg>
        );
      }
      if (optionId.startsWith("cat:")) {
        const tag = optionId.slice(4);
        const palette =
          tag === "SC"
            ? "var(--color-trust-preliminary-border)"
            : tag === "ST"
              ? "var(--color-hero-field)"
              : tag === "OBC"
                ? "var(--color-accent)"
                : tag === "GENERAL"
                  ? "var(--color-primary)"
                  : "var(--color-warm)";
        return (
          <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
            <rect x="5" y="7" width="22" height="18" rx="4" fill={palette} opacity="0.2" stroke={palette} strokeWidth="2" />
            <circle cx="12" cy="16" r="3" fill={palette} />
            <path d="M18 14 H23 M18 18 H22" stroke={palette} strokeWidth="2" strokeLinecap="round" />
          </svg>
        );
      }
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <circle cx="16" cy="16" r="10" fill="var(--color-primary)" opacity="0.2" stroke="var(--color-primary)" strokeWidth="2" />
          <circle cx="16" cy="16" r="4" fill="var(--color-primary)" />
        </svg>
      );
  }
}
