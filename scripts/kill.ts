/** `npm run agent:kill [-- --reset] [-- --reason "..."]`: engage or reset the cross-process kill switch. */
import { loadEnv } from "../src/lib/fsio";
import { engage, isKilled, reset } from "../src/lib/safety/killswitch";
import { systemTracer } from "../src/lib/trace";

loadEnv();
const args = process.argv.slice(2);
const reasonIdx = args.indexOf("--reason");
const reason = reasonIdx >= 0 ? args[reasonIdx + 1] : "operator ran agent:kill";

if (args.includes("--reset")) {
  reset("cli");
  systemTracer().emit("operator", "decision", "Kill switch reset from CLI");
} else {
  engage(reason, "cli");
  systemTracer().emit("operator", "kill", `Kill switch engaged from CLI: ${reason}`);
}
process.stdout.write(`kill switch: ${isKilled() ? "ENGAGED" : "off"}\n`);
