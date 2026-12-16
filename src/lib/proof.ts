import { randomUUID } from "crypto";
import { mkdir, readFile, unlink, writeFile } from "fs/promises";
import path from "path";
import { del, get, put } from "@vercel/blob";

export const proofDir = path.join(process.cwd(), "uploads");

const BLOB_PREFIX = "proofs/";
const MAX_BYTES = (process.env.VERCEL ? 4 : 5) * 1024 * 1024;
const types: Record<string, string> = { jpg: "image/jpeg", png: "image/png", pdf: "application/pdf" };

const useBlob = () => Boolean(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);
const isBlob = (name: string) => name.startsWith(BLOB_PREFIX);

export async function saveProof(file: File) {
  if (file.size > MAX_BYTES) return null;
  const data = Buffer.from(await file.arrayBuffer());
  const start = data.subarray(0, 8).toString("hex");
  const ext = start.startsWith("ffd8ff") ? "jpg"
    : start === "89504e470d0a1a0a" ? "png"
    : start.startsWith("255044462d") ? "pdf"
    : null;
  if (!ext) return null;

  const name = `${randomUUID()}.${ext}`;
  if (useBlob()) {
    const blob = await put(`${BLOB_PREFIX}${name}`, data, { access: "private", contentType: types[ext] });
    return blob.pathname;
  }
  await mkdir(proofDir, { recursive: true });
  await writeFile(path.join(proofDir, name), data);
  return name;
}

export async function removeProof(name: string | null) {
  if (!name) return;
  if (isBlob(name)) await del(name).catch(() => {});
  else await unlink(path.join(proofDir, path.basename(name))).catch(() => {});
}

export async function readProof(name: string): Promise<{ body: BodyInit; type: string } | null> {
  if (isBlob(name)) {
    const result = await get(name, { access: "private" }).catch(() => null);
    if (result?.statusCode !== 200) return null;
    return { body: result.stream, type: result.blob.contentType };
  }
  const data = await readFile(path.join(proofDir, path.basename(name))).catch(() => null);
  return data ? { body: new Uint8Array(data), type: types[path.extname(name).slice(1)] } : null;
}