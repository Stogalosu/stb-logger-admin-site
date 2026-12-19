'use server';

import { db } from '@/prisma/db';
import { addLine } from './lines';

export async function getVariantsForLine(line: Line): Promise<RouteVariant[]> {
    return await db.orm.public.RouteVariant.where({ lineId: line.id }).all() as RouteVariant[];
}

export async function getVariantStops(variant: RouteVariant): Promise<{ routeStop: RouteStop, stop: Stop }[]> {
    const routeStops: RouteStop[] = await db.orm.public.RouteStop
        .where({ variantId: variant.id })
        .orderBy((s) => s.sequence.asc())
        .all();

    const result = await Promise.all(
        routeStops.map(async (routeStop) => ({
            routeStop,
            stop: (await db.orm.public.Stop.where({ id: routeStop.stopId }).all())[0] as Stop
        }))
    );

    return await result;
}

export async function getLineData(line: Line): Promise<LineData> {
    const variants = await getVariantsForLine(line);

    const result = {
        line,
        variants: await Promise.all(
            variants.map(async (variant) => ({
                data: variant,
                stops: await getVariantStops(variant),
            }))
        ),
    };

    return result;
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