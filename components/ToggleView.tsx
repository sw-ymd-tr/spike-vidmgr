'use client';

import { useRouter, useSearchParams } from 'next/navigation';

export function ToggleView() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const currentView = searchParams.get('view') || 'grid';

    const setView = (view: string) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set('view', view);
        router.push(`?${params.toString()}`);
    };

    return (
        <div className="flex bg-slate-900 border border-slate-800 rounded-lg p-1">
            <button
                onClick={() => setView('grid')}
                className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${currentView === 'grid' ? 'bg-indigo-500 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'
                    }`}
            >
                Grid
            </button>
            <button
                onClick={() => setView('table')}
                className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${currentView === 'table' ? 'bg-indigo-500 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'
                    }`}
            >
                Table
            </button>
        </div>
    );
}
