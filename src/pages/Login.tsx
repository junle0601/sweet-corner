import { useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import './Login.css';

type Mode = 'signin' | 'signup';

export default function Login() {
    const { signIn, signUp } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const redirectedFrom = (location.state as { from?: string } | null)?.from;

    const [mode, setMode] = useState<Mode>('signin');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [displayName, setDisplayName] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [signupDone, setSignupDone] = useState(false);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError(null);
        setSubmitting(true);
        try {
            if (mode == 'signin') {
                console.log("signing in");
                await signIn(email, password);
                navigate(redirectedFrom ?? '/onboarding');
            }
            else{
                await signUp(email, password, displayName || email.split('@')[0]);
                setSignupDone(true);
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : '出了点问题，请再试一次');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-card">
                <p className="login-card__heart" aria-hidden="true">
                    ♡
                </p>
                <h1 className="login-card__title">我们的角落</h1>

                {signupDone ? (
                <div className="login-card__notice">
                    <p>注册成功！请检查邮箱完成验证，然后回来登录。</p>
                    <button className="btn btn-ghost" onClick={() => { setMode('signin'); setSignupDone(false); }}>
                        返回登录
                    </button>
                </div> ) : (
                    <>
                    <div className="login-card__tabs">
                        <button
                            type="button"
                            className={'login-card__tab' + (mode === 'signin' ? ' login-card__tab--active' : '')}
                            onClick={() => setMode('signin')}
                        >
                            登录
                        </button>
                        <button
                            type="button"
                            className={'login-card__tab' + (mode === 'signup' ? ' login-card__tab--active' : '')}
                            onClick={() => setMode('signup')}
                        >
                            注册
                        </button>
                    </div>

                    <form className="login-card__form" onSubmit={handleSubmit}>
                        {mode === 'signup' && (
                            <label className="login-card__field">
                                <span>昵称</span>
                                <input 
                                    type="text" 
                                    value={displayName}
                                    onChange={(e) => setDisplayName(e.target.value)}
                                    placeholder="怎么称呼你呢？"
                                />
                            </label>
                        )}

                        <label className="login-card__field">
                            <span>邮箱</span>
                            <input 
                                type="email"
                                value={email} 
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                placeholder="you@example.com"
                            />
                        </label>
                        <label className="login-card__field">
                            <span>密码</span>
                            <input 
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)} 
                                required
                                minLength={6}
                                placeholder="至少6位"
                            />
                        </label>

                        {error && <p className="login-card__error">{error}</p>}

                        <button type="submit" className="btn btn-primary login-card__submit" disabled={submitting}>
                            {submitting ? '处理中...' : mode === 'signin' ? '登录' : '注册'}
                        </button>
                    </form>
                    </>
                )}
            </div>
        </div>
    );
}