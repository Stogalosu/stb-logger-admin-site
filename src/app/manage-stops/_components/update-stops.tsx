'use client';

import { Input } from "@/components/ui/input";
import {
    Field,
    FieldDescription,
    FieldLabel
} from "@/components/ui/field";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { replaceStops } from "../actions";
import { toast } from "@/components/ui/toast";
import { useRouter } from "next/navigation";

export default function UpdateStops() {
    const router = useRouter();
    const updateRef = useRef<HTMLInputElement>(null);
    const replaceRef = useRef<HTMLInputElement>(null);
    const [isUpdateValid, setUpdateValid] = useState(true);
    const [isReplaceValid, setReplaceValid] = useState(true);

    function validateFile(file: File) {
        if(!file.name.endsWith(".json"))
            return false;
        if(file.size > 10*1024*1024) return false;
        return true;
    }

    function onUpdate() {

    }

    function onReplace(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const replaceValue = replaceRef.current?.files?.[0];
        const validReplace = !!replaceValue && validateFile(replaceValue);
        setReplaceValid(validReplace);

        const formData = new FormData(event.currentTarget);

        if(validReplace) {
            const onReplacePromise = new Promise(async (resolve, reject) => {
                try {
                    const result = await replaceStops(formData);
                    if (result?.error) {
                        reject(new Error(result.error));
                        return;
                    }
                    router.refresh();
                    resolve(true);
                } catch (error) {
                    reject(error);
                }
            });

            toast.promise(
                onReplacePromise,
                {
                    loading: "Processing and replacing stops…",
                    success: "Done!",
                    error: (e) => `Failed to process: ${e}`,
                }
            );
        }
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