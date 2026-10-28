import { defineStep, z } from "nukadoko";
import profileScript from "./profile-script.js";
import writeHotScript from "./write-hot-script.js";

export default defineStep({
  description: "Claims the first fix candidate is the hot function, in the script.",
  pattern: "the first fix candidate is that function",
  args: z.object({
    fixCandidates: profileScript.returns.shape.fixCandidates,
    hotFunction: writeHotScript.returns.shape.hotFunction,
    scriptName: writeHotScript.returns.shape.scriptName,
  }),
  from: {
    fixCandidates: [profileScript, "fixCandidates"],
    hotFunction: [writeHotScript, "hotFunction"],
    scriptName: [writeHotScript, "scriptName"],
  },
  claims: [
    { actual: "fixCandidates.0.name", compare: "equal", expected: { from: "hotFunction" } },
    { actual: "fixCandidates.0.file", compare: "equal", expected: { from: "scriptName" } },
  ],
});
