import { defineStep, runCommand, z } from "nukadoko";
import { BIN } from "./finderscope-bin.js";
import writeHotScript from "./write-hot-script.js";

const candidate = z.object({
  key: z.string().describe("the candidate's function key, `name path:line:col`, as the report prints it"),
  name: z.string().describe("the function name, the key's part before the last space"),
  file: z.string().describe("the path in the key's location, without its line and column"),
});

// A key is `name path:line:col`. The name and the path are split out so a
// claim can compare each with the script's own, which rules out a
// same-named function elsewhere.
function candidateOf(key: string): z.infer<typeof candidate> {
  const space = key.lastIndexOf(" ");
  return { key, name: key.slice(0, space), file: key.slice(space + 1).replace(/:\d+:\d+$/, "") };
}

// A do: line single-quotes every argument, so splitting on the quotes gives
// the words the shell would pass.
function shellWords(line: string): string[] {
  return [...line.matchAll(/'([^']*)'|(\S+)/g)].map((match) => match[1] ?? match[2]!);
}

// --json is the shape an agent parses; the text report prints the same
// candidates and do: line. The step runs from the script's directory so --root
// resolves there, and the scratch directory finderscope keeps lands under the
// system temp directory. A run that exits non-zero has no report to read.
export default defineStep({
  description: "Runs `finderscope run --json -- node <script>` from the script's directory, fails unless it exits 0, and reads the cpu profile's report.",
  pattern: "the agent runs the script under finderscope",
  args: z.object({ dir: z.string(), script: z.string() }),
  returns: z.object({
    fixCandidates: z.array(candidate).describe("the fix candidates, highest caused time first"),
    next: z.string().describe("the report's do: command"),
    nextWords: z.array(z.string()).describe("the do: command split into the words the shell would pass, quotes removed"),
  }),
  from: { dir: [writeHotScript, "dir"], script: [writeHotScript, "script"] },
  mutates: true,
  async run({}, { dir, script }) {
    const result = await runCommand(process.execPath, [BIN, "run", "--json", "--", process.execPath, script], { cwd: dir });
    if (result.exitCode !== 0) throw new Error(`finderscope run exited ${result.exitCode}: ${result.stderr}`);
    const report = JSON.parse(result.stdout);
    const profile = report.profiles[0];
    const next: string = report.do ?? "";
    return {
      fixCandidates: (profile?.fixCandidates ?? []).map((entry: { key: string }) => candidateOf(entry.key)),
      next,
      nextWords: shellWords(next),
    };
  },
});
