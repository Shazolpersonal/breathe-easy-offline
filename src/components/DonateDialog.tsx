import { useState } from "react";
import { HeartHandshake, Copy, Check } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { BKASH_NUMBER, NAGAD_NUMBER, copyDonationNumber } from "@/lib/donate";
import { toast } from "sonner";

interface DonateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function DonateDialog({ open, onOpenChange }: DonateDialogProps) {
  const { t, language } = useLanguage();
  const isBn = language === "bn";
  const symbol = isBn ? "৳" : "৳";
  const presets = [100, 200, 500, 1000];
  const [copied, setCopied] = useState<string | null>(null);

  const handleCopy = async (number: string, which: string) => {
    const ok = await copyDonationNumber(number);
    if (ok) {
      setCopied(which);
      toast.success(t("donate.thanks"));
    } else {
      toast.error(t("donate.unavailable"));
    }
  };

  const handleClose = (val: boolean) => {
    if (!val) setCopied(null);
    onOpenChange(val);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <HeartHandshake className="h-5 w-5 text-[#C9A227]" />
            {t("donate.title")}
          </DialogTitle>
          <DialogDescription>{t("donate.subtitle")}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <p className="mb-2 text-[11px] text-muted-foreground">{t("donate.amountHint")}</p>
            <div className="grid grid-cols-4 gap-2">
              {presets.map((p) => (
                <span
                  key={p}
                  className="rounded-md border border-border bg-card px-2 py-1.5 text-center text-sm font-medium text-foreground"
                >
                  {symbol}{p}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[#C9A227]/40 bg-[#0B3D2E] p-4 text-center">
            <p className="text-[11px] text-[#F5EEDD]/70">{t("donate.accountName")}</p>
            <p className="mt-1 text-lg font-bold tracking-wide text-[#F5EEDD]" dir="ltr">
              {BKASH_NUMBER}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button className="gap-2" onClick={() => handleCopy(BKASH_NUMBER, "bkash")}>
              {copied === "bkash" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {t("donate.copyBkash")}
            </Button>
            <Button variant="outline" className="gap-2" onClick={() => handleCopy(NAGAD_NUMBER, "nagad")}>
              {copied === "nagad" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {t("donate.copyNagad")}
            </Button>
          </div>

          <p className="text-center text-[11px] leading-relaxed text-muted-foreground">
            {t("donate.secure")}
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
