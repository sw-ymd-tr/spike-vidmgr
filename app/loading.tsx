export default function Loading() {
    return (
        <div className="space-y-8 animate-pulse">
            <div className="h-10 w-1/3 bg-slate-800 rounded-lg"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="h-64 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
                        <div className="flex justify-between">
                            <div className="h-4 w-12 bg-slate-800 rounded"></div>
                            <div className="h-4 w-12 bg-slate-800 rounded"></div>
                        </div>
                        <div className="h-6 w-3/4 bg-slate-800 rounded"></div>
                        <div className="h-4 w-full bg-slate-800 rounded"></div>
                        <div className="h-4 w-2/3 bg-slate-800 rounded"></div>
                    </div>
                ))}
            </div>
        </div>
    );
}
