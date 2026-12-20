import Image from "next/image";
import LineCard from "@/components/line-card";
import LinePreview from "@/components/line-preview";
import NewLineButton from "@/components/new-line-button";
import ParamsToaster from "@/components/params-toaster";
import { getLines } from "@/actions/lines";
import { getStops } from "@/actions/stops";
import { getLineData } from "@/actions/route-variants";
import { redirect } from "next/navigation";

export const dynamic = 'force-dynamic';
export default async function Home({ searchParams }: { searchParams: Promise<{ lineId?: string, s?: string, err?: string }> }) {
    const { lineId, s, err } = await searchParams;
    const lines = await getLines();

    if(lineId != null) {
        const line = lines.find((elem) => elem.id == Number(lineId));
        const lineData = line ? (await getLineData(line!!)) : undefined;

        return (
            <div className="flex flex-row h-full w-full justify-start">
                <div className="flex flex-col h-full gap-4 border-r relative">
                    <ParamsToaster success={s} error={err}/>
                    <div className="flex flex-col w-[38vw] h-full overflow-y-auto px-12 pb-24 py-8 gap-4">
                        {lines.map((l) => (
                            <LineCard key={l.id} line={l} selected={l.id == Number(lineId)}/>
                        ))}
                        <div className="flex h-40 w-1"/>
                    </div>
                    <NewLineButton/>
                </div>
                <LinePreview lineData={lineData}/>
            </div>
        );
    }
  else
    return (
        <div className="flex flex-col h-full w-full relative">
          <div className="flex flex-col h-full w-full items-center overflow-y-auto">
            <ParamsToaster success={s} error={err}/>
            <p className="text-2xl font-bold pt-8">Lines</p>
            <div className="grid grid-cols-1 md:grid-cols-2 auto-rows-[minmax(7rem,auto)] w-[70vw] h-full gap-4 px-[5vw] py-8 self-center items-start content-start">
              {lines.map((l) => (
                  <LineCard key={l.id} line={l} selected={false}/>
              ))}
            </div>
          </div>
          <NewLineButton/>
        </div>
    );
}
