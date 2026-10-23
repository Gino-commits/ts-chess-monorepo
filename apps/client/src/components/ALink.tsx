import { Link } from "react-router-dom";
import type { ComponentPropsWithoutRef } from "react";

type ALinkProps = Omit<ComponentPropsWithoutRef<"a">, "href"> & {
    href: string;
    replace?: boolean;
};

export default function ALink({ href, replace, children, ...props }: ALinkProps) {
    const isExternal = /^(https?:)?\/\//.test(href) || href.startsWith("mailto:");

    if (isExternal) {
        return (
            <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
                {children}
            </a>
        );
    }

    return (
        <Link to={href} replace={replace} {...props}>
            {children}
        </Link>
    );
}