import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { EmptyState } from "@/components/ui/feedback";
import { Progress } from "@/components/ui/progress";
import { Section } from "@/components/ui/section";
import { cn } from "@/lib/utils";

describe("Button", () => {
  it("renders children", () => {
    render(<Button>Record</Button>);
    expect(screen.getByRole("button", { name: "Record" })).toBeTruthy();
  });
});

describe("Badge", () => {
  it("renders label", () => {
    render(<Badge>product</Badge>);
    expect(screen.getByText("product")).toBeTruthy();
  });
});

describe("EmptyState", () => {
  it("renders title and description", () => {
    render(<EmptyState title="No ideas" description="Capture your first thought." />);
    expect(screen.getByRole("heading", { name: "No ideas" })).toBeTruthy();
    expect(screen.getByText("Capture your first thought.")).toBeTruthy();
  });
});

describe("Progress", () => {
  it("exposes aria values", () => {
    render(<Progress value={42} />);
    const bar = screen.getByRole("progressbar");
    expect(bar.getAttribute("aria-valuenow")).toBe("42");
  });
});

describe("Chip", () => {
  it("renders as toggle button", () => {
    render(<Chip selected>Product</Chip>);
    expect(screen.getByRole("button", { name: "Product" })).toBeTruthy();
  });
});

describe("Section", () => {
  it("renders title", () => {
    render(
      <Section title="Recent">
        <p>Content</p>
      </Section>,
    );
    expect(screen.getByRole("heading", { name: "Recent" })).toBeTruthy();
  });
});

describe("cn", () => {
  it("merges tailwind classes", () => {
    expect(cn("px-2", "px-4")).toContain("px-4");
  });
});
