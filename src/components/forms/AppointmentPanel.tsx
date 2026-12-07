import { MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { CONTACT } from "@/lib/constants";
import { getBookingOptions } from "@/lib/queries";
import { telHref, whatsappHref } from "@/lib/utils";
import { LazyAppointmentForm } from "./LazyAppointmentForm";

/** The hero's booking card. */
export async function AppointmentPanel() {
  const options = await getBookingOptions();

  return (
    <div className="rounded-xl border border-line bg-white p-6 shadow-float">
      <h2 className="text-[22px] leading-tight">Book an Appointment</h2>
      <p className="mt-1.5 mb-4 text-small text-muted">
        Request a visit — our team will call to confirm.
      </p>
      <LazyAppointmentForm variant="panel" options={options} />
      <ContactButtons />
    </div>
  );
}

/** For people who'd rather not fill in a form. */
export function ContactButtons() {
  return (
    <>
      <p className="mt-3.5 flex items-center gap-3 text-[12.5px] text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
        or reach us directly
      </p>
      <div className="mt-2.5 grid grid-cols-2 gap-2">
        <Button
          variant="outline"
          size="sm"
          icon={Phone}
          href={telHref(CONTACT.phone)}
          className="border-line text-navy-900 [&>svg]:text-primary-500"
        >
          Call
        </Button>
        <Button
          variant="outline"
          size="sm"
          icon={MessageCircle}
          href={whatsappHref(CONTACT.whatsapp)}
          className="border-line text-navy-900 [&>svg]:text-whatsapp"
        >
          WhatsApp
        </Button>
      </div>
    </>
  );
}
