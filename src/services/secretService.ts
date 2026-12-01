import { supabase } from "../lib/supabaseClient";
import type { SecretContent } from "../types";

// Metadata-only cards (no password/content) - safe to render before unlocking.
export interface SecretCard {
    id: string;
    title: string;
    subtitle: string;
    helper: string;
    availableFrom: string | null;
}

interface SecretMetadataRow {
    id: string;
    tenant_id: string;
    title: string;
    subtitle: string | null;
    helper_text: string | null;
    available_from: string | null;
}

export async function listSecrets(): Promise<SecretCard[]> {
    const { data, error } = await supabase
        .rpc('get_secret_metadata');

    if (error) throw error;

    const rows = Array.isArray(data)
    // TS type assertion, telling TS:
    // I know you don't know exactly what this data is, but I know that this array contains
    // SecretMetadataRow objs
    // 2 as statements are used because TS may not consider the original inferred type directly compatible
    // with SecretMetadataRow[].
    // data as SecretMetadataRow[] sometimes TS rejects this direct assertion because the types are
    // considered insufficiently compatible.
    // Supabase might infer the RPC result as some generated type that doesn't structurally match
    // your manually defined interface.
    // So 2 as says: don't try to prove these types are compatible, I'm explicitly taking
    // responsibility for this assertion.
        ? (data as unknown as SecretMetadataRow[])
        : [];

    return rows
    .map((row) => ({
      id: row.id,
      title: row.title,
      subtitle: row.subtitle ?? '',
      helper: row.helper_text ?? '',
      availableFrom: row.available_from,
    }))
    // this sorts the secret cards alphabetically by title.
    // localeCompare() is a JS string comparison function
    .sort((a, b) => a.title.localeCompare(b.title));

    
}

// Which secrets the current user has already unlocked, so cards can skip re-prompting.
export async function listUnlockedSecretIds(): Promise<string[]> {
    const { data, error } = await supabase.from('secret_unlocks')
        .select('secret_id');
    
    if (error) throw error;
    return (data ?? []).map((row) => row.secret_id);
}

// Returs the content on a correct pw, or null on a wrong one. Throws only on real errors.
export async function unlockSecret(
    secretId: string,
    attempt: string
): Promise<SecretContent | null> {
    const{ data, error } = await supabase.rpc('unlock_secret', {
        secret_id: secretId,
        attempt
    });

    if (error) throw error;

    const row = data?.[0];
    if (!row || !row.content_heading) return null; //empty result = wrong pw.
    return {
        heading: row.content_heading,
        body: row.content_body ?? ''
    };
}