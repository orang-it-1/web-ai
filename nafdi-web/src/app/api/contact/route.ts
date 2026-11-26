import { NextResponse } from "next/server";
import { z } from "zod";

const contactSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  company: z.string().max(120).optional().default(""),
  topic: z.enum(["consulting", "closingai", "partnership"]).default("consulting"),
  message: z.string().min(10).max(2000),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = contactSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check your inquiry fields.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    // In production: dispatch via Resend or insert into corporate inquiries store.
    console.info("[NAFDI_CONTACT_INQUIRY]", {
      topic: parsed.data.topic,
      company: parsed.data.company,
      receivedAt: new Date().toISOString(),
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }
}
