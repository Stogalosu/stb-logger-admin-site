'use client';

import { useNewLineContext } from "../../_context/new-line-context";
import { Card, CardContent } from "@/components/ui/card";
import MapProvider from "@/lib/mapbox/provider";
import { useRef } from "react";

export default function AddStopsMap({ outbound }: { outbound: boolean }) {
    const context = useNewLineContext();
    const mapContainerRef = useRef<HTMLDivElement | null>(null);

    return (
        <Card className="h-[80%] w-[90%] md:w-[80%] rounded-4xl">
            <CardContent className="h-full">
                <div
                    id="map-container"
                    ref={mapContainerRef}
                    className="h-full w-full rounded-2xl"
                />
                <MapProvider
                    mapContainerRef={mapContainerRef}
                    initialViewState={{
                        longitude: 26.102527,
                        latitude: 44.435511,
                        zoom: 10,
                    }}
                />
            </CardContent>
        </Card>
    );
}