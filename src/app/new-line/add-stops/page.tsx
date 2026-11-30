import StopList from "./_components/stop-list";

export default function AddStops() {
    return (
        <div className="flex flex-row h-full w-full relative">
            <StopList/>
            <div className="flex flex-col h-full w-full items-center justify-center">
                Line map
            </div>
        </div>
    );
}