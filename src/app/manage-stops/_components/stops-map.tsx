'use client';

import { Card, CardContent } from "@/components/ui/card";
import MapProvider from "@/lib/mapbox/provider";
import { useMap } from "@/context/map-context";
import { useRef, useEffect } from "react";
import getLineColor from "@/line-colors";
import type mapboxgl from "mapbox-gl";
import type { Geometry as GeoJSONGeometry } from 'geojson';

const SOURCE_ID = 'stb-stops';

function StopLayer({ stops }: { stops: Stop[] }) {
    const mapContext = useMap();
    const map = mapContext.map;

    useEffect(() => {
        if (!map) return;

        map.addSource(SOURCE_ID, {
            type: "geojson",
            data: { type: "FeatureCollection", features: [] },
        });

        map.addLayer({
            id: SOURCE_ID,
            type: "circle",
            source: SOURCE_ID,
            paint: {
                "circle-radius": 3,
                "circle-color": getLineColor('bus'),
                "circle-stroke-width": 1,
                "circle-stroke-color": "#fff"
            },
        });
 
        return () => {
            if (!map.getStyle()) return; // map already removed
            if (map.getLayer(SOURCE_ID)) map.removeLayer(SOURCE_ID);
            if (map.getSource(SOURCE_ID)) map.removeSource(SOURCE_ID);
        };
    }, [map]);

    useEffect(() => {
        if (!map) return;
        const source = map.getSource(SOURCE_ID) as mapboxgl.GeoJSONSource | undefined;
        source?.setData({
            type: "FeatureCollection",
            features: stops.map((stop) => ({
                type: "Feature",
                id: stop.id,
                geometry: stop.location as unknown as GeoJSONGeometry,
                properties: {
                    id: stop.id,
                    name: stop.name,
                    description: stop.description,
                    underground: stop.underground,
                },
            })),
        });
    }, [map, stops]);

    return null;
}

export default function StopsMap({ stops }: { stops: Stop[] }) {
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
                >
                    <StopLayer stops={stops}/>
                </MapProvider>
            </CardContent>
        </Card>
    );
}