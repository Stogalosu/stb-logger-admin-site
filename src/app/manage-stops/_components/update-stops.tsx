'use client';

import { Input } from "@/components/ui/input";
import {
    Field,
    FieldDescription,
    FieldLabel
} from "@/components/ui/field";
import { useRef, useState } from "react";
import {Button} from "@/components/ui/button";

export default function UpdateStops() {
    const updateRef = useRef<HTMLInputElement>(null);
    const replaceRef = useRef<HTMLInputElement>(null);
    const [isUpdateValid, setUpdateValid] = useState(true);
    const [isReplaceValid, setReplaceValid] = useState(true);

    function validateFile(file: File) {
        if(!file.name.endsWith(".csv"))
            return false;
        if(file.size > 10*1024*1024) return false;
        return true;
    }

    function onUpdate() {

    }

    function onReplace() {

    }

    return (
        <div className="flex flex-row h-[45%] w-[80%] gap-10">
            <div className="flex flex-col h-full w-full justify-center gap-2">
                <form onSubmit={onUpdate} className="flex flex-col">
                    <Field data-invalid={!isUpdateValid ? "true" : "false"}>
                        <FieldLabel htmlFor="update">
                            <b className="text-lg">Add/Update stops</b>
                        </FieldLabel>
                        <Input
                            id="update"
                            name="update"
                            type="file"
                            ref={updateRef}
                            required
                            aria-invalid={!isUpdateValid ? "true" : "false"}
                        />
                        <FieldDescription>
                            This action will add uploaded stops to the database and resolve conflicts by replacing old entries.
                        </FieldDescription>
                    </Field>
                    <Field className="self-center w-25 pt-8">
                        <Button type="submit" variant="default" >
                            Update
                        </Button>
                    </Field>
                </form>
            </div>
            <div className="flex flex-col h-full w-full justify-center gap-2">
                <form onSubmit={onReplace} className="flex flex-col">
                    <Field data-invalid={!isReplaceValid ? "true" : "false"}>
                        <FieldLabel htmlFor="replace">
                            <b className="text-lg">Replace <i>all</i> stops</b>
                        </FieldLabel>
                        <Input
                            id="replace"
                            name="replace"
                            type="file"
                            ref={replaceRef}
                            required
                            aria-invalid={!isReplaceValid ? "true" : "false"}
                        />
                        <FieldDescription>
                            This action will delete <b>all</b> existing stops from the database and only keep the ones you upload! This action cannot be undone!
                        </FieldDescription>
                    </Field>
                    <Field className="self-center w-25 pt-8">
                        <Button type="submit" variant="destructive" >
                            Replace
                        </Button>
                    </Field>
                </form>
            </div>
        </div>
    );
}