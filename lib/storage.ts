import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

export function sanitizeFileName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(-80);
}

export async function uploadPrivateDocument(
  supabase: SupabaseClient,
  bucket: string,
  path: string,
  file: File,
): Promise<{ path: string | null; error: string | null }> {
  if (file.size > MAX_FILE_SIZE) {
    return { path: null, error: "Ukuran file maksimal 5 MB." };
  }

  const allowed = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
  if (!allowed.includes(file.type)) {
    return { path: null, error: "Format file harus JPG, PNG, WEBP, atau PDF." };
  }

  const safePath = `${path}/${Date.now()}-${sanitizeFileName(file.name)}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error } = await supabase.storage.from(bucket).upload(safePath, buffer, {
    contentType: file.type,
    upsert: false,
  });

  if (error) {
    console.error("uploadPrivateDocument", error.message);
    return { path: null, error: "Gagal mengunggah file. Coba lagi." };
  }

  return { path: `${bucket}/${safePath}`, error: null };
}

export async function uploadPublicImage(
  supabase: SupabaseClient,
  path: string,
  file: File,
): Promise<{ url: string | null; error: string | null }> {
  if (file.size > MAX_FILE_SIZE) {
    return { url: null, error: "Ukuran gambar maksimal 5 MB." };
  }

  if (!file.type.startsWith("image/")) {
    return { url: null, error: "File harus berupa gambar." };
  }

  const safePath = `${path}/${Date.now()}-${sanitizeFileName(file.name)}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error } = await supabase.storage.from("public-media").upload(safePath, buffer, {
    contentType: file.type,
    upsert: false,
  });

  if (error) {
    console.error("uploadPublicImage", error.message);
    return { url: null, error: "Gagal mengunggah gambar." };
  }

  const { data } = supabase.storage.from("public-media").getPublicUrl(safePath);
  return { url: data.publicUrl, error: null };
}

export async function getPrivateDocumentUrl(
  supabase: SupabaseClient,
  storedValue: string | null,
  expiresIn = 60 * 10,
): Promise<string | null> {
  if (!storedValue) return null;
  const [bucket, ...rest] = storedValue.split("/");
  if (!bucket || rest.length === 0) return null;
  const path = rest.join("/");
  const { data } = await supabase.storage.from(bucket).createSignedUrl(path, expiresIn);
  return data?.signedUrl ?? null;
}
