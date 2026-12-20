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
import { useEffect, useRef } from "react";


export default function LinePreview({ lineData }: { lineData: LineData | undefined }) {
    const router = useRouter();
    const mapContainerRef = useRef<HTMLDivElement | null>(null);
    function onClose() {
        router.push('/');
    }

    console.log(lineData);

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
                            {variants.map((variant) => (
                                <TabsTrigger key={variant.data.id} value={variant.data.id}>{variant.data.name}</TabsTrigger>
                            ))}
                        </TabsList>
                        {variants.map((variant) => (
                            <TabsContent key={variant.data.id} value={variant.data.id} className="pt-4">
                                <Card className="flex flex-row w-full p-10 gap-6">
                                    <div className="flex flex-col gap-1">
                                        <b className="text-2xl pb-4">Line {line.name}</b>
                                        <span><b>Line ID: </b>{line.id}</span>
                                        <span><b>Type: </b>{line.type}</span>
                                        <span><b>Length: </b>WIP</span>
                                    </div>
                                    <div className="flex flex-col gap-1">
                                        <b className="text-2xl pb-4">Variant {variant.data.name}</b>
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
                                                        <TableHead>Sequence</TableHead>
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
                            />
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }
}