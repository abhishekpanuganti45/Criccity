import * as React from "react"
import { Inbox } from "lucide-react"
import { cn } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/ui/empty-state"

/**
 * Table primitives — docs/COMPONENT_GUIDELINES.md § 5. Table.
 * `globals.css` forces raw `<table>` elements to `display:block` for MDX
 * prose content; `table w-full whitespace-normal` below opts this
 * component back into native table layout (utility layer wins the cascade).
 */
export interface TableProps extends React.TableHTMLAttributes<HTMLTableElement> {
  containerClassName?: string
}

export const Table = React.forwardRef<HTMLTableElement, TableProps>(
  ({ className, containerClassName, ...props }, ref) => (
    <div
      className={cn(
        "w-full overflow-x-auto rounded-lg border border-border",
        containerClassName
      )}
    >
      <table
        ref={ref}
        className={cn("table w-full max-w-full caption-bottom whitespace-normal text-left", className)}
        {...props}
      />
    </div>
  )
)
Table.displayName = "Table"

export const TableHeader = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <thead
    ref={ref}
    className={cn("sticky top-0 z-10 bg-background-secondary", className)}
    {...props}
  />
))
TableHeader.displayName = "TableHeader"

export const TableBody = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => <tbody ref={ref} className={cn(className)} {...props} />)
TableBody.displayName = "TableBody"

export const TableRow = React.forwardRef<HTMLTableRowElement, React.HTMLAttributes<HTMLTableRowElement>>(
  ({ className, ...props }, ref) => (
    <tr
      ref={ref}
      className={cn(
        "border-b border-border-subtle last:border-b-0 even:bg-background-secondary hover:bg-surface-hover",
        className
      )}
      {...props}
    />
  )
)
TableRow.displayName = "TableRow"

export interface TableHeadProps extends React.ThHTMLAttributes<HTMLTableCellElement> {
  align?: "left" | "right" | "center"
}

export const TableHead = React.forwardRef<HTMLTableCellElement, TableHeadProps>(
  ({ className, align = "left", ...props }, ref) => (
    <th
      ref={ref}
      scope="col"
      className={cn(
        "px-3 py-2 text-table-header font-semibold uppercase text-text-muted",
        align === "right" && "text-right",
        align === "center" && "text-center",
        className
      )}
      {...props}
    />
  )
)
TableHead.displayName = "TableHead"

export interface TableCellProps extends React.TdHTMLAttributes<HTMLTableCellElement> {
  align?: "left" | "right" | "center"
  numeric?: boolean
}

export const TableCell = React.forwardRef<HTMLTableCellElement, TableCellProps>(
  ({ className, align = "left", numeric = false, ...props }, ref) => (
    <td
      ref={ref}
      className={cn(
        "px-3 py-2 text-table-cell text-text-primary",
        numeric && "text-right tabular-nums",
        !numeric && align === "right" && "text-right",
        align === "center" && "text-center",
        className
      )}
      {...props}
    />
  )
)
TableCell.displayName = "TableCell"

export interface TableEmptyProps {
  colSpan: number
  message?: string
  className?: string
}

export function TableEmpty({ colSpan, message = "No data available", className }: TableEmptyProps) {
  return (
    <tr>
      <td colSpan={colSpan} className="p-0">
        <EmptyState
          bordered={false}
          className={cn("py-12", className)}
          icon={<Inbox />}
          title={message}
        />
      </td>
    </tr>
  )
}

export interface TableLoadingRowsProps {
  colSpan: number
  rows?: number
}

export function TableLoadingRows({ colSpan, rows = 5 }: TableLoadingRowsProps) {
  return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <tr key={i}>
          <td colSpan={colSpan} className="px-3 py-2">
            <Skeleton variant="table-row" columns={colSpan} />
          </td>
        </tr>
      ))}
    </>
  )
}
