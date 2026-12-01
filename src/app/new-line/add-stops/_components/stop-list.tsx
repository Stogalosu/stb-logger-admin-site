'use client';

import { useNewLineContext } from "../../_context/new-line-context";
import EditPathCard from "@/components/edit-path-card";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash, GripVerticalIcon } from "lucide-react";
import {
    Sortable,
    SortableItem,
    SortableItemHandle
} from "@/components/reui/sortable";
import { Separator } from "@/components/ui/separator";
import { useState } from "react";

export default function StopList({ outbound }: { outbound: boolean }) {
    const context: NewLineContextType = useNewLineContext();
    const [routeStops, setRouteStops] = useState(context.data.routeStops ?? [
        {
            variantId: 0,
            stopId: 0,
            sequence: 0,
            fraction: 0.0
        },
        {
            variantId: 1,
            stopId: 1,
            sequence: 1,
            fraction: 0.34
        },
        {
            variantId: 2,
            stopId: 1,
            sequence: 1,
            fraction: 0.34
        },
        {
            variantId: 3,
            stopId: 1,
            sequence: 1,
            fraction: 0.34
        }
    ]);

    return (
        <div className="flex flex-col h-full w-[50%] overflow-y-auto px-12 py-8 gap-4">
            <p className="text-2xl font-bold pb-8 self-center">Add stops</p>
            {routeStops.length == 0 ?
                "No stops yet..." :
                    <Sortable
                        id="stop-list"
                        value={routeStops}
                        onValueChange={setRouteStops}
                        getItemValue={(stop) => stop.variantId}
                    >
                        <Card>
                            <CardHeader>
                                <b className="text-lg pb-2">Line {context.data.line?.name ?? 'not found'} {outbound ? "Outbound" : "Inbound"}</b>
                                <Separator/>
                            </CardHeader>

                            {routeStops.map((stop, i) => (
                                <CardContent key={i}>
                                    <SortableItem key={stop.variantId} value={stop.variantId}>
                                        <div className="flex flex-row w-full gap-4 justify-between items-center pb-5">
                                            <div>
                                                <b>{i+1}.</b> Stop ID: {stop.stopId}
                                            </div>
                                            <div className="flex flex-row items-center gap-2">
                                                <SortableItemHandle className="text-muted-foreground hover:text-foreground">
                                                    <GripVerticalIcon className="h-4 w-4" />
                                                </SortableItemHandle>
                                                <Button
                                                    variant="destructive"
                                                    size="icon"
                                                >
                                                    <Trash/>
                                                </Button>
                                            </div>
                                        </div>
                                    </SortableItem>
                                    { i != -1 && <Separator/> }
                                </CardContent>
                            ))}

                            <CardFooter className="flex justify-end text-sm">
                                <b>Number of stops: {routeStops.length}</b>
                            </CardFooter>
                        </Card>
                    </Sortable>
            }
        </div>
    );
}