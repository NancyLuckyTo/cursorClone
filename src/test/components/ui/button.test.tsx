import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button, buttonVariants } from "@/components/ui/button";

describe("Button component", () => {
  it("should render with default variant and size", () => {
    render(<Button>Click me</Button>);
    const button = screen.getByRole("button", { name: "Click me" });
    
    expect(button).toBeInTheDocument();
    expect(button).toHaveAttribute("data-variant", "default");
    expect(button).toHaveAttribute("data-size", "default");
  });

  it("should render different variants", () => {
    const { rerender } = render(<Button variant="destructive">Delete</Button>);
    let button = screen.getByRole("button");
    expect(button).toHaveAttribute("data-variant", "destructive");
    expect(button.className).toContain("bg-destructive");

    rerender(<Button variant="outline">Outline</Button>);
    button = screen.getByRole("button");
    expect(button).toHaveAttribute("data-variant", "outline");
    expect(button.className).toContain("border");

    rerender(<Button variant="ghost">Ghost</Button>);
    button = screen.getByRole("button");
    expect(button).toHaveAttribute("data-variant", "ghost");

    rerender(<Button variant="link">Link</Button>);
    button = screen.getByRole("button");
    expect(button).toHaveAttribute("data-variant", "link");
    expect(button.className).toContain("underline");
  });

  it("should render different sizes", () => {
    const { rerender } = render(<Button size="sm">Small</Button>);
    let button = screen.getByRole("button");
    expect(button).toHaveAttribute("data-size", "sm");
    expect(button.className).toContain("h-8");

    rerender(<Button size="lg">Large</Button>);
    button = screen.getByRole("button");
    expect(button).toHaveAttribute("data-size", "lg");
    expect(button.className).toContain("h-10");

    rerender(<Button size="icon">Icon</Button>);
    button = screen.getByRole("button");
    expect(button).toHaveAttribute("data-size", "icon");
    expect(button.className).toContain("size-9");
  });

  it("should handle disabled state", () => {
    render(<Button disabled>Disabled</Button>);
    const button = screen.getByRole("button");
    
    expect(button).toBeDisabled();
    expect(button.className).toContain("disabled:opacity-50");
  });

  it("should call onClick handler", async () => {
    const handleClick = vitest.fn();
    const user = userEvent.setup();
    
    render(<Button onClick={handleClick}>Click me</Button>);
    const button = screen.getByRole("button");
    
    await user.click(button);
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("should not call onClick when disabled", async () => {
    const handleClick = vitest.fn();
    const user = userEvent.setup();
    
    render(<Button disabled onClick={handleClick}>Disabled</Button>);
    const button = screen.getByRole("button");
    
    await user.click(button);
    expect(handleClick).not.toHaveBeenCalled();
  });

  it("should apply custom className alongside variants", () => {
    render(<Button className="custom-class">Custom</Button>);
    const button = screen.getByRole("button");
    
    expect(button.className).toContain("custom-class");
    expect(button.className).toContain("inline-flex"); // 默认 variant 也在
  });

  it("should forward extra props", () => {
    render(<Button aria-label="close" data-testid="btn">Close</Button>);
    const button = screen.getByRole("button");
    
    expect(button).toHaveAttribute("aria-label", "close");
    expect(button).toHaveAttribute("data-testid", "btn");
  });

  it("buttonVariants should export valid cva", () => {
    const defaultResult = buttonVariants({});
    expect(defaultResult).toBeTruthy();
    expect(typeof defaultResult).toBe("string");

    const customResult = buttonVariants({ variant: "ghost", size: "sm" });
    expect(customResult).toBeTruthy();
    expect(customResult).not.toBe(defaultResult);
  });
});
