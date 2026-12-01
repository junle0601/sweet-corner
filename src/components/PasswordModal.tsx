import { useState, type FormEvent } from "react";
// FormEvent represents a standard browser form submission event.
import './PasswordModal.css';

// act as blueprint for the component
// interface PasswordModalProps {
//     title: string;
//     onSubmit: (password: string) => Promise<boolean>;
//     onClose: () => void;
// }

interface PasswordModalProps {
    title: string;
    onSubmit: (password: string) => boolean;
    onClose: () => void;
}


export default function PasswordModal({ title, onSubmit, onClose }: PasswordModalProps) {
    const [password, setPassword] = useState('');
    const [error, setError] = useState(false);

    const handleSubmit = (e: FormEvent) => {
        // prevents the web browser from reloading the entire page, which is the default behaviour when a form submits.
        e.preventDefault();
        const ok = onSubmit(password);
        if(!ok){
            setError(true);
            setPassword('');
        }
    };

    return (
        // role will tells screen reader and assistive tech to ignore element's default semantic meaning and treat it strictly as vivsual layout box.
        <div className="pw-modal__backdrop" role="presentation" onClick={onClose}>
            {/* screen readers will ignore the backdrop wrapper and focus entirely on the accessible childern inside
                announce it as a dialogue pop-up window
                It will read the text element that matches the id "pw-modal-title" as the modal's primary name/heading */}
            <div 
                className="pw-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="pw-modal-title"
                onClick={(e) => e.stopPropagation()}
                >
                    {/* e.stopPropagation() is necessary because in JS, events bubble upward through HTML tree, if a user clicks inside the inner pw-modal,
                    that click event will travel up to the parent pw-modal__backdrop and trigger the close handler, causing the modal to accidentally close while the
                    user is trying to type password. e.stopPropagation() cuts the chain reaction off, ensures the clicks indide the modal card stay inside the modal card */}
                    <button 
                        className="pw-modal__close"
                        onClick={onClose}
                        aria-label="关闭"
                        type="button">
                        ×
                    </button>
                    <span className="pw-modal__lock" aria-hidden="true">
                        🔒
                    </span>
                    <h3 id="pw-modal-title" className="pw-modal__title">
                        {title}
                    </h3>
                    <p className="pw-modal__hint">请输入密码解锁这份爱意</p>

                    <form onSubmit={handleSubmit} className="pw-modal__form">
                        <input 
                            type="password"
                            value={password}
                            onChange={(e) => {
                                setPassword(e.target.value);
                                setError(false);
                            }}
                            placeholder="密码" 
                            autoFocus
                            className={'pw-modal__input' + (error ? ' pw-modal__input--error' : '')}
                        />
                        {error && <p className="pw-modal__error">密码不正确！不要乱猜leh</p>}
                        <button className="btn btn-primary pw-modal__submit" type="submit">
                            解锁 ♡
                        </button>
                    </form>

            </div>
        </div>
    );
}