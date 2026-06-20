import type { MDXComponents } from "mdx/types";

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    h1: ({ children }) => (
      <h1 className="text-3xl font-bold text-gray-900 mt-10 mb-4">{children}</h1>
    ),
    h2: ({ children }) => (
      <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-3 border-b border-gray-200 pb-2">{children}</h2>
    ),
    h3: ({ children }) => (
      <h3 className="text-xl font-bold text-gray-900 mt-6 mb-2">{children}</h3>
    ),
    p: ({ children }) => (
      <p className="text-gray-700 leading-relaxed mb-5">{children}</p>
    ),
    ul: ({ children }) => (
      <ul className="list-disc list-inside text-gray-700 space-y-2 mb-5">{children}</ul>
    ),
    ol: ({ children }) => (
      <ol className="list-decimal list-inside text-gray-700 space-y-2 mb-5">{children}</ol>
    ),
    li: ({ children }) => <li className="text-gray-700">{children}</li>,
    strong: ({ children }) => (
      <strong className="text-gray-900 font-bold">{children}</strong>
    ),
    blockquote: ({ children }) => (
      <blockquote className="border-l-4 border-yellow-400 pl-4 text-gray-500 italic my-6">{children}</blockquote>
    ),
    table: ({ children }) => (
      <div className="overflow-x-auto my-6 w-full">
        <table className="w-full text-sm text-left border border-gray-200">{children}</table>
      </div>
    ),
    thead: ({ children }) => (
      <thead className="bg-yellow-400 text-black uppercase text-xs">{children}</thead>
    ),
    tbody: ({ children }) => <tbody>{children}</tbody>,
    tr: ({ children }) => (
      <tr className="border-b border-gray-200 hover:bg-gray-50 transition-colors">{children}</tr>
    ),
    th: ({ children }) => <th className=" w-1/2 bg-yellow-500 !text-black px-4 py-3 font-bold !bg-yellow-500 ">{children}</th>,
    td: ({ children }) => <td className=" w-1/2 px-4 py-3 text-gray-700">{children}</td>,
    ...components,
  };
}