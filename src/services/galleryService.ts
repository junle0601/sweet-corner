import { supabase } from "../lib/supabaseClient";
import type { GalleryItem } from "../types";

const GALLERY_BUCKET = 'gallery';

function mapItem(row : {
    id: string;
    image_url: string;
    memory_date: string;
    title: string;
    description: string | null;
    tags: string[];
}): GalleryItem {
    return {
        id: row.id,
        image: row.image_url,
        date: new Date(row.memory_date).toLocaleDateString('en-US', {
            month: 'long',
            day: '2-digit',
            year: 'numeric',
        }),
        title: row.title,
        description: row.description ?? '',
        tags: row.tags,
    };
}

export async function listGalleryItems(): Promise<GalleryItem[]> {
    const{ data, error } = await supabase
        .from('gallery_items')
        .select('id, image_url, memory_date, title, description, tags')
        .order('memory_date', { ascending: false });
    
    if (error) throw error;
    return (data ?? []).map(mapItem);
}

// Uploads the file to Storage (scoped under the tenant's folder) and returns its public URL.
async function uploadGalleryImage(tenantId: string, file: File): Promise<string> {
    //get the extension
    const ext = file.name.split('.').pop() ?? 'jpg';
    //cyrpto.randomUUID() get : 550e8400-e29b-41d4-a716-446655440000
    // use tenantId at beginning to create a folder-like structure so diff tenants' images are logically separated.
    const path = `${tenantId}/${crypto.randomUUID()}.${ext}`;

    // .upload(WHERE, WHAT, OPTIONS)
    const { error: uploadError } = await supabase.storage.from(GALLERY_BUCKET).upload(path, file, {
        // tells browsers/CDNs (Content Delivery Network) how long the file can be cached, here is 3600s = 60mins = 1hrs
        cacheControl: '3600',
        // don't overwrite existing file with the same path.
        upsert: false,
    });
    if (uploadError) throw uploadError;

    const { data } = supabase.storage.from(GALLERY_BUCKET).getPublicUrl(path);
    return data.publicUrl;

}

export async function addGalleryItem(input: {
    tenantId: string;
    file: File | null;
    fallbackImageUrl: string;
    title: string;
    description: string;
    tags: string[];
    memoryDate?: string //defaults to today
}): Promise<GalleryItem> {
    const imageUrl = input.file ? await uploadGalleryImage(input.tenantId, input.file) : input.fallbackImageUrl;

    const { data, error } = await supabase
        .from('gallery_items')
        .insert({
            image_url: imageUrl,
            memory_date: input.memoryDate ?? new Date().toISOString().slice(0, 10),
            title: input.title,
            description: input.description || null,
            tags: input.tags,
        })
        .select('id, image_url, memory_date, title, description, tags')
        .single();
    
    if (error) throw error;
    return mapItem(data);
}