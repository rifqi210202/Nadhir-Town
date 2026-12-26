import type { ComponentProps } from "react";
/** Stands in for next/link: pages become #names. */
export default function Link({ href, ...rest }: ComponentProps<"a">) { return <a {...rest} href={href === "/" ? "#start" : `#${href!.slice(1)}`} />; }
