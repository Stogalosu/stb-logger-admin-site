'use server';

import { point } from '@prisma/orm-extension-postgis/geojson';
import { replaceAllStops } from "@/actions/stops";
import { revalidatePath } from "next/cache";

interface InputStop {
    id: number;
    name: string;
    description: string,
    latitude: number;
    longitude: number;
    underground: number;
}

export async function replaceStops(formData: FormData): Promise<{ error: any }> {
    const file = formData.get("replace") as File;
    let inputStops: InputStop[] = [];
    try{
        inputStops = JSON.parse(await file.text()) as InputStop[];
    } catch(e) {
        return { error: e };
    }

    const stops: Stop[] = inputStops.map((inputStop) => ({
        id: inputStop.id,
        name: inputStop.name,
        description: inputStop.description != '' ? inputStop.description : null,
        location: point(inputStop.latitude, inputStop.longitude, 4326),
        underground: inputStop.underground ? true : false
    }));

    await replaceAllStops(stops);
    revalidatePath('/manage-stops');

    return { error: null };
}