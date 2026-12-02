'use client';

import { Card, CardContent } from "@/components/ui/card";
import MapProvider from "@/lib/mapbox/provider";
import { useMap } from "@/context/map-context";
import { useRef } from "react";

function StopLayer() {
    const mapContext = useMap();
    const map = mapContext.map;

    map.on("load", () => {
        // add stops
    });
}

export default function StopsMap() {
    const mapContainerRef = useRef<HTMLDivElement | null>(null);

    return (
        <Card className="h-[60%] w-[80%] rounded-4xl">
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