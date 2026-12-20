'use client';

import { useNewLineContext } from "../../_context/new-line-context";
import { Card, CardContent } from "@/components/ui/card";
import MapProvider from "@/lib/mapbox/provider";
import { useRef, useEffect } from "react";
import { useMap } from "@/context/map-context";
import { toast } from "@/components/ui/toast";
import getLineColor from "@/line-colors";
import type { Geometry as PrismaGeometry } from '@prisma/orm-extension-postgis/geojson';
import type { Geometry as GeoJSONGeometry } from 'geojson';
import * as turf from '@turf/turf';

const STOPS_SOURCE_ID = 'stb-stops';
const PATH_SOURCE_ID = 'variant-path';

function getFraction(path: PrismaGeometry, stop: Stop): number {
    if (path.type !== 'LineString') {
        throw new Error(`Expected LineString, got ${path.type}`);
    }
    if (stop.location.type !== 'Point') {
        throw new Error(`Expected Point, got ${stop.location.type}`);
    }
    const [lng, lat] = stop.location.coordinates;
    const point = turf.point([lng, lat]);

    const line = turf.lineString(path.coordinates.map((c) => [...c]));

    const snapped = turf.nearestPointOnLine(line, point, { units: 'meters' });
    const total = turf.length(line, { units: 'meters' });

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
                'line-color': getLineColor(context.data.line?.type),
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
                "circle-color": getLineColor('bus'),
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
                        geometry: variant.path as unknown as GeoJSONGeometry,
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
            const stopId = Number(e.features?.[0]?.id);
            if (Number.isNaN(stopId)) return;

            context.setData((prev: NewLineData) => {
                const idx = outbound ? 0 : 1;
                const variantId = (outbound ? prev.outbound : prev.inbound)?.id ?? 0;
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

                const [out, inn] = current;
                const routeStops: [RouteStop[], RouteStop[]] = outbound
                    ? [nextList, inn]
                    : [out, nextList];

                return { ...prev, routeStops };
            });
        };

        map.on('click', 'stb-stops-points', onClick);
        return () => {
            map.off('click', 'stb-stops-points', onClick);
        }
    }, [map, outbound]);

    useEffect(() => {
        if (!map) return;
        const stopsSource = map.getSource(STOPS_SOURCE_ID) as mapboxgl.GeoJSONSource | undefined;
        stopsSource?.setData({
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