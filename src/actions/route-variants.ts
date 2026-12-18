'use server';

import { db } from '@/prisma/db';
import { addLine } from './lines';

export async function getVariantsForLine(line: Line): Promise<RouteVariant[]> {

}

export async function getNextVariantId(): Promise<number> {
    const lastVariant = await db.orm.public.RouteVariant.orderBy((u) => u.id.desc()).first();
    return (lastVariant?.id ?? -1) + 1;
}

export async function createRouteVariant(variant: RouteVariant, routeStops: RouteStop[], line: Line): Promise<void> {
    const lineFromDb: Line[] = await db.orm.public.Line.where({ id: line.id }).all();
    if(lineFromDb.length == 0)
        await addLine(line);

    await db.orm.public.RouteVariant.create({
        id: variant.id,
        direction: variant.direction,
        name: variant.name,
        scheduleType: variant.scheduleType,
        path: variant.path,
        lineId: line.id,
        stops: (s) =>
            s.create(routeStops.map((routeStop) => ({
                sequence: routeStop.sequence,
                fraction: routeStop.fraction,
                stopId: routeStop.stopId
            })))
    });
}