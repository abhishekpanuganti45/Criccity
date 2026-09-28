import type { MDXComponents } from "mdx/types";
import { SA20Schedule } from "@/components/blog/sa20-2027-schedule";
import { BBLSchedule } from "@/components/blog/bbl-2026-27-schedule";

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    SA20Schedule,
    BBLSchedule,
    h1: ({ children }) => (
      <h1 className="text-3xl font-bold text-text-primary mt-10 mb-4">{children}</h1>
    ),
    h2: ({ children }) => (
      <h2 className="text-2xl font-bold text-text-primary mt-8 mb-3 border-b border-border pb-2">{children}</h2>
    ),
    h3: ({ children }) => (
      <h3 className="text-xl font-bold text-text-primary mt-6 mb-2">{children}</h3>
    ),
    p: ({ children }) => (
      <p className="text-text-secondary leading-relaxed mb-5">{children}</p>
    ),
    ul: ({ children }) => (
      <ul className="list-disc list-inside text-text-secondary space-y-2 mb-5">{children}</ul>
    ),
    ol: ({ children }) => (
      <ol className="list-decimal list-inside text-text-secondary space-y-2 mb-5">{children}</ol>
    ),
    li: ({ children }) => <li className="text-text-secondary">{children}</li>,
    strong: ({ children }) => (
      <strong className="text-text-primary font-bold">{children}</strong>
    ),
    blockquote: ({ children }) => (
      <blockquote className="border-l-4 border-brand pl-4 text-text-muted italic my-6">{children}</blockquote>
    ),
    table: ({ children }) => (
      <div className="overflow-x-auto my-6 w-full">
        <table className="w-full text-sm text-left border border-border">{children}</table>
      </div>
    ),
    thead: ({ children }) => (
      <thead className="bg-brand text-brand-text uppercase text-xs">{children}</thead>
    ),
    tbody: ({ children }) => <tbody>{children}</tbody>,
    tr: ({ children }) => (
      <tr className="border-b border-border hover:bg-surface-hover transition-colors">{children}</tr>
    ),
    th: ({ children }) => <th className="w-1/2 bg-brand text-brand-text px-4 py-3 font-bold">{children}</th>,
    td: ({ children }) => <td className="w-1/2 px-4 py-3 text-text-secondary">{children}</td>,
    ...components,
  };
}
