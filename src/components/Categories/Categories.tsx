"use client";

import { TagsMapping } from "../Post/PostLabels";

type TagKey = keyof typeof TagsMapping;

const isTagKey = (value: string): value is TagKey => Object.hasOwn(TagsMapping, value);

export const Categories = ({ categories, style }: { categories: string[]; style?: object }) => {
    return (
        <div className="text-center [&_span]:rounded-[5px]" style={style}>
            {categories
                .map((category: string) => category.trim().toLowerCase())
                .map((category: string) => {
                    const tag = isTagKey(category) ? TagsMapping[category] : undefined;
                    return tag ? (
                        <div key={category} className="inline-block pb-2 not-first:ml-4">
                            {tag()}
                        </div>
                    ) : null;
                })}
        </div>
    );
};
