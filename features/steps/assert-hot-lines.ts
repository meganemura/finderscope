import { defineStep, z } from "nukadoko";
import runNextCommand from "./run-next-command.js";
import writeHotScript from "./write-hot-script.js";

// The loop body is where the samples land; a first row anywhere else would
// send the agent to the wrong line.
export default defineStep({
  description: "Claims the command's first source-line row is the hot function's loop body in the script.",
  pattern: "it prints the source lines of that function, the hottest first",
  args: z.object({
    rows: runNextCommand.returns.shape.rows,
    scriptName: writeHotScript.returns.shape.scriptName,
    hotLine: writeHotScript.returns.shape.hotLine,
  }),
  from: {
    rows: [runNextCommand, "rows"],
    scriptName: [writeHotScript, "scriptName"],
    hotLine: [writeHotScript, "hotLine"],
  },
  claims: [
    { actual: "rows.0.file", compare: "equal", expected: { from: "scriptName" } },
    { actual: "rows.0.line", compare: "equal", expected: { from: "hotLine" } },
  ],
});
