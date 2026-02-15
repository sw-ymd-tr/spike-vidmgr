'use client';

import { useState, useRef, useEffect } from 'react';
import {
    searchWikipediaAction,
    getWikipediaPersonWorksAction,
    registerWorkFromWikiForPerson
} from '@/lib/actions';
import type { ExtractedPersonWork } from '@/lib/wikipedia';

interface Props {
    personId: string;
    personName: string;
    existingWorkUrls: string[];
}

export function PersonWikiWorkExtractor({ personId, personName, existingWorkUrls }: Props) {
    const [isSearching, setIsSearching] = useState(false);
    const [extractedWorks, setExtractedWorks] = useState<ExtractedPersonWork[]>([]);
    const [selectedIndexes, setSelectedIndexes] = useState<Set<number>>(new Set());
    const [showResults, setShowResults] = useState(false);
    const [isRegistering, setIsRegistering] = useState(false);
    const [status, setStatus] = useState('');

    const handleFetchWorks = async () => {
        setIsSearching(true);
        setStatus('Searching Wikipedia for ' + personName + '...');
        try {
            const searchResults = await searchWikipediaAction(personName);
            if (searchResults && searchResults.length > 0) {
                // Take the most relevant person page
                const personPage = await getWikipediaPersonWorksAction(searchResults[0].pageid);
                if (personPage && personPage.works.length > 0) {
                    setExtractedWorks(personPage.works);
                    // Pre-select leads that ARE NOT already registered
                    const initialSelected = new Set<number>();
                    personPage.works.forEach((work, index) => {
                        const isAlreadyLinked = work.wikipediaUrl && existingWorkUrls.includes(work.wikipediaUrl);
                        if (work.isLead && !isAlreadyLinked) {
                            initialSelected.add(index);
                        }
                    });
                    setSelectedIndexes(initialSelected);
                    setShowResults(true);
                    setStatus('');
                } else {
                    setStatus('No works found on the Wikipedia page.');
                }
            } else {
                setStatus('Person not found on Wikipedia.');
            }
        } catch (error) {
            console.error(error);
            setStatus('Error fetching from Wikipedia.');
        } finally {
            setIsSearching(false);
        }
    };

    const toggleWork = (index: number) => {
        const newSet = new Set(selectedIndexes);
        if (newSet.has(index)) newSet.delete(index);
        else newSet.add(index);
        setSelectedIndexes(newSet);
    };

    const handleRegisterSelected = async () => {
        if (selectedIndexes.size === 0) return;
        setIsRegistering(true);
        setStatus(`Registering ${selectedIndexes.size} works...`);

        const selectedWorks = Array.from(selectedIndexes).map(idx => extractedWorks[idx]);

        try {
            for (const work of selectedWorks) {
                setStatus(`Registering "${work.title}"...`);
                await registerWorkFromWikiForPerson(personId, work);
            }
            setStatus(`Successfully registered ${selectedWorks.length} works!`);
            setExtractedWorks([]);
            setShowResults(false);
        } catch (error) {
            console.error(error);
            setStatus('Error during registration.');
        } finally {
            setIsRegistering(false);
        }
    };

    return (
        <section className="bg-slate-900/30 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex justify-between items-center">
                <div className="space-y-1">
                    <h3 className="text-sm font-black uppercase tracking-widest text-indigo-400">Wikipedia Integration</h3>
                    <p className="text-xs text-slate-500">Extract filmography and register works selectively</p>
                </div>
                {!showResults && (
                    <button
                        onClick={handleFetchWorks}
                        disabled={isSearching}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-4 py-2 rounded-lg transition-all disabled:opacity-50"
                    >
                        {isSearching ? 'Fetching...' : 'Fetch from Wikipedia'}
                    </button>
                )}
            </div>

            {status && <p className="text-xs text-slate-400 animate-pulse">{status}</p>}

            {showResults && (
                <div className="space-y-6 animate-in fade-in slide-in-from-top-4">
                    <div className="max-h-96 overflow-y-auto border border-slate-800 rounded-xl bg-slate-950/50 p-2 space-y-1 custom-scrollbar">
                        {extractedWorks.map((work, index) => {
                            const isAlreadyLinked = work.wikipediaUrl && existingWorkUrls.includes(work.wikipediaUrl);

                            return (
                                <label
                                    key={index}
                                    className={`flex items-center justify-between p-3 rounded-lg border transition-all cursor-pointer group ${selectedIndexes.has(index)
                                            ? 'bg-indigo-500/10 border-indigo-500/40 text-indigo-100'
                                            : isAlreadyLinked
                                                ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-200/50 opacity-80'
                                                : 'bg-transparent border-transparent text-slate-500 hover:bg-slate-800/50'
                                        }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <input
                                            type="checkbox"
                                            checked={selectedIndexes.has(index)}
                                            onChange={() => !isAlreadyLinked && toggleWork(index)}
                                            disabled={!!isAlreadyLinked}
                                            className="accent-indigo-500 disabled:opacity-30"
                                        />
                                        <div className="space-y-0.5">
                                            <div className="text-sm font-bold flex items-center gap-2">
                                                {work.title}
                                                {work.isLead && (
                                                    <span className="text-[10px] bg-rose-500/20 text-rose-400 px-1.5 py-0.5 rounded uppercase font-black tracking-tighter">
                                                        Lead
                                                    </span>
                                                )}
                                                {isAlreadyLinked && (
                                                    <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded uppercase font-black tracking-tighter">
                                                        Linked
                                                    </span>
                                                )}
                                            </div>
                                            <div className="text-[10px] flex items-center gap-2 text-slate-400">
                                                <span className="uppercase">{work.section}</span>
                                                {work.year && <span>• {work.year}</span>}
                                                {work.role && <span className="text-slate-500 italic">[{work.role}]</span>}
                                            </div>
                                        </div>
                                    </div>
                                </label>
                            );
                        })}
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                        <button
                            onClick={() => setShowResults(false)}
                            className="text-xs font-bold text-slate-500 hover:text-slate-300 px-4"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleRegisterSelected}
                            disabled={isRegistering || selectedIndexes.size === 0}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black px-6 py-2.5 rounded-xl transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50"
                        >
                            Register Selected ({selectedIndexes.size})
                        </button>
                    </div>
                </div>
            )}
        </section>
    );
}
