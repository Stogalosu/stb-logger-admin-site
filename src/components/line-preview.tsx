'use client';

import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import MapProvider from "@/lib/mapbox/provider";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";


export default function LinePreview({ line, stops }: { line: Line, stops: Stop[] }) {
    const router = useRouter();
    const mapContainerRef = useRef<HTMLDivElement | null>(null);



    function onClose() {
        router.push('/');
    }

    useEffect(() => {
        if (line == undefined) {
            router.replace('/?err=line-not-found');
        }
    }, [line, router]);

    if(line != undefined)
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
                    <Card className="w-full p-10">
                        <CardTitle>
                            <p className="text-5xl font-bold">Line {line.name}</p>
                        </CardTitle>
                        <CardContent>

                        </CardContent>
                        <span className="text-lg">Type: {line.type}</span>
                        <span className="text-lg">Length: WIP</span>
                    </Card>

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