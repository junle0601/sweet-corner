import { supabase } from "../lib/supabaseClient";

// interface defines the frontend shape
export interface Tenant {
    id: string;
    name: string;
    inviteCode: string;
}

//convert the database format into the frontend format.
function mapTenant(
    row: {
        id: string;
        name: string;
        invite_code: string
    }
): Tenant {
    return { id: row.id, name: row.name, inviteCode: row.invite_code};
}

//get current user id
async function getUserId(): Promise<string | null> {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user){
        console.log('Auth error', error);
        return null;
    }
    return data.user.id;
}

// The tenant the current user belongs to, or null if they haven't created/joined one yet.
// async = this func performs asynchronous operations, necessary because we're communicating with Supabase over the network.
// use Promise because the db request is asynchronous
export async function getMyTenant(): Promise<Tenant | null> {
    console.log("reach get MyTenant");
    // using destructuring method here
    // normally we can write:
    // const result = await supabase ...
    // then result.data, result.error
    // by using destructuring, this means we are renaming the 'data' col to 'membership' and so on.
    // maybeSingle() = expect 0 or 1 row.

    const userId = await getUserId();

    const { data: membership, error: membershipError } = await supabase
        .from('tenant_members')
        .select('tenant_id')
        .eq('user_id', userId)
        .maybeSingle();

    console.log("getTenant1: "+JSON.stringify(membership));

    if (membershipError) throw membershipError;
    if (!membership) return null;
    
    const { data, error } = await supabase
        .from('tenant')
        .select('id, name, invite_code')
        .eq('id', membership.tenant_id)
        .single();

    console.log("getTenant2: "+JSON.stringify(data));

    if (error) throw error;
    return mapTenant(data);
}

// rpc = remote procedure call
export async function createTenant(name: string): Promise<Tenant> {
    const { data, error } = await supabase.rpc('create_tenant',{ tenant_name: name });
    if (error) throw error;
    return mapTenant(data);
}

export async function joinTenant(code: string): Promise<Tenant> {
    const { data, error } = await supabase.rpc('join_tenant', { code: code.trim() });
    if (error) throw error;
    return mapTenant(data);
}

export async function regenerateInviteCode(): Promise<string> {
    const { data, error } = await supabase.rpc('regenerate_invite_code');
    if (error) throw error;
    return data as string;
}