"use client";

import { Highlight, themes } from "prism-react-renderer";
import React, { useCallback, useState } from "react";
import { BsClipboardCheck } from "react-icons/bs";

type CodeBlockElement = React.ReactElement<{
    children: string;
    className: string;
}>;

export const Code: React.FC<{ children: CodeBlockElement }> = ({ children }) => {
    const [isCopied, setIsCopied] = useState(false);
    const codeString = children.props.children.trim();
    const language = children.props.className.split("-")[1];

    const copyToClipboard = useCallback(() => {
        if (isCopied) return;

        void navigator.clipboard.writeText(codeString);
        setIsCopied(true);
        setTimeout(setIsCopied, 4000, false);
    }, [codeString, isCopied]);

    return (
        <Highlight code={codeString} language={language} theme={themes.jettwaveDark}>
            {({ className, style, tokens, getLineProps, getTokenProps }) => {
                const lines = tokens.map((line, lineIndex) => ({
                    id: `line-${lineIndex}`,
                    line,
                    lineNumber: lineIndex + 1,
                    tokens: line.map((token, tokenIndex) => ({
                        id: `token-${lineIndex}-${tokenIndex}`,
                        token,
                    })),
                }));

                return (
                    <div className="code-highlight" data-language={language}>
                        <div className="top-sm [&>span]:h-sm relative flex flex-row rounded-t-md bg-[#142532] p-4 [&_.green]:bg-[#6aca43] [&_.red]:bg-[#ee5c56] [&_.yellow]:bg-[#fcc12d] [&>span]:mr-2 [&>span]:w-sm [&>span]:rounded-full">
                            <span className="red"></span>
                            <span className="yellow"></span>
                            <span className="green"></span>
                            <button
                                type="button"
                                className={`ml-auto flex items-center max-sm:hidden ${isCopied ? "cursor-default" : "cursor-pointer"}`}
                                onClick={copyToClipboard}
                                aria-label="Copy code to clipboard"
                            >
                                {isCopied ? (
                                    <span className="text-xl font-medium text-white">
                                        🎉 Copied!
                                    </span>
                                ) : (
                                    <BsClipboardCheck className="h-5 w-5" />
                                )}
                            </button>
                        </div>
                        <pre
                            style={style}
                            // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Scrollable code must be keyboard accessible.
                            tabIndex={0}
                            aria-label={`${language} code example`}
                            className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[rgb(var(--color-secondary))]"
                        >
                            <code className={className}>
                                {lines.map(({ id, line, lineNumber, tokens: lineTokens }) => (
                                    <div key={id} {...getLineProps({ line })} className="table-row">
                                        <span className="table-cell px-6 pr-4 text-right opacity-50 select-none">
                                            {lineNumber}
                                        </span>
                                        <span className="table-cell">
                                            {lineTokens.map(({ id: tokenId, token }) => (
                                                <span key={tokenId} {...getTokenProps({ token })} />
                                            ))}
                                        </span>
                                    </div>
                                ))}
                            </code>
                        </pre>
                    </div>
                );
            }}
        </Highlight>
    );
};
