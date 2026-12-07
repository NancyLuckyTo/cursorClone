import { describe, it, expect } from "vitest";
import { cn } from "@/lib/utils";

describe("cn() utility", () => {
  it("should merge simple class names", () => {
    expect(cn("foo", "bar")).toBe("foo bar");
  });

  it("should filter out falsy values", () => {
    expect(cn("foo", null, undefined, false, "bar")).toBe("foo bar");
  });

  it("should handle conditional classes", () => {
    const isActive = true;
    expect(cn("base", isActive && "active")).toBe("base active");

    const isDisabled = false;
    expect(cn("base", isDisabled && "disabled")).toBe("base");
  });

  it("should handle array input", () => {
    expect(cn(["foo", "bar"])).toBe("foo bar");
    expect(cn("base", ["foo", "bar"])).toBe("base foo bar");
  });

  it("should handle object input", () => {
    expect(cn({ foo: true, bar: false, baz: true })).toBe("foo baz");
  });

  it("should merge Tailwind classes correctly (tailwind-merge)", () => {
    // twMerge 应该正确合并冲突的 Tailwind 类
    expect(cn("px-4 py-2", "px-6")).toBe("py-2 px-6");
    expect(cn("text-red-500", "text-blue-500")).toBe("text-blue-500");
    expect(cn("bg-red bg-blue")).toBe("bg-blue");
  });

  it("should handle complex merged scenarios", () => {
    const result = cn(
      "inline-flex items-center justify-center",
      "bg-primary text-primary-foreground",
      "hover:bg-primary/90",
      undefined,
      null,
      { "opacity-50": false, "ring-2 ring-blue-500": true }
    );
    expect(result).toContain("inline-flex");
    expect(result).toContain("ring-2");
    expect(result).not.toContain("opacity-50");
  });

  it("should return empty string for no arguments", () => {
    expect(cn()).toBe("");
  });

  it("should handle all falsy arguments", () => {
    expect(cn(null, undefined, false)).toBe("");
  });
});
