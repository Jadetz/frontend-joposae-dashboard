import mascotApologizing from "../assets/mascot/mascot-apologizing.svg";
import mascotPocketWatch from "../assets/mascot/mascot-pocket-watch.svg";
import mascotWaving from "../assets/mascot/mascot-waving.svg";
import BrandMark from "./BrandMark.jsx";
import { FeatureCards } from "./LoginFeatures.jsx";

// One pose and one speech bubble for each mood of the login card.
const MASCOTS = {
  waving: {
    image: mascotWaving,
    message: "Sugeng rawuh! Monggo, silakan masuk.",
  },
  apologizing: {
    image: mascotApologizing,
    message: "Nyuwun sewu, coba akun yang lain nggih.",
  },
  pocketWatch: {
    image: mascotPocketWatch,
    message: "Wah, sesinya sudah habis. Monggo masuk lagi.",
  },
};

// Amber area with Mas Jopo (MD/login-tablet.md).
// Phone: a header above the white sheet. Portrait tablet (md): full width above the card, text and
// Mas Jopo side by side. Landscape tablet (lg): the left part, the title across the top, small cards
// beside Mas Jopo below it. Desktop (xl): the left half.
function LoginPanel({ mood }) {
  const mascot = MASCOTS[mood];

  return (
    <section
      aria-label="Tentang dashboard"
      className="mx-auto flex w-full max-w-120 flex-col gap-3 px-5 pt-5 pb-6 text-navy md:mx-0 md:max-w-none md:flex-auto md:gap-7 md:bg-brand md:px-11 md:pt-10 md:pb-28 lg:min-w-0 lg:flex-1 lg:justify-between lg:gap-6 lg:overflow-hidden lg:border-r lg:border-navy/8 lg:px-9 lg:pt-9 lg:pb-8 xl:grow xl:basis-140 xl:gap-8 xl:px-13 xl:pt-12 xl:pb-10"
    >
      <BrandMark />

      {/* lg: a grid, and the text column becomes "contents", so its title can span both columns
          while the cards sit in the first column next to Mas Jopo. */}
      <div className="flex items-center gap-6 md:my-auto lg:my-0 lg:grid lg:grid-cols-[minmax(0,1fr)_14rem] lg:gap-x-5 lg:gap-y-0 xl:flex xl:gap-6">
        <div className="hidden min-w-0 flex-1 flex-col md:flex lg:contents xl:flex">
          <span className="text-xs font-bold tracking-widest text-on-brand-muted uppercase lg:col-span-2">
            Khusus admin terdaftar
          </span>
          <h2 className="mt-3 text-[34px] leading-[1.12] font-extrabold tracking-tight lg:col-span-2 lg:text-[38px] xl:text-4xl xl:leading-tight">
            Dashboard pemantau chatbot JopoSae.
          </h2>
          <FeatureCards className="lg:col-start-1 lg:row-start-3 lg:mt-5.5" />
        </div>

        <div className="flex flex-1 items-start justify-center gap-1 md:flex-none md:basis-[210px] md:flex-col-reverse md:items-center md:gap-3 lg:col-start-2 lg:row-start-3 lg:mt-5.5 lg:basis-auto xl:mt-0">
          <div className="relative w-35 shrink-0 md:w-[210px] lg:w-56 xl:w-57.5">
            <span
              aria-hidden="true"
              className="absolute bottom-5.5 left-1 size-33 rounded-full bg-white/32 ring-1 ring-white/50 ring-inset md:bottom-7 md:left-0 md:size-[210px] lg:bottom-7.5 lg:size-56 xl:bottom-8 xl:size-57.5"
            />
            <img src={mascot.image} alt="" className="relative w-full" />
          </div>
          <p className="relative mt-7.5 max-w-42.5 rounded-xl border border-line bg-card px-3.5 py-2.5 text-sm leading-snug font-bold text-heading shadow-card md:mt-0 md:max-w-[210px] lg:max-w-55">
            {mascot.message}
            <span
              aria-hidden="true"
              className="absolute top-4.5 -left-1.75 size-3 rotate-45 border-b border-l border-line bg-card md:top-auto md:-bottom-1.75 md:left-1/2 md:-ml-1.5 md:border-r md:border-l-0"
            />
          </p>
        </div>
      </div>

      {/* Portrait tablets put this line under the card instead (LoginPage). */}
      <p className="hidden text-xs font-medium text-on-brand-muted lg:block">
        Semua jam di dashboard memakai WIB.
      </p>
    </section>
  );
}

export default LoginPanel;
