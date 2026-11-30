import SharePanel from "./SharePanel";

export const dynamic = "force-dynamic";

type Params = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.slice(0, 4000);

/** Web Share Target landing page (manifest share_target -> GET /share?title=&text=&url=). */
export default async function SharePage({ searchParams }: { searchParams: Params }) {
  const p = await searchParams;
  return <SharePanel title={one(p.title)} text={one(p.text)} url={one(p.url)} />;
}
