import { describe, it, expect, vi, beforeEach } from "vitest";
import { tokenStorage } from "@/lib/api-client";
import { formatNumber, formatDate, getStatusColor, getMethodColor } from "@/lib/utils";

describe("tokenStorage", () => {
  beforeEach(() => tokenStorage.clear());

  it("stores and retrieves tokens", () => {
    tokenStorage.set("acc123", "ref456");
    expect(tokenStorage.getAccess()).toBe("acc123");
    expect(tokenStorage.getRefresh()).toBe("ref456");
  });

  it("clears tokens on logout", () => {
    tokenStorage.set("acc", "ref");
    tokenStorage.clear();
    expect(tokenStorage.getAccess()).toBeNull();
    expect(tokenStorage.getRefresh()).toBeNull();
  });
});

describe("formatNumber", () => {
  it("formats thousands as K", () => expect(formatNumber(1500)).toBe("1.5K"));
  it("formats millions as M", () => expect(formatNumber(2_000_000)).toBe("2.0M"));
  it("returns raw for small numbers", () => expect(formatNumber(500)).toBe("500"));
});

describe("getStatusColor", () => {
  it("2xx is green", () => expect(getStatusColor(200)).toContain("emerald"));
  it("4xx is amber", () => expect(getStatusColor(404)).toContain("amber"));
  it("5xx is red", () => expect(getStatusColor(500)).toContain("red"));
});

describe("getMethodColor", () => {
  it("GET is green", () => expect(getMethodColor("GET")).toContain("emerald"));
  it("DELETE is red", () => expect(getMethodColor("DELETE")).toContain("red"));
  it("unknown is muted", () => expect(getMethodColor("PATCH")).toBeTruthy());
});
