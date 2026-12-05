import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import type { SessionUser } from "@/lib/types";
import type { Prisma } from "@prisma/client";

export function seesAllWounds(user: SessionUser) {
  return can(user, "wounds.read.all");
}

export function canWriteAllWounds(user: SessionUser) {
  return can(user, "wounds.write.all");
}

export function canWriteWounds(user: SessionUser) {
  return can(user, "wounds.write.own") || can(user, "wounds.write.all");
}

export function canReadWounds(user: SessionUser) {
  return can(user, "wounds.read.own") || can(user, "wounds.read.all");
}

export function woundWhere(user: SessionUser): Prisma.WoundWhereInput {
  return seesAllWounds(user) ? {} : { userId: user.id };
}

export function canEditWound(user: SessionUser, ownerId: string) {
  if (canWriteAllWounds(user)) return true;
  return can(user, "wounds.write.own") && user.id === ownerId;
}

export function canViewWound(user: SessionUser, ownerId: string) {
  if (seesAllWounds(user)) return true;
  return can(user, "wounds.read.own") && user.id === ownerId;
}

export function seesAllMeasures(user: SessionUser) {
  return can(user, "measures.read.all");
}

export function canWriteAllMeasures(user: SessionUser) {
  return can(user, "measures.write.all");
}

export function canWriteMeasures(user: SessionUser) {
  return can(user, "measures.write.own") || can(user, "measures.write.all");
}

export function canReadMeasures(user: SessionUser) {
  return can(user, "measures.read.own") || can(user, "measures.read.all");
}

export function measureWhere(user: SessionUser): Prisma.MeasureWhereInput {
  return seesAllMeasures(user) ? {} : { userId: user.id };
}

export function canEditMeasure(user: SessionUser, ownerId: string) {
  if (canWriteAllMeasures(user)) return true;
  return can(user, "measures.write.own") && user.id === ownerId;
}

export function canViewMeasure(user: SessionUser, ownerId: string) {
  if (seesAllMeasures(user)) return true;
  return can(user, "measures.read.own") && user.id === ownerId;
}

export async function resolveOwnerId(actor: SessionUser, requested: string) {
  if (!canWriteAllWounds(actor) && !canWriteAllMeasures(actor)) return actor.id;
  const id = requested || actor.id;
  const owner = await prisma.user.findFirst({ where: { id, active: true } });
  return owner?.id ?? null;
}

export async function activePeople() {
  return prisma.user.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, email: true },
  });
}
