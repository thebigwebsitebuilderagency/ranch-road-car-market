import { SITE, whatsappLink } from "@/lib/site";
import { WhatsAppIcon } from "./whatsapp-icon";

export function WhatsAppFab() {
  return (
    <a
      href={whatsappLink(`Hi ${SITE.name}, I'd like to know more about your cars.`)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-5 right-5 z-50 grid h-14 w-14 place-items-center rounded-full bg-whatsapp text-whatsapp-foreground shadow-lift transition-transform hover:scale-105"
    >
      <WhatsAppIcon className="h-7 w-7" />
    </a>
  );
}
