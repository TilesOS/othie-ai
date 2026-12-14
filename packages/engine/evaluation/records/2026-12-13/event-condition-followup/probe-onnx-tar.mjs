import assert from "node:assert/strict";
import { createWriteStream } from "node:fs";
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

const require = createRequire(new URL("../../../../../../package.json", import.meta.url));
const fromOnnx = createRequire(require.resolve("onnxruntime-node"));
const tar = fromOnnx("tar");
const root = await mkdtemp(join(tmpdir(), "othie-onnx-tar-"));
try {
  const source = join(root, "sample");
  const destination = join(root, "bin");
  await mkdir(source);
  await mkdir(destination);
  const selected = "libonnxruntime_providers_shared.so";
  await writeFile(join(source, selected), "sample library\n");
  await writeFile(join(source, "README.txt"), "sample archive\n");
  const archive = join(root, "sample.tgz");
  await tar.c({ cwd: root, gzip: true, file: archive }, ["sample"]);
  const response = new Response(await readFile(archive));
  const writes = [];
  // Exercise the installer API with a valid archive and the same allowlisted entry shape.
  await pipeline(Readable.fromWeb(response.body), tar.t({
    strict: true,
    onentry(entry) {
      const filename = basename(entry.path);
      if (entry.type === "File" && filename === selected) {
        writes.push(pipeline(entry, createWriteStream(join(destination, filename))));
      }
    },
  }));
  await Promise.all(writes);
  assert.deepEqual(await readdir(destination), [selected]);
  assert.equal(await readFile(join(destination, selected), "utf8"), "sample library\n");
  console.log(JSON.stringify({ tar: fromOnnx("tar/package.json").version, selected, streamed_archive: "pass" }, null, 2));
} finally {
  await rm(root, { recursive: true, force: true });
}
