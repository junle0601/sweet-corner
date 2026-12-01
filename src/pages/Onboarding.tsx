import {  useState, type FormEvent } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import './Onboarding.css';

type Mode = 'choose' | 'create' | 'join';

export default function Onboarding() {
    const { tenant, createTenant, joinTenant } = useAuth();
    const navigate = useNavigate();

    const [mode, setMode] = useState<Mode>('choose');
    const [name, setName] = useState('');
    const [code, setCode] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    // Already paired up -- nothing to do here.
    // replace attribute is to make sure the current page in browser history is REPLACED by the new one, so if the user clicks the browser's back button,
    // they won't get back to this onboarding page again.
    if (tenant) return <Navigate to="/calendar" replace />;

    const handleCreate = async (e: FormEvent) => {
        e.preventDefault();
        setError(null);
        setSubmitting(true);
        try {
            await createTenant(name || 'Our Corner');
            navigate('./calendar');
        }
        catch (err) {
            setError(err instanceof Error ? err.message : '创建失败，请再试一次');
        } finally {
            setSubmitting(false);
        }
    };

    const handleJoin = async (e: FormEvent) => {
        e.preventDefault();
        setError(null);
        setSubmitting(true);
        try {
            await joinTenant(code);
            navigate('/calendar');
        } catch (err) {
            setError(err instanceof Error ? err.message : '邀请码不正确或已失效');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="onboarding-page">
            <div className="onboarding-card">
                <p className="onboarding-card__heart" aria-hidden="true">
                    ♡
                </p>
                <h1 className="onboarding-card__title">在这里创建属于你们的角落</h1>
                <p className="onboarding-card__subtitle">创建一个新角落，或用邀请码加入另一半已经建好的角落</p>
                
                {mode === 'choose' && (
                    <div className="onboarding-card__choices">
                        <button className="btn btn-primary" onClick={() => setMode('create')} type="button">
                            创建新角落
                        </button>
                        <button className="btn btn-ghost" onClick={() => setMode('join')} type="button">
                            使用邀请码
                        </button>
                    </div>
                )}
                
                {mode === 'create' && (
                    <form className="onboarding-card__form" onSubmit={handleCreate}>
                        <label className="onboarding-card__field">
                            <span>给你们的角落取个名字</span>
                            <input 
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Our Corner" 
                            />
                        </label>
                        {error &&  <p className="onboarding-card__error">{error}</p>}
                        <button className="btn btn-primary" type="submit" disabled={submitting}>
                            {submitting ? '创建中...' : '点击创建角落 ♡'}
                        </button>
                        <button type="button" className="onboarding-card__back" onClick={() => setMode('choose')}>
                            ← 返回
                        </button>
                    </form>
                )}

                {mode === 'join' && (
                    <form className="onboarding-card__form" onSubmit={handleJoin}>
                        <label className="onboarding-card__field">
                            <span>邀请码</span>
                            <input 
                                type="text"
                                value={code}
                                onChange={(e) => setCode(e.target.value)}
                                placeholder="填入8位邀请码" 
                                required
                            />
                        </label>
                        {error && <p className="onboarding-card__error">{error}</p>}
                        <button type="submit" className="btn btn-primary" disabled={submitting}>
                            {submitting ? '加入中...' : '加入角落 ♡'}
                        </button>
                        <button type="button" className="onboarding-card__back" onClick={() => setMode('choose')}>
                            ← 返回        
                        </button>
                    </form>
                )}
               



            </div>
        </div>
    );
}