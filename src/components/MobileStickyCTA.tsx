import { track, whatsappUrl } from "@/lib/track";
import { useAuditCTA } from "./AuditCTA";
import { NEW_SERVICE_PAGES } from "@/config/launch";

const WA_TEXT = "Hi HastagCreator, I'd like to know more about your video production and Meta Ads services.";

/** Persistent bottom bar on mobile: left side opens the ₹99 strategy-session questionnaire, right side opens WhatsApp. */
export default function MobileStickyCTA() {
  const goToAudit = useAuditCTA();

  return (
    <div
      className="fixed bottom-0 inset-x-0 z-50 md:hidden bg-background/95 backdrop-blur-xl border-t border-border shadow-[0_-8px_30px_rgba(0,0,0,0.08)]"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="flex items-center gap-3 px-4 py-3">
        <button
          type="button"
          onClick={() => goToAudit("mobile_sticky_bar")}
          className="flex-1 min-w-0 text-left min-h-[48px] flex flex-col justify-center"
        >
          <span className="text-[11px] font-black uppercase tracking-wider text-primary leading-tight">
            {NEW_SERVICE_PAGES ? "Book strategy session · ₹99" : "Get your free video strategy"}
          </span>
          <span className="text-[11px] text-muted-foreground leading-tight mt-0.5 truncate">
            {NEW_SERVICE_PAGES ? "Reserve your slot · 60-second form" : "5 quick fields · No obligation"}
          </span>
        </button>
        <a
          href={whatsappUrl(WA_TEXT)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track("WhatsApp_Click", { cta_location: "mobile_sticky_bar" })}
          className="shrink-0 inline-flex items-center gap-2 bg-[#25D366] text-white text-xs font-black uppercase tracking-wide px-4 min-h-[48px] rounded-full shadow-lg shadow-[#25D366]/30"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4" aria-hidden="true">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.82 9.82 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.88 11.88 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.82 11.82 0 0 0-3.48-8.413Z" />
          </svg>
          WhatsApp Us →
        </a>
      </div>
    </div>
  );
}
