import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabaseClient';
import { createTenant as createTenantRpc, getMyTenant, joinTenant as joinTenantRpc, type Tenant } from '../services/tenantService';

// interface AuthContextValue {
//     isLoggedIn: boolean;
//     login: () => void;
//     logout: () => void;
// }

interface AuthContextValue {
    session: Session | null;
    user: User | null;
    tenant: Tenant | null;
    loading: boolean; //true while the initial session/tenant check is on going.
    signUp: (email: string, password: string, displayName: string) => Promise<void>;
    signIn: (email: string, password: string) => Promise<void>;
    signOut: () => Promise<void>;
    createTenant: (name: string) => Promise<void>;
    joinTenant: (code: string) => Promise<void>;
    refreshTenant: () => Promise<void>;
}

// createContext allows to make data available to many components without manually passing it through props.
const AuthContext = createContext<AuthContextValue | undefined>(undefined);

// ReactNode is a TS type representing things Reach can render.
export function AuthProvider({ children }: {children: ReactNode}) {
    //useState return [ currentValue, functionToUpdateValue ]
    // [] syntax is being used to extract values from an array so it is called array destructuring
    // const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);

    const [session, setSession] = useState<Session | null>(null);
    const [tenant, setTenant] = useState<Tenant | null>(null);
    const [loading, setLoading] = useState(true);

    const loadTenant = async () => {
        try {
            setTenant(await getMyTenant());
        }
        catch {
            setTenant(null);
        }
    };

    useEffect(() => {
        let active = true;

        // then() = when the Promise finishes, execute this func. use then() because it's inside the useEffect callback which itself isn't declared async
        supabase.auth.getSession().then(async ({ data }) => {
            if (!active) return;
            setSession(data.session);
            if (data.session) await loadTenant();
            setLoading(false);
        });

        // tells me whenever the authentication state changes in the future
        // _event, _ is to indicate intentionally unused. (event describe what happened)
        const { data: listener } = supabase.auth.onAuthStateChange(async ( _event, nextSession ) => {
            setSession(nextSession);
            if (nextSession) {
                await loadTenant();
            }
            else {
                setTenant(null);
            }
        });

        //Cleanup func, calls when the effect is cleaned up, such as when the component unmounts.
        return () => {
            active = false;
            // The listener keeps listening for authentication events, need to unsubscribe to prevent accumulating listeners
            listener.subscription.unsubscribe();
        };
    }, []);

    const signUp = async (email: string, password: string, displayName: string) => {
        const { error } = await supabase.auth.signUp({
            email,
            password,
            // supabase stores this in the user's authentication metadata.
            options: { data: { display_name: displayName }},
        });
        if (error) throw error;
    };

    const signIn = async (email: string, password: string) => {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
    };

    const signOut = async () => {
        await supabase.auth.signOut();
        setTenant(null);
    };

    const createTenant = async (name: string) => {
        const newTenant = await createTenantRpc(name);
        setTenant(newTenant);
    };

    const joinTenant = async (code: string) => {
        const joined = await joinTenantRpc(code);
        setTenant(joined);
    }

    const value: AuthContextValue = {
        session,
        user: session?.user ?? null,
        tenant,
        loading,
        signUp,
        signIn,
        signOut,
        createTenant,
        joinTenant,
        // public name : refreshTenant link to loadTenant func
        refreshTenant: loadTenant,
    };



    // const value = useMemo(
    //     () => ({
    //         isLoggedIn,
    //         login: () => setIsLoggedIn(true),
    //         logout: () => setIsLoggedIn(false)
    //     }),
    //     [isLoggedIn]
    // );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(){
    const ctx = useContext(AuthContext);
    if(!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
}

// DB pw: XOzNW7as5i3jmSyg