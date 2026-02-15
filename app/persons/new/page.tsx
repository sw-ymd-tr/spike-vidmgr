'use client';

import { createPerson } from '@/lib/actions';

export default function NewPersonPage() {
    return (
        <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h1 className="text-3xl font-black">Register New Person</h1>

            <form action={createPerson} className="space-y-6 p-8 rounded-3xl bg-slate-900/50 border border-slate-800 shadow-2xl">
                <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Name</label>
                    <input
                        name="name"
                        required
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none"
                        placeholder="e.g. Christopher Nolan"
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Default Role</label>
                    <select
                        name="defaultRole"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none"
                    >
                        <option value="Actor">Actor</option>
                        <option value="Director">Director</option>
                        <option value="Voice Actor">Voice Actor</option>
                        <option value="Producer">Producer</option>
                        <option value="Writer">Writer</option>
                    </select>
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Bio</label>
                    <textarea
                        name="bio"
                        rows={4}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none"
                        placeholder="Short biography..."
                    />
                </div>

                <div className="pt-6">
                    <button
                        type="submit"
                        className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black py-4 rounded-xl transition-all shadow-xl shadow-emerald-500/20 active:scale-[0.98]"
                    >
                        REGISTER PERSON
                    </button>
                </div>
            </form>
        </div>
    );
}
