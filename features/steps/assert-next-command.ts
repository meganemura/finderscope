import { defineStep, z } from "nukadoko";
import profileScript from "./profile-script.js";

// The key must be one whole argument of the command, as the report quoted
// it, not a substring of a longer one.
export default defineStep({
  description: "Claims the report's do: command runs finderscope and passes the first fix candidate's key as one argument.",
  pattern: "the report names a next finderscope command for that function",
  args: z.object({
    nextWords: profileScript.returns.shape.nextWords,
    fixCandidates: profileScript.returns.shape.fixCandidates,
  }),
  from: { nextWords: [profileScript, "nextWords"], fixCandidates: [profileScript, "fixCandidates"] },
  claims: [
    { actual: "nextWords.0", compare: "equal", expected: { literal: "finderscope" } },
    { actual: "nextWords", compare: "has-item", expected: { from: "fixCandidates.0.key" } },
  ],
});
