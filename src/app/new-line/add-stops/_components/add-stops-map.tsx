'use client';

import { useNewLineContext } from "../../_context/new-line-context";
import { Card, CardContent } from "@/components/ui/card";
import MapProvider from "@/lib/mapbox/provider";
import { useRef, useEffect } from "react";
import { useMap } from "@/context/map-context";
import { toast } from "@/components/ui/toast";
import { Geometry } from '@prisma/orm-extension-postgis/geojson';
import * as turf from '@turf/turf';

const STOPS_SOURCE_ID = 'stb-stops';
const PATH_SOURCE_ID = 'variant-path';

const lineColors: Record<LineType, string> = {
    'tram': '#da0b35',
    'trolleybus': 'green',
    'bus': 'blue',
    'night-bus': 'dark-blue',
    'subway': 'black'
}

function getFraction(path: Geometry, stop: Stop): number {
    if (path.type !== 'LineString') {
        throw new Error(`Expected LineString, got ${path.type}`);
    }
    const stopCoords = stop.location.coordinates;

    const snapped = turf.nearestPointOnLine(path, turf.point([stopCoords[0], stopCoords[1]]), { units: 'meters' });
    const total = turf.length(path, { units: 'meters' });

    const result = snapped.properties.location / total;
    return Number(result.toFixed(4));
}

function StopLayer({ stops, outbound }: { stops: Stop[], outbound: boolean }) {
    const context: NewLineContextType = useNewLineContext();
    const mapContext = useMap();
    const map = mapContext.map;

    useEffect(() => {
        if (!map) return;

        map.addSource(PATH_SOURCE_ID, {
            type: "geojson",
            data: { type: "FeatureCollection", features: [] }
        });

        map.addLayer({
            id: PATH_SOURCE_ID,
            type: "line",
            source: PATH_SOURCE_ID,
            layout: {
                'line-cap': 'round'
            },
            paint: {
                'line-color': lineColors[context.data.line?.type] ?? 'black',
                'line-opacity': 1,
                'line-width': 2
            }
        });

        map.addSource(STOPS_SOURCE_ID, {
            type: "geojson",
            data: { type: "FeatureCollection", features: [] },
        });

        map.addLayer({
            id: 'stb-stops-points',
            type: "circle",
            source: STOPS_SOURCE_ID,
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
            source: STOPS_SOURCE_ID,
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

        map.on('mouseenter', 'stb-stops-points', () => {
            map.getCanvas().style.cursor = 'pointer';
        });

        map.on('mouseleave', 'stb-stops-points', () => {
            map.getCanvas().style.cursor = '';
        });

        return () => {
            if (!map.getStyle()) return; // map already removed
            if (map.getLayer('stb-stops-names')) map.removeLayer('stb-stops-names');
            if (map.getLayer('stb-stops-points')) map.removeLayer('stb-stops-points');
            if (map.getSource(STOPS_SOURCE_ID)) map.removeSource(STOPS_SOURCE_ID);
        };
    }, [map]);

    useEffect(() => {
        if(!map) return;
        const variant = outbound ? context.data.outbound : context.data.inbound;
        const pathSource = map.getSource(PATH_SOURCE_ID) as mapboxgl.GeoJSONSource | undefined;

        if(variant && pathSource)
            pathSource.setData({
                type: "FeatureCollection",
                features: [
                    {
                        type: "Feature",
                        id: variant.id,
                        geometry: variant.path,
                        properties: {
                            id: variant.id,
                            lineId: variant.lineId,
                            direction: variant.direction,
                            name: variant.name,
                            scheduleType: variant.scheduleType
                        }
                    }
                ]
            });

        const onClick = (e: mapboxgl.MapMouseEvent & { features?: mapboxgl.MapboxGeoJSONFeature[] }) => {
            const stopId: number = e.features[0].id;

            context.setData((prev: NewLineData) => {
                const idx = outbound ? 0 : 1;
                const variantId = (outbound ? prev.outbound : prev.inbound)?.id;
                const variant = outbound ? prev.outbound : prev.inbound;
                const stop = stops.find((s) => s.id == stopId);
                const current = prev.routeStops ?? [[], []];

                const check = current[idx].find((stop) => stop.stopId == stopId);
                if(check) {
                    toast.add({
                        type: "warning",
                        title: "Stop already exists on this variant!"
                    })
                    return prev;
                }

                const nextList = [
                    ...current[idx],
                    {
                        variantId,
                        stopId,
                        sequence: current[idx].length + 1,
                        fraction: getFraction(variant!!.path, stop!!)
                    }
                ];

                const routeStops = [...current];
                routeStops[idx] = nextList;

                return { ...prev, routeStops };
            });
        };

        map.on('click', 'stb-stops-points', onClick);
        return () =>
            map.off('click', 'stb-stops-points', onClick);
    }, [map, outbound]);

    useEffect(() => {
        if (!map) return;
        const stopsSource = map.getSource(STOPS_SOURCE_ID) as mapboxgl.GeoJSONSource | undefined;
        stopsSource?.setData({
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
                    <StopLayer stops={stops} outbound={outbound}/>
                </MapProvider>
            </CardContent>
        </Card>
    );
}