import * as React from "react"
import Image from "next/image"
import { cn } from "@/lib/utils"
import { Divider } from "@/components/ui/divider"
import type { ContentBlock } from "@/lib/news-content"

function renderInlineHtml(text: string) {
  const parts: React.ReactNode[] = []
  const regex = /\[([^\]]+)\]\(([^)]+)\)|(\*\*(.+?)\*\*)|(\*(.+?)\*)/g
  let lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index))
    }

    if (match[1] && match[2]) {
      parts.push(
        <a
          key={match.index}
          href={match[2]}
          className="font-medium text-brand underline decoration-brand/30 underline-offset-2 transition-colors duration-fast hover:text-brand-hover hover:decoration-brand"
        >
          {match[1]}
        </a>
      )
    } else if (match[3]) {
      parts.push(
        <strong key={match.index} className="font-bold text-text-primary">
          {match[4]}
        </strong>
      )
    } else if (match[5]) {
      parts.push(<em key={match.index}>{match[6]}</em>)
    }

    lastIndex = match.index + match[0].length
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex))
  }

  return parts.length > 0 ? parts : text
}

export function ArticleBlocks({ blocks }: { blocks: ContentBlock[] }) {
  return (
    <div className="flex flex-col gap-5">
      {blocks.map((block, i) => {
        switch (block.type) {
          case "heading":
            if (block.level === 3) {
              return (
                <h3 key={i} className="text-h3 font-semibold text-text-primary">
                  {block.text}
                </h3>
              )
            }
            return (
              <h2 key={i} className="text-h2 font-bold text-text-primary">
                {block.text}
              </h2>
            )

          case "paragraph":
            return (
              <p key={i} className="text-body-lg leading-relaxed text-text-secondary">
                {renderInlineHtml(block.text)}
              </p>
            )

          case "quote":
            return (
              <blockquote
                key={i}
                className="border-l-[3px] border-brand py-1 pl-4 text-body-lg italic text-text-secondary"
              >
                <p>{block.text}</p>
                {block.attribution && (
                  <cite className="mt-2 block text-body-sm font-medium not-italic text-text-muted">
                    — {block.attribution}
                  </cite>
                )}
              </blockquote>
            )

          case "list":
            if (block.ordered) {
              return (
                <ol key={i} className="flex flex-col gap-2 pl-5 text-body-lg text-text-secondary list-decimal">
                  {block.items.map((item, j) => (
                    <li key={j} className="pl-1">{renderInlineHtml(item)}</li>
                  ))}
                </ol>
              )
            }
            return (
              <ul key={i} className="flex flex-col gap-2 pl-5 text-body-lg text-text-secondary list-disc">
                {block.items.map((item, j) => (
                  <li key={j} className="pl-1">{renderInlineHtml(item)}</li>
                ))}
              </ul>
            )

          case "table":
            return (
              <div key={i} className="overflow-x-auto rounded-lg border border-border">
                <table className="w-full text-body-sm" role="table">
                  <thead>
                    <tr className="border-b border-border bg-background-secondary">
                      {block.headers.map((header, j) => (
                        <th
                          key={j}
                          scope="col"
                          className="px-4 py-2.5 text-left text-table-header font-semibold uppercase tracking-wider text-text-muted"
                        >
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, ri) => (
                      <tr
                        key={ri}
                        className="border-b border-border last:border-0 transition-colors hover:bg-surface-hover"
                      >
                        {row.map((cell, ci) => (
                          <td
                            key={ci}
                            className={cn(
                              "px-4 py-2.5 text-table-cell",
                              ci === 0
                                ? "font-medium text-text-primary"
                                : "text-text-secondary"
                            )}
                          >
                            {renderInlineHtml(cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )

          case "image":
            return (
              <figure key={i} className="flex flex-col gap-2">
                <div className="relative aspect-video w-full overflow-hidden rounded-lg">
                  <Image
                    src={block.src}
                    alt={block.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, 720px"
                    className="object-cover"
                    loading="lazy"
                  />
                </div>
                {block.caption && (
                  <figcaption className="text-center text-caption text-text-muted">
                    {block.caption}
                  </figcaption>
                )}
              </figure>
            )

          case "separator":
            return <Divider key={i} className="my-2" />

          default:
            return null
        }
      })}
    </div>
  )
}
