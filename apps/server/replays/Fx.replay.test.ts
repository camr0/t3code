import * as NodeCrypto from "@effect/platform-node/NodeCrypto";
import * as Effect from "effect/Effect";
import { describe } from "@effect/vitest";
import { FX_SUPPORTED_RUNTIME_MODES } from "@t3tools/provider-fx/testing";

import { FxOrchestratorReplayHarness } from "../src/orchestration-v2/Adapters/FxAdapter.testkit.ts";
import { itRunsReplayFixtures, runReplayFixture } from "../testkit/ProviderReplayFixtures.ts";

describe("fx replay fixtures", () => {
  // Recorded on fx 0.0.13 under Supervised; re-record to replay under the mode
  // RuntimePolicy now picks there (Auto).
  itRunsReplayFixtures("fx", (input) =>
    runReplayFixture({
      ...input,
      buildInput: () => {
        const fixtureInput = input.buildInput();
        const requested = fixtureInput.runtimeMode ?? "full-access";
        return {
          ...fixtureInput,
          runtimeMode: FX_SUPPORTED_RUNTIME_MODES.some((mode) => mode === requested)
            ? requested
            : "approval-required",
        };
      },
      harness: FxOrchestratorReplayHarness,
    }).pipe(Effect.provide(NodeCrypto.layerSecureRandom)),
  );
});
