import StopsMap from "./_components/stops-map";

export default function ManageStops() {
    return (
        <div className="flex flex-row h-full w-full relative">

            <div className="flex flex-col h-full w-full items-center justify-center">
                <StopsMap/>
            </div>
        </div>
    );
}