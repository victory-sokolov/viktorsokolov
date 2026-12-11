import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

type HeadingProps = ComponentPropsWithoutRef<"h1"> & {
    id?: string;
    children?: ReactNode;
};

type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

const createHeading =
    (level: HeadingLevel) =>
    ({ id, children, ...rest }: HeadingProps) => {
        const Tag: `h${HeadingLevel}` = `h${level}`;
        return (
            <Link href={`#${id ?? ""}`}>
                <Tag id={id} {...rest} className="anchor">
                    {children}
                </Tag>
            </Link>
        );
    };

export const H1 = createHeading(1);
export const H2 = createHeading(2);
export const H3 = createHeading(3);
export const H4 = createHeading(4);
export const H5 = createHeading(5);
export const H6 = createHeading(6);
