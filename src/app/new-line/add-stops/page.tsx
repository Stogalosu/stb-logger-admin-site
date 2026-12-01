import StopList from "./_components/stop-list";
import AddStopsMap from "./_components/add-stops-map";

export default function AddStops() {
    return (
        <div className="flex flex-row h-full w-full relative">
            <StopList/>
            <div className="flex flex-col h-full w-full items-center justify-center">
                <AddStopsMap/>
            </div>
        </div>
    );
}