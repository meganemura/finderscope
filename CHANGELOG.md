# Changelog

The format follows Keep a Changelog, and the versions follow SemVer. Before 1.0, a minor version
may change commands, flags, or output shapes. The version entry will describe each change.

## Unreleased

### Changed

- Node.js 24 or newer is required (`engines.node` is `>=24`). Node.js 22 is in maintenance.

## 0.4.0 (2026-10-16)

### Fixed

- The compile and package top-level work of a JavaScript file that an own function's `import()`
  or `require()` loads for the first time counts as module loading, as it does for a static
  import. The calling function no longer ranks as a fix candidate for it. An own frame inside the
  loaded module, such as its top level, still ranks. A cached `require()` or `import()`,
  `require.resolve()`, `import.meta.resolve()`, and `createRequire()` stay on the own function
  that calls them. So do the resolution of a first load, a first `require()` of a JSON file, the
  first load of a Node built-in, and, on Node 22, the file read.

### Changed

- `callers` on a function that no own frame reaches prints a `note:` (and a `note` JSON field)
  instead of an empty list, and its `do:` names `--direct`.
- `top --area` that matches no function prints a `note:` listing the areas the profile has.
- `top --leaf` on a leaf whose self time no own function caused prints a `note:` that says so,
  and its `do:` names the summary.
- When module loading is at least half of a CPU profile, the summary prints a `note:` that says so
  and suggests loading fewer modules, or loading a module only on the path that uses it, and its
  `do:` names `top --by self`.
- A version bump that lands on `main` now publishes the package. The publish workflow creates the
  `v<version>` tag and the GitHub release after `npm publish`; nobody pushes a release tag by hand.

## 0.3.0 (2026-10-01)

### Fixed

- `run` writes a CPU profile on Node builds that reject `--cpu-prof` in `NODE_OPTIONS` (Node 22
  before that flag was allowlisted, and earlier). It loads a `--require` preload instead of exiting
  before the command starts. The preload installs no signal handler.

### Changed

- The default summary and `top` rank own functions by caused cost. Each sample belongs to its
  deepest own frame. Rows include self cost, the three largest non-own entry calls, and one
  bounded own caller chain. Recursive caller copies collapse into one marked hop. An anonymous
  entry prints with its file and line, and entries that would print alike merge in the text.
- The summary ends with the time no own function caused, by area (module loading, gc, idle, and
  others). The previous "your code by total", "where your code hands off", "hottest paths", and
  top-down tree sections left the default; `callees`, `callers`, `top --by self|total`, and
  `--paths` still answer those questions.
- `run` folds a profile that is at least 80% idle into one line with a command that opens it.
- `callers` on a non-own function groups paths by the nearest own frame. `--direct` restores the
  direct caller tree.
- `run` captures child output, prints bounded tails, and writes `report.txt` or `report.json` in
  its scratch directory. `--child-output inherit` restores live child output.
- `--root` defaults to the Git top level, the nearest `package.json` directory, or the current
  directory, in that order.
- Parsing a `.cpuprofile` takes the last sample's lower median with a 3-way quickselect instead of
  sorting every sample time. On a 2,000,000-sample profile, `parseCpuProfile` went from 378ms to
  about 169ms. `medianLower`'s self time in the same three-pass run went from 478.1ms (29.0% of
  1.6s) to 18.5ms, with `partitionAroundMedian` at 50.2ms.

### Added

- `top --leaf <function>` ranks the own functions that caused one leaf's self cost.

## 0.2.0 (2026-09-28)

### Added

- Heap snapshots (`.heapsnapshot`). The summary ranks constructors by self size with their
  retained size, lists the largest single retainers with a retaining path, and splits located
  closures by area. `top` ranks constructors, and `retainers` shows the paths into a constructor
  or one object. The reader streams the file, so a multi-gigabyte snapshot loads.
- `run --heap-snapshot` keeps the snapshot nearest the observed `heapUsed` peak, for each process
  and thread. `--heap-snapshot-threshold` and `--heap-snapshot-min` tune when it writes. The report
  states the capture outcome and the CPU time spent writing. It warns when synchronous work blocked
  the sampler, and when the snapshot holds less than half of the heap counted at capture.
- `run --exit-on-signal` turns SIGTERM, SIGINT, and SIGHUP into a normal exit, so a child that a
  test runner ends with a signal still writes its CPU profile. It is opt-in: a process busy in
  synchronous code then exits only when it yields.
- A note when every CPU profile of a run is mostly idle, with the likely causes.
- `lines` lists direct callees with their total time and the source lines where each callee name
  appears. These are text matches, not measured call sites.
- Call-tree nodes cut by the depth limit show the hidden time, the frame count, and the command
  that expands them.

### Changed

- Function lookup accepts a bare name that matches one function, and resolves path aliases through
  `realpath`. When the file is gone, a path that ends with the other path also matches. A failed
  lookup prints up to three runnable commands for the closest keys.

### Fixed

- `diff` chooses its next command only from the rows it prints.
- Depth-limited caller trees no longer look like leaf nodes.

## 0.1.0 (2026-09-27)

### Added

- Reports for V8 CPU and heap profiles. Reports rank source areas, functions, call paths, callers,
  callees, and source lines.
- CPU profile timelines and time windows for focused analysis.
- Profile comparisons that rank changes in function and area shares.
- A `run` command that records Node.js CPU and heap profiles and reports each result.
- Bounded text output and stable JSON shapes. Each report ends with a runnable next command.
- Source map support, shell-safe function keys, recursion folding, and editable-source detection.
- An agent skill that provides a short profiling workflow.
