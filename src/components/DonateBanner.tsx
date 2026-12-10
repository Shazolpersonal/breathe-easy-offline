import { useState } from "react";
import { HeartHandshake } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import DonateDialog from "@/components/DonateDialog";

/**
 * Calm sadaqah banner in brand colours (deep green + gold).
 * Optional, no pressure; shown once on Home and in Settings.
 */
export default function DonateBanner() {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);

  return (
    <>
      <section
        className="mb-6 overflow-hidden rounded-2xl border border-[#C9A227]/40 p-5"
        style={{
          background:
            "linear-gradient(135deg, #0B3D2E 0%, #0e4a38 60%, #123f2e 100%)",
        }}
      >
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#C9A227]/20">
            <HeartHandshake className="h-5 w-5 text-[#E4C766]" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-semibold text-[#F5EEDD]">
              {t("donate.bannerTitle")}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#F5EEDD]/80">
              {t("donate.bannerText")}
            </p>
            <button
              onClick={() => setOpen(true)}
              className="mt-3 rounded-full bg-[#C9A227] px-4 py-1.5 text-xs font-semibold text-[#0B3D2E] transition-colors hover:bg-[#E4C766] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E4C766] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B3D2E]"
            >
              {t("donate.bannerButton")}
            </button>
          </div>
        </div>
      </section>
      <DonateDialog open={open} onOpenChange={setOpen} />
    </>
  );
}
