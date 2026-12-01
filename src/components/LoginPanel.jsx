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

// Amber area with Mas Jopo. Phone: a header above the white sheet. Desktop (xl): the left half.
function LoginPanel({ mood }) {
  const mascot = MASCOTS[mood];

  return (
    <section
      aria-label="Tentang dashboard"
      className="mx-auto flex w-full max-w-120 flex-col gap-3 px-5 pt-5 pb-6 text-navy md:max-w-none md:gap-6 md:px-12 md:pt-8 md:pb-10 lg:landscape:mx-0 lg:landscape:max-w-none lg:landscape:grow lg:landscape:basis-140 lg:landscape:justify-between lg:landscape:gap-8 lg:landscape:overflow-hidden lg:landscape:border-r lg:landscape:border-navy/8 lg:landscape:bg-brand lg:landscape:px-10 xl:landscape:px-13 lg:landscape:pt-12 lg:landscape:pb-10"
    >
      <BrandMark />

      <div className="flex items-center gap-6">
        <div className="hidden min-w-0 flex-1 flex-col lg:landscape:flex">
          <span className="text-xs font-bold tracking-widest text-on-brand-muted uppercase">
            Khusus admin terdaftar
          </span>
          <h2 className="mt-3 text-3xl leading-tight font-extrabold tracking-tight xl:landscape:text-4xl">
            Dashboard pemantau chatbot JopoSae.
          </h2>
          <FeatureCards />
        </div>

        <div className="flex flex-1 items-start justify-center gap-1 lg:landscape:flex-none lg:landscape:flex-col-reverse lg:landscape:items-center lg:landscape:gap-3">
          <div className="relative w-35 shrink-0 md:w-60 lg:landscape:w-57.5">
            <span
              aria-hidden="true"
              className="absolute bottom-5.5 left-1 size-33 rounded-full bg-white/32 ring-1 ring-white/50 ring-inset md:bottom-9 md:left-1.5 md:size-56.5 lg:landscape:bottom-8 lg:landscape:left-0 lg:landscape:size-57.5"
            />
            <img src={mascot.image} alt="" className="relative w-full" />
          </div>
          <p className="relative mt-7.5 max-w-42.5 rounded-xl border border-line bg-card px-3.5 py-2.5 text-sm leading-snug font-bold text-heading shadow-card md:mt-14 md:max-w-70 md:rounded-2xl md:px-5 md:py-4 md:text-xl lg:landscape:mt-0 lg:landscape:max-w-55 lg:landscape:rounded-xl lg:landscape:px-3.5 lg:landscape:py-2.5 lg:landscape:text-sm">
            {mascot.message}
            <span
              aria-hidden="true"
              className="absolute top-4.5 -left-1.75 size-3 rotate-45 border-b border-l border-line bg-card md:top-7 lg:landscape:top-auto lg:landscape:-bottom-1.75 lg:landscape:left-1/2 lg:landscape:-ml-1.5 lg:landscape:border-r lg:landscape:border-l-0"
            />
          </p>
        </div>
      </div>

      <p className="hidden text-xs font-medium text-on-brand-muted lg:landscape:block">
        Semua jam di dashboard memakai WIB.
      </p>
    </section>
  );
}

export default LoginPanel;
