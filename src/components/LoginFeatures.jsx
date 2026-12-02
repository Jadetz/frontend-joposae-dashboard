import { LOGIN_FEATURES } from "../lib/loginFeatures.js";

// From tablets up: white cards in a zigzag (left, right, left).
// Landscape tablets (lg) use a smaller card (login-tablet-mendatar.png); portrait tablets (md) and
// desktop (xl) use the full size. className places the list in the panel's layout.
export function FeatureCards({ className = "" }) {
  return (
    <ul
      className={`mt-7 flex flex-col gap-3.5 md:mt-6 md:gap-3 lg:gap-2.5 xl:mt-7 xl:gap-3.5 ${className}`}
    >
      {LOGIN_FEATURES.map((feature, index) => (
        <li
          key={feature.title}
          className={`flex w-full max-w-83 items-center gap-3.5 rounded-xl border border-line border-b-line-strong bg-card py-2.5 pr-3.5 pl-3 shadow-card lg:max-w-72 lg:gap-3 lg:py-[9px] lg:pr-3 lg:pl-2.5 xl:max-w-83 xl:gap-3.5 xl:py-2.5 xl:pr-3.5 xl:pl-3 ${
            index % 2 === 1 ? "self-end" : "self-start"
          }`}
        >
          <img
            src={feature.icon}
            alt=""
            className="w-15.75 shrink-0 md:w-14 lg:w-11 xl:w-15.75"
          />
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="text-sm font-bold text-heading lg:text-[13.5px] xl:text-sm">
              {feature.title}
            </span>
            <span className="text-xs leading-snug text-muted md:text-[13px] lg:text-xs">
              {feature.description}
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}

// Phone: three small tiles in one row.
export function FeatureTiles() {
  return (
    <ul aria-label="Isi dashboard" className="grid grid-cols-3 gap-2 md:hidden">
      {LOGIN_FEATURES.map((feature) => (
        <li
          key={feature.title}
          className="flex flex-col items-center gap-2 rounded-xl border border-warning-line bg-warning-banner px-1.5 py-3 text-center"
        >
          <img src={feature.icon} alt="" className="w-11.25" />
          <span className="text-xs leading-snug font-bold text-heading">
            {feature.shortLabel}
          </span>
        </li>
      ))}
    </ul>
  );
}
