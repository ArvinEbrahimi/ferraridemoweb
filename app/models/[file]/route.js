import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { join } from "node:path";
import { Readable } from "node:stream";

const carModels = {
  "250-gto": join(process.cwd(), "1962_ferrari_250_gto.glb"),
  laferrari: join(process.cwd(), "ferrari_laferrari__element_6.glb"),
  "488-pista": join(process.cwd(), "ferrari_488_pista.glb"),
  roma: join(process.cwd(), "2020_ferrari_roma.glb"),
};

export async function GET(_request, { params }) {
  const { file } = await params;
  if (!Object.hasOwn(carModels, file)) return new Response(null, { status: 404 });

  const path = carModels[file];
  const info = await stat(/* turbopackIgnore: true */ path).catch(() => null);
  if (!info) return new Response(null, { status: 404 });

  const stream = createReadStream(/* turbopackIgnore: true */ path);
  return new Response(Readable.toWeb(stream), {
    headers: {
      "Content-Type": "model/gltf-binary",
      "Content-Length": String(info.size),
      "Cache-Control": "public, max-age=3600",
    },
  });
}
