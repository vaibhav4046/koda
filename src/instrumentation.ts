/** Next.js boot hook. Node-only work lives in instrumentation-node.ts so the edge bundle never sees node: imports. */
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { startScheduler } = await import("./instrumentation-node");
    await startScheduler();
  }
}
