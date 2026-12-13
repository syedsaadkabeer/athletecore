import { randomUUID } from "crypto";
import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";

export const proofDir = path.join(process.cwd(), "uploads");

export async function saveProof(file: File) {
  if (file.size > 5 * 1024 * 1024) return null;
  const data = Buffer.from(await file.arrayBuffer());
  const start = data.subarray(0, 8).toString("hex");
  const ext = start.startsWith("ffd8ff") ? "jpg"
    : start === "89504e470d0a1a0a" ? "png"
    : start.startsWith("255044462d") ? "pdf"
    : null;
  if (!ext) return null;

  const name = `${randomUUID()}.${ext}`;
  await mkdir(proofDir, { recursive: true });
  await writeFile(path.join(proofDir, name), data);
  return name;
}

export async function removeProof(name: string | null) {
  if (name) await unlink(path.join(proofDir, path.basename(name))).catch(() => {});
}