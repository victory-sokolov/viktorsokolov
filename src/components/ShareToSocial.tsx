"use client";

import { usePathname } from "next/navigation";
import { useCallback, useState } from "react";
import type { IconType } from "react-icons";
import {
    FaFacebook,
    FaLinkedin,
    FaRedditAlien,
    FaShareNodes,
    FaXTwitter,
    FaYCombinator,
} from "react-icons/fa6";
import { IoClose } from "react-icons/io5";
import { MdArrowForwardIos, MdContentCopy } from "react-icons/md";

import { config } from "@/common/appconfig";
import share from "@/common/share";

type ShareTarget = {
    label: string;
    description: string;
    href: string;
    Icon: IconType;
    iconClassName: string;
    iconWrapperClassName: string;
    titleClassName: string;
};

function getShareTargets(url: string, title: string): ShareTarget[] {
    return [
        {
            label: "X",
            description: "Share to your feed",
            href: share.toTwitter(url, title),
            Icon: FaXTwitter,
            iconClassName: "text-text-primary text-3xl",
            iconWrapperClassName: "group-hover:bg-text-primary/20",
            titleClassName: "group-hover:text-text-primary",
        },
        {
            label: "LinkedIn",
            description: "Share with your network",
            href: share.toLinkedIn(url),
            Icon: FaLinkedin,
            iconClassName: "text-3xl text-[#0A66C2]",
            iconWrapperClassName: "bg-blue-500/10 group-hover:bg-blue-500/20",
            titleClassName: "group-hover:text-[#0A66C2]",
        },
        {
            label: "Reddit",
            description: "Post to a community",
            href: share.toReddit(url, title),
            Icon: FaRedditAlien,
            iconClassName: "text-3xl text-[#FF4500]",
            iconWrapperClassName: "bg-orange-500/10 group-hover:bg-orange-500/20",
            titleClassName: "group-hover:text-[#FF4500]",
        },
        {
            label: "Hacker News",
            description: "Submit a story",
            href: share.toHackerNews(url, title),
            Icon: FaYCombinator,
            iconClassName: "text-3xl text-[#FF6600]",
            iconWrapperClassName: "bg-orange-500/10 group-hover:bg-orange-500/20",
            titleClassName: "group-hover:text-[#FF6600]",
        },
        {
            label: "Facebook",
            description: "Share to your timeline",
            href: share.toFacebook(url),
            Icon: FaFacebook,
            iconClassName: "text-3xl text-[#1877F2]",
            iconWrapperClassName: "bg-blue-600/10 group-hover:bg-blue-600/20",
            titleClassName: "group-hover:text-[#1877F2]",
        },
    ];
}

function ShareOptions({ url, title }: { url: string; title: string }) {
    return (
        <nav className="space-y-2">
            {getShareTargets(url, title).map(target => (
                <a
                    key={target.label}
                    href={target.href}
                    className="share-option group"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    <div className={`share-icon-wrapper ${target.iconWrapperClassName}`}>
                        <target.Icon className={target.iconClassName} />
                    </div>
                    <div className="flex flex-col justify-center">
                        <span className={`share-title ${target.titleClassName}`}>
                            {target.label}
                        </span>
                        <span className="share-description">{target.description}</span>
                    </div>
                    <div className="share-block-wrapper">
                        <MdArrowForwardIos className="text-text-primary/40 text-xl" />
                    </div>
                </a>
            ))}
        </nav>
    );
}

export default function ShareToSocialLink({ title }: { title: string }) {
    const pathname = usePathname();
    const url = `${config.siteUrl}${pathname}`;

    const [isOpen, setIsOpen] = useState(false);
    const [copied, setCopied] = useState(false);

    const toggleModal = useCallback(() => {
        setIsOpen(open => !open);
        setCopied(false);
    }, []);

    const copyToClipboard = useCallback(async () => {
        try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(setCopied, 2000, false);
        } catch (err) {
            console.error("Failed to copy: ", err);
            setCopied(false);
        }
    }, [url]);

    return (
        <div className="relative inline-block">
            <button
                onClick={toggleModal}
                className="flex cursor-pointer items-center gap-2 border-none bg-transparent p-0 text-[1.6rem] font-medium text-[rgb(var(--color-text-primary))] shadow-none transition-colors outline-none hover:text-[rgb(var(--color-secondary))]"
                aria-label="Share"
            >
                <FaShareNodes className="text-[2rem]" />
                <span>Share</span>
            </button>

            {isOpen ? (
                <>
                    <button
                        type="button"
                        className="share-modal-overlay"
                        onClick={toggleModal}
                        aria-label="Close modal"
                    />
                    <dialog
                        open
                        className="share-modal-content text-text-primary"
                        aria-modal="true"
                        aria-labelledby="modal-label"
                    >
                        <button
                            onClick={toggleModal}
                            className="text-text-primary/60 hover:text-text-primary absolute top-4 right-4 z-10 cursor-pointer rounded-full p-2 transition-colors hover:bg-white/10 [.light_&]:hover:bg-black/[0.05]"
                            aria-label="Close modal"
                        >
                            <IoClose className="text-2xl" />
                        </button>

                        <div className="px-6 pt-10 pb-2 text-center">
                            <h2
                                id="modal-label"
                                className="text-text-primary text-3xl font-bold tracking-tight"
                            >
                                Share on socials
                            </h2>
                            <p className="text-text-primary/60 mt-2 text-lg">
                                Share this link with your network
                            </p>
                        </div>

                        <div className="px-6 py-8">
                            <div className="group focus-within:border-accent focus-within:ring-accent/50 border-text-primary/10 bg-text-primary/5 flex items-center gap-3 rounded-xl border p-2.5 transition-colors focus-within:ring-2">
                                <div className="flex-1 overflow-hidden pl-3">
                                    <div className="text-text-primary/60 truncate font-mono text-lg">
                                        {url}
                                    </div>
                                </div>
                                <button
                                    onClick={copyToClipboard}
                                    className="text-text-primary border-text-primary/10 bg-text-primary/10 flex items-center gap-2 rounded-lg border px-5 py-2.5 text-lg font-medium shadow-sm transition-all hover:bg-white/20 active:scale-95 [.light_&]:hover:bg-black/[0.05]"
                                    title="Copy to clipboard"
                                >
                                    <MdContentCopy className="text-2xl" />
                                    <span>{copied ? "Copied!" : "Copy"}</span>
                                </button>
                            </div>
                        </div>

                        <div className="bg-text-primary/5 mb-2 h-px w-full"></div>

                        <div className="px-3 pb-8">
                            <ShareOptions url={url} title={title} />
                        </div>
                    </dialog>
                </>
            ) : null}
        </div>
    );
}
