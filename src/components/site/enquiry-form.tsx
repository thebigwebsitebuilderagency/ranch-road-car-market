import { CheckCircle2 } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";

import { Field } from "@/components/site/field";
import { WhatsAppIcon } from "@/components/site/whatsapp-icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { contactSchema, submitEnquiry, type EnquiryKind } from "@/lib/enquiries";
import { whatsappLink } from "@/lib/site";

type Props = {
  kind: EnquiryKind;
  idPrefix: string;
  submitLabel: string;
  messageLabel?: string;
  messagePlaceholder?: string;
  defaultMessage?: string;
  carId?: string;
  carLabel?: string;
  /** Text for the optional follow-up WhatsApp message. */
  whatsappIntro: string;
  extraFields?: ReactNode;
  getDetails?: () => Record<string, string | number>;
};

export function EnquiryForm(props: Props) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState(props.defaultMessage ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [sentMessage, setSentMessage] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const parsed = contactSchema.safeParse({ name, phone, message });
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) next[String(issue.path[0])] = issue.message;
      setErrors(next);
      return;
    }
    setErrors({});
    setSending(true);
    try {
      const details = props.getDetails?.() ?? {};
      await submitEnquiry({
        kind: props.kind,
        name: parsed.data.name,
        phone: parsed.data.phone,
        ...(parsed.data.message ? { message: parsed.data.message } : {}),
        ...(props.carId ? { carId: props.carId } : {}),
        ...(props.carLabel ? { carLabel: props.carLabel } : {}),
        details,
      });
      const detailText = Object.entries(details)
        .map(([k, v]) => `${k}: ${v}`)
        .join("\n");
      setSentMessage(
        [props.whatsappIntro, props.carLabel ? `Car: ${props.carLabel}` : "", detailText, parsed.data.message ?? "", `— ${parsed.data.name}, ${parsed.data.phone}`]
          .filter(Boolean)
          .join("\n"),
      );
      toast.success("Request received! Our team will call you shortly.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSending(false);
    }
  }

  if (sentMessage) {
    return (
      <div className="rounded-xl border border-border bg-card p-6 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-primary" />
        <p className="mt-3 font-display text-2xl font-extrabold uppercase">Thank you, {name.split(" ")[0]}!</p>
        <p className="mt-1 text-muted-foreground">We've got your request and will call you on {phone} soon.</p>
        <Button asChild className="mt-5 bg-whatsapp text-whatsapp-foreground hover:bg-whatsapp/90">
          <a href={whatsappLink(sentMessage)} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon /> Also send on WhatsApp
          </a>
        </Button>
      </div>
    );
  }

  const p = props.idPrefix;
  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      {props.extraFields}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name" htmlFor={`${p}-name`} error={errors["name"]}>
          <Input id={`${p}-name`} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
        </Field>
        <Field label="Mobile number" htmlFor={`${p}-phone`} error={errors["phone"]}>
          <Input
            id={`${p}-phone`}
            type="tel"
            inputMode="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="98765 43210"
            autoComplete="tel"
          />
        </Field>
      </div>
      <Field label={props.messageLabel ?? "Message (optional)"} htmlFor={`${p}-message`} error={errors["message"]}>
        <Textarea
          id={`${p}-message`}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={3}
          placeholder={props.messagePlaceholder}
        />
      </Field>
      <Button type="submit" size="lg" className="w-full" disabled={sending}>
        {sending ? "Sending…" : props.submitLabel}
      </Button>
    </form>
  );
}
