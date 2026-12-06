'use server';

import { db } from '@/prisma/db';

export async function getVariantsForLine(line: Line): Promise<RouteVariant[]> {

}

export async function getNextVariantId(): Promise<number> {
    const lastVariant = await db.orm.public.RouteVariant.orderBy((u) => u.id.desc()).first();
    return (lastVariant?.id ?? -1) + 1;
}

export async function createRouteVariant(variant: RouteVariant, line: Line): Promise<void> {

}