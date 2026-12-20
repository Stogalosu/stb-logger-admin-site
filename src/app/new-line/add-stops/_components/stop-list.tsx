'use client';

import { useNewLineContext } from "../../_context/new-line-context";
import EditPathCard from "@/components/edit-path-card";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash, GripVerticalIcon, Check, Pencil } from "lucide-react";
import {
    Sortable,
    SortableItem,
    SortableItemHandle
} from "@/components/reui/sortable";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { toast } from "@/components/ui/toast";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createRouteVariant } from "@/actions/route-variants";

function DeleteButton({ onDelete }: { onDelete: () => void }) {
    return (
        <Popover>
            <PopoverTrigger
                render={
                    <Button
                        variant="destructive"
                        size="icon"
                    >
                        <Trash/>
                    </Button>
                }
            />
            <PopoverContent align="start" className="flex flex-row items-center">
                <b>Are you sure you want to delete this stop?</b>
                <Button
                    variant="destructive"
                    className="max-w-20 self-end"
                    onClick={onDelete}
                >
                    Delete
                </Button>
            </PopoverContent>
        </Popover>
    );
}

export default function StopList({ outbound, stops }: { outbound: boolean, stops: Stop[] }) {
    const router = useRouter();
    const context: NewLineContextType = useNewLineContext();
    const [varName, setVarName] = useState(context.data.varName ?? '');
    const [editVarName, setEditVarName] = useState(varName == '' ? true : false);
    const routeStops = context.data.routeStops?.[outbound ? 0 : 1] ?? [];
    function setRouteStops(value: RouteStop[]) {
        context.setData((prev) => {
            const [out, inn] = prev.routeStops ?? [[], []];
            const routeStops: [RouteStop[], RouteStop[]] = outbound
                ? [value, inn]
                : [out, value];
            return { ...prev, routeStops };
        });
    }
    function getStopName(stopId: number) {
        const stop = stops.find((s) => s.id == stopId) ?? stops[0];
        return stop.name;
    }

    function deleteStop(routeStop: RouteStop) {
        const list = context.data.routeStops?.[outbound ? 0 : 1] ?? [];
        const newList = list?.filter((s) => s.stopId != routeStop.stopId);
        setRouteStops(newList);
    }

    useEffect(() => {
        if (!context.loaded) return;
        if (context.data.line == null) router.replace('/new-line/create');
        if(context.data.varName) {
            setVarName(context.data.varName);
            setEditVarName(!context.data.varName);
        }
    }, [context.loaded, context.data.line, context.data.varName, router]);

    function onFinish() {
        const onFinishPromise = new Promise(async (resolve, reject) => {
            try {
                const variants = [
                    {
                        ...context.data.outbound!!,
                        name: `${context.data.varName} Outbound`
                    },
                    {
                        ...context.data.inbound!!,
                        name: `${context.data.varName} Inbound`
                    }
                ];
                for (let i = 0; i < variants.length; i++) {
                    await createRouteVariant(variants[i], context.data.routeStops!![i], context.data.line!!);
                }
                context.clearCache();
                router.push('/');
                resolve(true);
            } catch (e) {
                reject(e);
            }
        });

        toast.promise(
            onFinishPromise,
            {
                loading: "Creating route variants…",
                success: "Done!",
                error: (e) => `Failed to create: ${e}`,
            }
        );
    }

    return (
        <div className="flex flex-col h-full w-[50%] overflow-y-auto px-12 py-8 gap-4">
            <p className="text-2xl font-bold pb-8 self-center">Add stops</p>
                <Sortable
                    id="stop-list"
                    value={routeStops}
                    onValueChange={setRouteStops}
                    getItemValue={(stop) => stop.stopId.toString()}
                >
                    <Card>
                        <CardHeader>
                            <div className="flex flex-row items-center justify-between">
                                <div className="flex flex-row items-center gap-2 text-lg">
                                    <b>Variant:</b>
                                    {editVarName ?
                                        <Input
                                            id="variant-name"
                                            type="text"
                                            value={varName}
                                            placeholder="New Variant"
                                            onChange={(e) => setVarName(e.target.value)}
                                            className="w-[60%]"
                                        /> :

                                        <span>{varName}</span>
                                    }
                                </div>
                                {editVarName ?
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        onClick={() => {
                                            if(varName == '') {
                                                setVarName('New Variant');
                                                context.setData((prev) => ({
                                                    ...prev,
                                                    varName: 'New Variant'
                                                }));
                                            } else
                                                context.setData((prev) => ({
                                                    ...prev,
                                                    varName: varName
                                                }));
                                            setEditVarName(false);
                                        }}
                                    >
                                        <Check/>
                                    </Button> :

                                    <Button
                                        variant="outline"
                                        size="icon"
                                        onClick={() => setEditVarName(true)}
                                    >
                                        <Pencil/>
                                    </Button>
                                }
                            </div>
                            <div className="flex flex-row gap-10 items-center text-md py-2">
                                <span><b>Line:</b> {context.data.line?.name ?? 'not found'}</span>
                                <span><b>Direction:</b> {outbound ? "Outbound" : "Inbound"}</span>
                            </div>
                            <Separator/>
                        </CardHeader>

                        {routeStops.length != 0 ?
                            routeStops.map((stop, i) => (
                                <CardContent key={stop.stopId}>
                                    <SortableItem value={stop.stopId.toString()}>
                                        <div className="flex flex-row w-full gap-4 justify-between items-center pb-5">
                                            <div>
                                                <b>{i+1}.</b> {getStopName(stop.stopId)} - {stop.stopId}
                                            </div>
                                            <div className="flex flex-row items-center gap-2">
                                                <SortableItemHandle className="text-muted-foreground hover:text-foreground">
                                                    <GripVerticalIcon className="h-4 w-4" />
                                                </SortableItemHandle>
                                                <DeleteButton
                                                    onDelete={() => deleteStop(stop)}
                                                />
                                            </div>
                                        </div>
                                    </SortableItem>
                                    { i != -1 && <Separator/> }
                                </CardContent>
                            )) :

                            <CardContent>No stops yet...</CardContent>
                        }

                        <CardFooter className="flex justify-end text-sm">
                            <b>Number of stops: {routeStops.length}</b>
                        </CardFooter>
                    </Card>
                </Sortable>
            <div className="p-3"/>
            {outbound ?
                <Button
                    disabled={editVarName}
                    className="self-center"
                    onClick={() => {
                        const stops = routeStops.map((stop, i) => ({
                            ...stop,
                            sequence: i+1
                        }));
                        setRouteStops(stops);
                        router.push('/new-line/add-stops?out=false');
                    }}
                >
                    <b className="p-1">Next</b>
                </Button> :

                <Button
                    disabled={editVarName}
                    className="self-center"
                    onClick={onFinish}
                >
                    <b className="p-1">Finish</b>
                </Button>
            }
        </div>
    );
}