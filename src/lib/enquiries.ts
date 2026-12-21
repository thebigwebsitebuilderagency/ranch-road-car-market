import { z } from "zod";

import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";

export const ENQUIRY_KINDS = {
  test_drive: "Test drive",
  car_enquiry: "Car enquiry",
  sell_car: "Sell car",
  loan: "Car loan",
  contact: "General",
} as const;

export type EnquiryKind = keyof typeof ENQUIRY_KINDS;

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d][\d\s-]{8,18}$/, "Enter a valid 10-digit mobile number"),
  message: z.string().trim().max(2000).optional(),
});

export type EnquiryInput = {
  kind: EnquiryKind;
  name: string;
  phone: string;
  message?: string;
  carId?: string;
  carLabel?: string;
  details?: Record<string, string | number>;
};

export async function submitEnquiry(input: EnquiryInput): Promise<void> {
  const { error } = await supabase.from("enquiries").insert({
    kind: input.kind,
    name: input.name.trim(),
    phone: input.phone.trim(),
    message: input.message?.trim() ?? "",
    car_id: input.carId ?? null,
    car_label: input.carLabel ?? "",
    details: (input.details ?? {}) as Exclude<Json, null>,
  });
  if (error) throw new Error("We couldn't send your request. Please call or WhatsApp us instead.");
}
