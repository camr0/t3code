import { describe, expect, it } from "vite-plus/test";

import { broadestRuntimeModeWithin, type RuntimeMode } from "./providerPolicy.ts";

describe("broadestRuntimeModeWithin", () => {
  const pi: RuntimeMode[] = ["approval-required", "auto-accept-edits", "full-access"];

  it.each([
    { label: "keeps an offered mode", mode: "full-access", supported: pi, expected: "full-access" },
    { label: "steps Auto down on Pi", mode: "auto", supported: pi, expected: "auto-accept-edits" },
    {
      label: "never goes above the mode",
      mode: "approval-required",
      supported: ["full-access"],
      expected: "approval-required",
    },
    {
      label: "allows everything when none are reported",
      mode: "auto",
      supported: undefined,
      expected: "auto",
    },
  ] as const)("$label", ({ mode, supported, expected }) => {
    expect(broadestRuntimeModeWithin(mode, supported)).toBe(expected);
  });
});
