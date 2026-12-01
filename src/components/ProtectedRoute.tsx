import { Navigate, useLocation } from "react-router-dom";
import type { ReactNode } from "react";
import { useAuth } from "../context/AuthContext";

// Redirects to login if there's no session yet.
// { children } is destructuring method
// can think of it like :
/* 
    function RequireAuth(props) {
        const children = props.children;
    }

so { children } is extracting props.children
*/
// for right side { children: ReachNode}, this is a TS type definition
// This component accepts renderable React content as its children.
export function RequireAuth({ children }: { children: ReactNode }) {
    console.log("require auth");
    const { session, loading } = useAuth();
    const location = useLocation();

    if (loading) return <PageSpinner />;
    if (!session) return <Navigate to="/login" replace state={{ from: location.pathname }} />;

    return <>{children}</>;
}

//  Redirects to onboarding if the signed-in user hasn't created/ joined a tenant yet.
export function RequireTenant({ children }: {children: ReactNode}) {
    console.log("reach require tenant");
    const { session, tenant, loading } = useAuth();
    console.log("tenant: "+tenant);
    const location = useLocation();

    if (loading) return <PageSpinner />;
    if (!session) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
    if (!tenant) return <Navigate to="/onboarding" replace />;

    return <>{children}</>;
}

// ensure unauthenticated user from accessing the private pages
// export default function ProtectedRoute({ children }: {children: ReactNode}){
//     const { isLoggedIn } = useAuth();
//     const location = useLocation();

//     if(!isLoggedIn){
//         return <Navigate to="/" replace state={{ from: location.pathname}}/>;
//     }
//     return <>{children}</>;
// }


// Spinner for loading
function PageSpinner() {
    return (
        <div style={{ padding: '80px 20px', textAlign: 'center', color: 'var(--ink-soft)'}}>
            加载中...
        </div>
    )
}