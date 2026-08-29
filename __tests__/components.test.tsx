import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"
import { EmptyState } from "@/components/ui/empty-state"
import { StatCard } from "@/components/ui/stat-card"
import { Divider } from "@/components/ui/divider"
import { PageWrapper } from "@/components/layout/page-wrapper"

describe("Badge", () => {
  it("renders children", () => {
    render(<Badge>IPL</Badge>)
    expect(screen.getByText("IPL")).toBeInTheDocument()
  })

  it("applies variant styles", () => {
    const { container } = render(<Badge variant="success">Win</Badge>)
    expect(container.firstChild).toHaveClass("bg-success-subtle")
  })

  it("defaults to primary variant", () => {
    const { container } = render(<Badge>Default</Badge>)
    expect(container.firstChild).toHaveClass("bg-brand")
  })
})

describe("Button", () => {
  it("renders with text", () => {
    render(<Button>Click me</Button>)
    expect(screen.getByRole("button", { name: "Click me" })).toBeInTheDocument()
  })

  it("defaults to type=button", () => {
    render(<Button>Test</Button>)
    expect(screen.getByRole("button")).toHaveAttribute("type", "button")
  })

  it("disables when loading", () => {
    render(<Button loading>Submit</Button>)
    expect(screen.getByRole("button")).toBeDisabled()
    expect(screen.getByRole("button")).toHaveAttribute("aria-busy", "true")
  })

  it("disables when disabled prop is set", () => {
    render(<Button disabled>Nope</Button>)
    expect(screen.getByRole("button")).toBeDisabled()
  })

  it("renders left icon", () => {
    render(<Button leftIcon={<span data-testid="icon">★</span>}>Star</Button>)
    expect(screen.getByTestId("icon")).toBeInTheDocument()
  })
})

describe("Card", () => {
  it("renders children", () => {
    render(<Card>Card content</Card>)
    expect(screen.getByText("Card content")).toBeInTheDocument()
  })

  it("renders compound card structure", () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Title</CardTitle>
          <CardDescription>Description</CardDescription>
        </CardHeader>
        <CardContent>Body</CardContent>
        <CardFooter>Footer</CardFooter>
      </Card>
    )
    expect(screen.getByText("Title")).toBeInTheDocument()
    expect(screen.getByText("Description")).toBeInTheDocument()
    expect(screen.getByText("Body")).toBeInTheDocument()
    expect(screen.getByText("Footer")).toBeInTheDocument()
  })
})

describe("EmptyState", () => {
  it("renders title and description", () => {
    render(<EmptyState title="No data" description="Try again later." />)
    expect(screen.getByText("No data")).toBeInTheDocument()
    expect(screen.getByText("Try again later.")).toBeInTheDocument()
  })

  it("renders without border when bordered=false", () => {
    const { container } = render(<EmptyState title="Empty" bordered={false} />)
    expect(container.firstChild).not.toHaveClass("border")
  })

  it("renders primary action", () => {
    render(
      <EmptyState title="Nothing" primaryAction={<button>Retry</button>} />
    )
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument()
  })
})

describe("StatCard", () => {
  it("renders label and value", () => {
    render(<StatCard label="Matches" value={42} />)
    expect(screen.getByText("Matches")).toBeInTheDocument()
    expect(screen.getByText("42")).toBeInTheDocument()
  })

  it("renders trend indicator", () => {
    render(<StatCard label="Wins" value="15" trend={{ direction: "up", value: "+3" }} />)
    expect(screen.getByText("+3")).toBeInTheDocument()
  })

  it("renders description", () => {
    render(<StatCard label="Points" value={100} description="2026 season" />)
    expect(screen.getByText("2026 season")).toBeInTheDocument()
  })
})

describe("Divider", () => {
  it("renders as a separator", () => {
    render(<Divider />)
    expect(screen.getByRole("separator")).toBeInTheDocument()
  })

  it("defaults to horizontal orientation", () => {
    render(<Divider />)
    expect(screen.getByRole("separator")).toHaveAttribute("aria-orientation", "horizontal")
  })

  it("supports vertical orientation", () => {
    render(<Divider orientation="vertical" />)
    expect(screen.getByRole("separator")).toHaveAttribute("aria-orientation", "vertical")
  })
})

describe("PageWrapper", () => {
  it("renders as a main element", () => {
    render(<PageWrapper>Content</PageWrapper>)
    expect(screen.getByRole("main")).toBeInTheDocument()
    expect(screen.getByText("Content")).toBeInTheDocument()
  })

  it("has skip-to-content target id", () => {
    render(<PageWrapper>Content</PageWrapper>)
    expect(screen.getByRole("main")).toHaveAttribute("id", "main-content")
  })
})
