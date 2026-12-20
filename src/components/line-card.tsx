'use client';

import { Button } from "@/components/ui/button";
import {
    Card,
    CardAction,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import LineIcon from "@/components/line-icon";
import { redirect } from "next/navigation";

const lineTypeNames: Record<LineType, string> = {
    "tram": "Tram",
    "trolleybus": "Trolleybus",
    "bus": "Bus",
    "night-bus": "Night bus",
    "subway": "Subway"
}

export default function LineCard({ line, selected }: { line: Line, selected: boolean }) {
    function onView() {
        redirect(`/?lineId=${line.id}`);
    }

    let cardCSS = '';
    if(selected)
        cardCSS = 'w-full max-w-md shrink-0 border-1 border-primary';
    else cardCSS = 'w-full max-w-md shrink-0'

    return (
        <Card className={cardCSS}>
            <CardHeader>
                <CardTitle className="flex flex-row gap-2">
                    <LineIcon line={line}/>
                    Line {line.name}
                </CardTitle>
                <CardDescription >{lineTypeNames[line.type] ?? ""}</CardDescription>
                <CardAction className="flex flex-col items-center gap-1">
                    <Button variant="link" onClick={onView}>View</Button>
                    <Button>Edit</Button>
                </CardAction>
            </CardHeader>
        </Card>
    );
}