"use client";

import { useEffect, useRef } from "react";

interface TranscriptViewerProps {
    transcript: string;
}

export function TranscriptViewer({ transcript }: TranscriptViewerProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const endRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to bottom of the specific container
    useEffect(() => {
        if (containerRef.current) {
            containerRef.current.scrollTop = containerRef.current.scrollHeight;
        }
    }, [transcript]);

    // Simple parsing of "Speaker 0:" labels if present in the raw text, 
    // but for now we just displaying the raw text stream as it comes.
    // We can improve this by handling structured transcript objects later.

    return (
        <div
            className="bg-card border border-border rounded-xl flex-1 flex flex-col overflow-hidden min-h-[200px]"
        >
            <div className="p-3 border-b border-border bg-muted/30 flex justify-between items-center">
                <h3 className="font-semibold text-white text-sm">Live Transcript</h3>
                <span className="text-xs text-muted-foreground">Auto-scroll enabled</span>
            </div>

            <div
                ref={containerRef}
                className="flex-1 overflow-y-auto p-4 space-y-4 font-mono text-sm leading-relaxed"
            >
                {transcript ? (
                    <p className="whitespace-pre-wrap text-muted-foreground">
                        {transcript}
                    </p>
                ) : (
                    <div className="flex flex-col items-center justify-center h-full text-muted-foreground/50 italic gap-2">
                        <p>Waiting for speech...</p>
                    </div>
                )}
                <div ref={endRef} />
            </div>
        </div>
    );
}
