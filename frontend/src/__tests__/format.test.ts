import { describe, expect, it } from "vitest";
import {
  formatCompactCurrency,
  formatCurrency,
  formatEmploymentType,
  formatNumber,
  formatPercentDelta,
} from "@/lib/format";

describe("format utilities", () => {
  it("formats USD currencies and handles null safely", () => {
    expect(formatCurrency(125000)).toBe("$125,000");
    expect(formatCurrency(null)).toBe("—");
    expect(formatCompactCurrency(1500000)).toBe("$1.5M");
  });

  it("formats counts and employment types", () => {
    expect(formatNumber(10000)).toBe("10,000");
    expect(formatEmploymentType("full_time")).toBe("Full-Time");
    expect(formatEmploymentType("contract")).toBe("Contract");
  });

  it("formats signed percent deltas", () => {
    expect(formatPercentDelta(12.34)).toBe("+12.3%");
    expect(formatPercentDelta(-5.5)).toBe("-5.5%");
    expect(formatPercentDelta(null)).toBe("—");
  });
});
