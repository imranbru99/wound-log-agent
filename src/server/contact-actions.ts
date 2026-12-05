"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import type { FormState } from "@/lib/types";
import { cleanEmail, cleanText, validEmail } from "@/lib/validators";
import { getSessionUser } from "@/server/session";

export async function sendMessage(_prev: FormState, formData: FormData): Promise<FormState> {
  const name = cleanText(formData.get("name"), 80);
  const email = cleanEmail(formData.get("email"));
  const subject = cleanText(formData.get("subject"), 140);
  const message = cleanText(formData.get("message"), 4000);
  if (name.length < 2) return { error: "Enter your name." };
  if (!validEmail(email)) return { error: "Enter a valid email so a reply can reach you." };
  if (subject.length < 3) return { error: "Add a short subject." };
  if (message.length < 10) return { error: "Write a message of at least a sentence." };

  const session = await getSessionUser();
  await prisma.contactMessage.create({
    data: { name, email, subject, message, userId: session?.id },
  });
  if (session) await writeAudit(session.id, "message.create", "ContactMessage", null, subject);
  revalidatePath("/admin/contacts");
  redirect("/contact?saved=1");
}
