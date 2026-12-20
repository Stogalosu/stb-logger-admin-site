import StopList from "./_components/stop-list";
import AddStopsMap from "./_components/add-stops-map";
import { getStops } from "@/actions/stops";

export const dynamic = 'force-dynamic';
export default async function AddStops({ searchParams }: { searchParams: Promise<{ out?: string }> }) {
    const { out } = await searchParams;
    const outbound = out != "false";
    const stops = await getStops();

    return (
        <div className="flex flex-row h-full w-full relative">
            <StopList outbound={outbound} stops={stops}/>
            <div className="flex flex-col h-full w-full items-center justify-center">
                <AddStopsMap stops={stops} outbound={outbound}/>
            </div>
        </div>
    );
}