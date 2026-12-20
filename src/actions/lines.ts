'use server';

import { unstable_cache } from 'next/cache';
import { db } from '@/prisma/db';

const getLinesCache = (lastUpdatedTime: number) =>
    unstable_cache(
        async () => {
            return await db.orm.public.Line.all() as Line[];
        },
        ['lines-cache', String(lastUpdatedTime)],
        { tags: ['lines'] }
    )();

export async function getLines() {
    const timeNow = Date.now();
    let lastUpdatedMeta = await db.orm.public.Metadata.where({ key: 'lines_last_updated' }).first();
    if(lastUpdatedMeta == null) {
        await db.orm.public.Metadata.create({
            key: 'lines_last_updated',
            value: 'success'
        });
        lastUpdatedMeta = await db.orm.public.Metadata.where({ key: 'lines_last_updated' }).first();
    }
    const lastUpdatedTime = Math.floor((lastUpdatedMeta?.updatedAt.getTime() ?? timeNow) / 1000);

    return await getLinesCache(lastUpdatedTime);
}

export async function addLine(line: Line) {
    await db.orm.public.Line.create({
        id: line.id,
        name: line.name,
        type: line.type
    });

    await db.orm.public.Metadata.upsert({
        create: { key: 'lines_last_updated', value: 'success' },
        update: { value: 'success' },
        conflictOn: { key: 'lines_last_updated' }
    });
}