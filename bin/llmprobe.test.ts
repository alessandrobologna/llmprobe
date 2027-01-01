import { afterEach, describe, expect, test, vi } from "vitest";

import { parseArgs } from "./llmprobe";

class ExitError extends Error {
  constructor(readonly code: number) {
    super(`process.exit(${code})`);
  }
}

describe("parseArgs --sampling", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("leaves sampling undefined when omitted (greedy default)", () => {
    const args = parseArgs(["localhost:8080"]);
    expect(args.sampling).toBeUndefined();
  });

  test("accepts default and named presets", () => {
    expect(
      parseArgs(["localhost:8080", "--sampling", "default"]).sampling,
    ).toBe("default");
    expect(
      parseArgs(["localhost:8080", "--sampling", "precise"]).sampling,
    ).toBe("precise");
    expect(
      parseArgs(["localhost:8080", "--sampling", "balanced"]).sampling,
    ).toBe("balanced");
    expect(
      parseArgs(["localhost:8080", "--sampling", "creative"]).sampling,
    ).toBe("creative");
  });

  test("rejects unknown sampling values and prototype keys", () => {
    const exit = vi
      .spyOn(process, "exit")
      .mockImplementation((code?: string | number | null) => {
        throw new ExitError(Number(code ?? 0));
      });
    const error = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() => parseArgs(["localhost:8080", "--sampling", "bogus"])).toThrow(
      ExitError,
    );
    expect(exit).toHaveBeenLastCalledWith(1);
    expect(error).toHaveBeenLastCalledWith(
      "--sampling needs one of: default, precise, balanced, creative",
    );

    expect(() =>
      parseArgs(["localhost:8080", "--sampling", "toString"]),
    ).toThrow(ExitError);
    expect(exit).toHaveBeenLastCalledWith(1);
  });
});
