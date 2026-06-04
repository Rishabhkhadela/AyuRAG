'use client';
import React, { useCallback, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Button } from '@heroui/react';

interface CitationButtonProps {
    raw: string;
    sources: any[];
    onCitationClick: (citationNumbers: number[], sources: any[]) => void;
}

// Move CitationButton outside to prevent unmounting on every parent render
const CitationButton = React.memo(({ raw, sources, onCitationClick }: CitationButtonProps) => {
    const citationNumbers = useMemo(() => {
        return raw
            .split(',')
            .map(n => parseInt(n.trim()))
            .filter(Boolean);
    }, [raw]);

    return (
        <Button
            className="mx-1 min-w-7 h-5 text-[10px] font-medium text-domino dark:text-dark_border border border-domino dark:border-dark_border rounded-[6px] bg-transparent inline-flex items-center justify-center px-1 transform-gpu align-baseline"
            onPress={(e) => {
                // Prevent event bubbling if necessary
                onCitationClick?.(citationNumbers, sources);
            }}
        >
            {raw.replace(/\s/g, '')}
        </Button>
    );
});

CitationButton.displayName = 'CitationButton';

interface Props {
    content: string;
    sources: any[];
    onCitationClick: (citationNumbers: number[], sources: any[]) => void;
}

export const MarkdownResponse = ({
    content,
    sources = [],
    onCitationClick,
}: Props) => {

    // Component to render citations within markdown
    // const CitationButton = ({ raw }: { raw: string }) => {
    //     console.log("component called....")
    //     const citationNumbers = raw
    //         .split(',')
    //         .map(n => parseInt(n.trim()))
    //         .filter(Boolean);

    //     return (
    //         <Button
    //             className="mx-1 min-w-7 h-5 text-[10px] font-medium text-domino dark:text-dark_border border border-domino dark:border-dark_border rounded-[6px] bg-transparent inline-flex items-center justify-center px-1 transform-gpu align-baseline"
    //             //         className="mx-0.5
    //             // min-w-[16px] h-[16px]
    //             // px-1
    //             // text-[10px] leading-none
    //             // font-medium
    //             // text-domino dark:text-dark_border
    //             // border border-domino dark:border-dark_border
    //             // rounded-[5px]
    //             // bg-transparent
    //             // inline-flex items-center justify-center
    //             // align-baseline"
    //             onPress={() => onCitationClick?.(citationNumbers, sources)}
    //         >
    //             {raw.replace(/\s/g, '')}
    //         </Button>
    //     );
    // }

    // Helper function to scan React children for the marker and replace with CitationButton
    const renderWithCitations = useCallback((text: string) => {
        const parts = text.split(/(@@CITE:[\d,\s]+@@)/g);
        return parts.map((part, i) => {
            if (part.startsWith('@@CITE:') && part.endsWith('@@')) {
                const raw = part.replace('@@CITE:', '').replace('@@', '');
                return (
                    <CitationButton
                        key={`${raw}-${i}`}
                        raw={raw}
                        sources={sources}
                        onCitationClick={onCitationClick}
                    />
                );
            }
            return part;
        });
    }, [sources, onCitationClick]);

    // Pre-process content to replace [cite: X] with a marker
    const processedContent = useMemo(() => {
        return content.replace(/\[cite:\s*([\d,\s]+)\]/g, (match, p1) => {
            return `@@CITE:${p1}@@`;
        });
    }, [content]);

    // Memoize components to prevent ReactMarkdown from re-creating them on every character
    const components = useMemo(() => ({
        p: ({ children }: any) => (
            <p className="text-sm/7 mb-4 last:mb-0 font-medium text-tuatara dark:text-white break-words">
                {React.Children.map(children, child =>
                    typeof child === 'string' ? renderWithCitations(child) : child
                )}
            </p>
        ),
        li: ({ children }: any) => (
            <li className="text-sm/7 font-medium text-tuatara dark:text-white break-words">
                {React.Children.map(children, child =>
                    typeof child === 'string' ? renderWithCitations(child) : child
                )}
            </li>
        ),
        strong: ({ children }: any) => (
            <strong className="font-bold text-tuatara dark:text-white">
                {React.Children.map(children, child =>
                    typeof child === 'string' ? renderWithCitations(child) : child
                )}
            </strong>
        ),
        em: ({ children }: any) => (
            <em className="italic">
                {React.Children.map(children, child =>
                    typeof child === 'string' ? renderWithCitations(child) : child
                )}
            </em>
        ),
    }), [renderWithCitations]);

    return (
        <div className="prose prose-sm dark:prose-invert max-w-none 
            prose-p:mb-4 last:prose-p:mb-0
            prose-headings:text-tuatara dark:prose-headings:text-white
            prose-strong:text-tuatara dark:prose-strong:text-white
            prose-ul:list-disc prose-ol:list-decimal
            prose-li:my-1
            prose-li:marker:text-black dark:prose-li:marker:text-white
        ">
            <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                // components={{
                //     p: ({ children }) => (
                //         <p className="text-sm/7 mb-4 last:mb-0 font-medium text-tuatara dark:text-white break-words">
                //             {React.Children.map(children, child =>
                //                 typeof child === 'string' ? renderWithCitations(child) : child
                //             )}
                //         </p>
                //     ),
                //     li: ({ children }) => (
                //         <li className="text-sm/7 font-medium text-tuatara dark:text-white break-words">
                //             {React.Children.map(children, child =>
                //                 typeof child === 'string' ? renderWithCitations(child) : child
                //             )}
                //         </li>
                //     ),
                //     strong: ({ children }) => (
                //         <strong className="font-bold text-tuatara dark:text-white">
                //             {React.Children.map(children, child =>
                //                 typeof child === 'string' ? renderWithCitations(child) : child
                //             )}
                //         </strong>
                //     ),
                //     em: ({ children }) => (
                //         <em className="italic">
                //             {React.Children.map(children, child =>
                //                 typeof child === 'string' ? renderWithCitations(child) : child
                //             )}
                //         </em>
                //     ),
                // }}
                components={components as any}
            >
                {processedContent}
            </ReactMarkdown>
        </div>
    );
};
