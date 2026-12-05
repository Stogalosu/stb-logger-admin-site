'use client';

import { useNewLineContext } from "../../_context/new-line-context";
import { Card, CardContent } from "@/components/ui/card";
import MapProvider from "@/lib/mapbox/provider";
import { useRef, useEffect } from "react";
import { useMap } from "@/context/map-context";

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
            id: 'stb-stops-points',
            type: "circle",
            source: SOURCE_ID,
            paint: {
                "circle-radius": 4,
                "circle-color": "#2563eb",
                "circle-stroke-width": 1,
                "circle-stroke-color": "#fff"
            },
        });

        map.addLayer({
            id: 'stb-stops-names',
            type: "symbol",
            source: SOURCE_ID,
            layout: {
                'text-field': [
                    'concat',
                    ['get', 'name'],
                    '\n(',
                    ['get', 'id'],
                    ')'
                ],
                'text-size': 11,
                'text-offset': [0, 0.75],
                'text-anchor': 'top'
            },
            paint: {
                'text-color': '#ffffff',
            }
        });

        return () => {
            if (!map.getStyle()) return; // map already removed
            if (map.getLayer('stb-stops-points')) map.removeLayer(SOURCE_ID);
            if (map.getLayer('stb-stops-names')) map.removeLayer(SOURCE_ID);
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
                geometry: stop.location,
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

export default function AddStopsMap({ stops, outbound }: { stops: Stop[], outbound: boolean }) {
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
                >
                    <StopLayer stops={stops}/>
                </MapProvider>
            </CardContent>
        </Card>
    );
}