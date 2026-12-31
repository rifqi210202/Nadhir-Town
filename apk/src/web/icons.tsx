// Pengganti lucide-react: ikon yang sama, digambar lewat svg.tsx.
import { createElement, type ComponentType } from "react";
import { host } from "./host";
import data from "./icons.json";

const icons = data as unknown as Record<string, [string, Record<string, string>][]>;
export const icon = (name: string): ComponentType<any> => Object.assign(({ size = 24, strokeWidth = 2, className, color, absoluteStrokeWidth: _, ...p }: any) => createElement(host("svg"), { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: color ?? "currentColor", strokeWidth, strokeLinecap: "round", strokeLinejoin: "round", className, ...p }, icons[name].map(([t, a], i) => createElement(host(t), { key: i, ...a }))), { displayName: name });
