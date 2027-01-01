# Performance workflow

Every fix is tied to a measurement. Reading the code only gives ideas.

1. **Write the claim first:** what is slow, for whom, on which device, with how many players, and what would be good enough. At 60 frames per second, one frame is 16.67 ms.
2. **Reproduce it** with a fixed scene and fixed steps. Separate the kinds: low frame rate, single hitches, memory, loading time, network, or a slow server.
3. **Measure a baseline** at least five times. Save the median and the range. Studio's numbers are distorted by Studio itself, so use the real client for frame rate, and a real phone when phones matter.

   | Look for | Tool |
   |---|---|
   | Long frames and hitches | MicroProfiler, `Ctrl+Alt+F6`. Wrap your own code in `debug.profilebegin` and `debug.profileend` |
   | Memory, server heartbeat, script time | Developer Console, `F9` |
   | Which objects cost most | Scene Analysis in Studio |
   | Live players | Performance Dashboard |

4. **Find the limit.** Name the one thing that takes the time, from the capture. If removing it completely would not reach the goal, it is the wrong thing.
5. **Fix in this order,** and stop when the goal is met: do not do it; do it once and keep the result; do it less often; do it later or spread it out; make it cheaper.
6. **Measure again** the same way, alternating old and new. Keep the change only if the gain is larger than the spread. Otherwise revert it completely.
7. **Check that the work still happens.** A fast result may come from an error or a skipped step. Run the normal checks.

One change per measurement. A hitch only on first use usually means something was loaded or created at that moment: test that by preloading.

Report before and after with unit, number of runs, range and device, what limited it, and what was reverted. Say "no measurable difference" or "inconclusive" when true.
