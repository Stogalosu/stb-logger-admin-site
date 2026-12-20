'use client';

import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import MapProvider from "@/lib/mapbox/provider";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useNewLineContext } from "@/app/new-line/_context/new-line-context";
import { useMap } from "@/context/map-context";

const lineColors: Record<LineType, string> = {
    'tram': '#da0b35',
    'trolleybus': 'green',
    'bus': 'blue',
    'night-bus': 'dark-blue',
    'subway': 'black'
};

const PATH_SOURCE_ID = 'variant-path';
const STOPS_SOURCE_ID = 'variant-stops';
const STOP_NAMES_LAYER_ID = 'variant-stop-names';

function MapLayers({ line, variant }: { line: Line, variant: { data: RouteVariant, stops: { routeStop: RouteStop, stop: Stop }[] } }) {
    const mapContext = useMap();
    const map = mapContext.map;

    useEffect(() => {
        if (!map) return;

        map.addSource(PATH_SOURCE_ID, {
            type: 'geojson',
            data: { type: "FeatureCollection", features: [] }
        });

        map.addLayer({
            id: PATH_SOURCE_ID,
            type: 'line',
            source: PATH_SOURCE_ID,
            layout: {
                'line-cap': 'round'
            },
            paint: {
                'line-color': lineColors[line.type] ?? 'black',
                'line-opacity': 1,
                'line-width': 2
            }
        });

        map.addSource(STOPS_SOURCE_ID, {
            type: 'geojson',
            data: { type: "FeatureCollection", features: [] }
        });

        map.addLayer({
            id: STOPS_SOURCE_ID,
            type: "circle",
            source: STOPS_SOURCE_ID,
            paint: {
                "circle-radius": 4,
                "circle-color": lineColors[line.type] ?? 'black',
                "circle-stroke-width": 1,
                "circle-stroke-color": "#fff"
            },
        });

        map.addLayer({
            id: STOP_NAMES_LAYER_ID,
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

        return () => {
            if (!map.getStyle()) return; // map already removed

            if (map.getLayer(PATH_SOURCE_ID)) map.removeLayer(PATH_SOURCE_ID);
            if (map.getLayer(STOPS_SOURCE_ID)) map.removeLayer(STOPS_SOURCE_ID);
            if (map.getLayer(STOP_NAMES_LAYER_ID)) map.removeLayer(STOP_NAMES_LAYER_ID);

            if (map.getSource(PATH_SOURCE_ID)) map.removeSource(PATH_SOURCE_ID);
            if (map.getSource(STOPS_SOURCE_ID)) map.removeSource(STOPS_SOURCE_ID);
        };
    }, [map, line]);

    useEffect(() => {
        if(!map) return;

        const pathSource = map.getSource(PATH_SOURCE_ID) as mapboxgl.GeoJSONSource | undefined;
        const stopsSource = map.getSource(STOPS_SOURCE_ID) as mapboxgl.GeoJSONSource | undefined;

        pathSource?.setData({
            type: "FeatureCollection",
            features: [{
                type: "Feature",
                id: variant.data.id,
                geometry: variant.data.path,
                properties: {
                    id: variant.data.id,
                    name: variant.data.name,
                    lineId: variant.data.lineId,
                    scheduleType: variant.data.scheduleType,
                    direction: variant.data.direction
                }
            }]
        });

        stopsSource?.setData({
            type: "FeatureCollection",
            features: variant.stops.map((e) => ({
                type: "Feature",
                id: e.stop.id,
                geometry: e.stop.location,
                properties: {
                    id: e.stop.id,
                    name: e.stop.name,
                    description: e.stop.description,
                    underground: e.stop.underground,
                    sequence: e.routeStop.sequence,
                    fraction: e.routeStop.fraction,
                },
            }))
        });
    }, [map, variant, line])

    return null;
}


export default function LinePreview({ lineData }: { lineData: LineData | undefined }) {
    const router = useRouter();
    const mapContainerRef = useRef<HTMLDivElement | null>(null);
    const [tabIndex, setTabIndex] = useState(0);
    function onClose() {
        router.push('/');
    }

    useEffect(() => {
        if (lineData == undefined) {
            router.replace('/?err=line-not-found');
        }
    }, [lineData, router]);

    if(lineData != undefined) {
        const line = lineData.line;
        const variants = lineData.variants;

        return (
            <div className="relative flex flex-col flex-1 h-full min-h-0 w-full p-8">
                <Button
                    variant="outline"
                    size="icon"
                    className="absolute top-2 right-2 z-10"
                    onClick={onClose}
                >
                    <X/>
                </Button>

                <div className="flex flex-col gap-6 justify-center h-full w-full">
                    <Tabs defaultValue="overview">
                        <TabsList>
                            {variants.map((variant, i) => (
                                <TabsTrigger
                                    key={variant.data.id}
                                    value={variant.data.id}
                                    onClick={() => setTabIndex(i)}
                                >
                                    {variant.data.name}
                                </TabsTrigger>
                            ))}
                        </TabsList>
                        {variants.map((variant) => (
                            <TabsContent key={variant.data.id} value={variant.data.id} className="pt-4">
                                <Card className="flex flex-row w-full p-10 gap-6 justify-around">
                                    <div className="flex flex-col gap-1">
                                        <b className="text-2xl pb-4">Line {line.name}</b>
                                        <span><b>Line ID: </b>{line.id}</span>
                                        <span><b>Type: </b>{line.type}</span>
                                        <span><b>Length: </b>WIP</span>
                                    </div>
                                    <div className="flex flex-col gap-1">
                                        <b className="text-2xl pb-4">{variant.data.name}</b>
                                        <span><b>Variant ID: </b>{variant.data.id}</span>
                                        <span><b>Schedule type: </b>{variant.data.scheduleType}</span>
                                        <span><b>Direction: </b>{variant.data.direction}</span>
                                    </div>
                                    <div className="flex flex-col gap-1">
                                        <b className="text-2xl">Stops</b>
                                        <div className="max-h-32 overflow-y-auto">
                                            <Table>
                                                <TableHeader>
                                                    <TableRow>
                                                        <TableHead>ID</TableHead>
                                                        <TableHead>Name</TableHead>
                                                        <TableHead>Seq.</TableHead>
                                                        <TableHead>Fraction</TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {variant.stops.map((e) => (
                                                        <TableRow key={e.stop.id}>
                                                            <TableCell>{e.stop.id}</TableCell>
                                                            <TableCell>{e.stop.name}</TableCell>
                                                            <TableCell>{e.routeStop.sequence}</TableCell>
                                                            <TableCell>{e.routeStop.fraction}</TableCell>
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                        </div>
                                    </div>
                                </Card>
                            </TabsContent>
                        ))}
                    </Tabs>

                    <Card className="h-[65%] w-full rounded-4xl self-center">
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
                                <MapLayers line={line} variant={variants[tabIndex ?? 0]}/>
                            </MapProvider>
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }
}