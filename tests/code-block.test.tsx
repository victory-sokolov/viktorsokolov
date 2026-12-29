import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { Code } from "@/components/Mdx/code";

describe("MDX code blocks", () => {
    it.each(["yaml", "typescript"])("renders a keyboard-focusable %s code block", language => {
        const html = renderToStaticMarkup(
            <Code>
                <code className={`language-${language}`}>{"a very long code example"}</code>
            </Code>,
        );
        const pre = html.match(/<pre\b[^>]*>/)?.[0];

        expect(pre).toContain('tabindex="0"');
        expect(pre).toContain(`aria-label="${language} code example"`);
        expect(pre).toContain("focus-visible:outline-2");
    });
});
