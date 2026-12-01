import { useRef, useState, type FormEvent } from "react";
import { createActivityWithQuestions, QUESTION_TYPE_LABELS, type QuestionType, type QuestionDraft, CHOICE_TYPES } from "../services/activityService";
import './AddActivityModal.css';

interface AddActivityModalProps {
    tenantId: string;
    onClose: () => void;
    onCreated: () => void; // parent just refetches the list - simpler than reshaping the returned id into a full Activity
}

// get the keys only here
// TS normally sees Object.keys() as string[], so here teell TS explicitly.
const QUESTION_TYPES = Object.keys(QUESTION_TYPE_LABELS) as QuestionType[];

function emptyQuestion(): QuestionDraft {
    return { question: '', questionType: 'textarea', choices: [''], required: true};
}
export default function AddActivityModal({ tenantId, onClose, onCreated }: AddActivityModalProps) {
    const [preview, setPreview] = useState<string | null>(null);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [titleZh, setTitleZh] = useState('');
    const [titleEn, setTitleEn] = useState('');
    const [date, setDate] = useState('');
    const [location, setLocation] = useState('');
    const [description, setDescription] = useState('');
    const [requiresResponse, setRequiresResponse] = useState(false);
    const [questions, setQuestions] = useState<QuestionDraft[]>([emptyQuestion()]);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setImageFile(file);
        setPreview(URL.createObjectURL(file));
    };

    // Partial<> allow me to provide any subset of properties without requiring all properties.
    const updateQuestion = ( idx: number, patch: Partial<QuestionDraft> ) => {
        // path comes after q, if both contain same property, the later one wins, it will overwrite q.
        setQuestions((prev) => prev.map((q, i) => (i === idx ? { ...q, ...patch } : q)));
    };

    const addQuestion = () => setQuestions((prev) => [ ...prev, emptyQuestion()]);

    const removeQuestion = (idx: number) => {
        setQuestions((prev) => (prev.length === 1 ? prev : prev.filter((_, i) => i !== idx)));
    }

    const updateChoice = (qIdx: number, cIdx: number, value: string) => {
        setQuestions((prev) => 
            prev.map((q, i) => (i === qIdx ? { ...q, choices: q.choices.map((c, j) => (j === cIdx ? value : c))} : q))
        );
    };

    const addChoice = (qIdx: number) => {
        setQuestions((prev) => prev.map((q, i) => (i === qIdx ? { ...q, choices: [ ...q.choices, '']} : q)));
    };

    const removeChoice = (qIdx: number, cIdx: number) => {
        setQuestions((prev) => 
            prev.map((q, i) =>
                i === qIdx ? { ...q, choices: q.choices.length === 1 ? q.choices : q.choices.filter((_, j) => j !== cIdx )} : q
            )
        );
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!titleZh.trim()) return;

        if (requiresResponse) {
            const missingChoices = questions.find(
                // .every() will ask does every item in the array satisfy the condition.
                (q) => q.question.trim() && CHOICE_TYPES.includes(q.questionType) && q.choices.every((c) => !c.trim())
            );
            if (missingChoices) {
                setError(` ${missingChoices.question} 至少需要一个选项`);
                return;
            }
        }

        setSaving(true);
        setError(null);

        try {
            await createActivityWithQuestions({
                tenantId,
                date,
                titleZh: titleZh.trim(),
                titleEn: titleEn.trim(),
                location: location.trim(),
                description: description.trim(),
                imageFile,
                requiresResponse,
                questions: requiresResponse ? questions : [],
            });
            onCreated();
        } catch (err) {
            setError(err instanceof Error ? err.message : "创建失败，请再试一次");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="add-activity__backdrop" role="presentation" onClick={onClose}>
            <div 
                className="add-activity"
                role="dialog"
                aria-modal="true"
                aria-labelledby="add-activity-title"
                onClick={(e) => e.stopPropagation()}
            >
                <button className="add-activity__close" onClick={onClose} aria-label="关闭" type="button">
                    ×
                </button>
                <p className="eyebrow">NEW ACTIVITY</p>
                <h3 id="add-activity-title" className="add-activity__title">
                    新增活动
                </h3>

                <form className="add-activity__form" onSubmit={handleSubmit}>
                    <button type="button" className="add-activity__dropzone" onClick={() => fileInputRef.current?.click()}>
                        {preview ? (
                            <img src={preview} alt="预览图" className="add-activity__preview" />
                        ) : (
                            <>
                            <span className="add-activity__dropzone-icon" aria-hidden="true">
                                🖼️
                            </span>
                            <span>点击选择封面图片</span>
                            </>
                        )}
                    </button>
                    <input type="file" ref={fileInputRef} accept="image/*" onChange={handleFileChange} hidden />

                    <div className="add-activity__row">
                        <label className="add-activity__field">
                            <span>标题 (中文)</span>
                            <input type="text" value={titleZh} onChange={(e) => setTitleZh(e.target.value)} required />
                        </label>
                        <label className="add-activity__field">
                            <span>Title (English)</span>
                            <input type="text" value={titleEn} onChange={(e) => setTitleEn(e.target.value)} />
                        </label>
                    </div>

                    <div className="add-activity__row">
                        <label className="add-activity__field">
                            <span>日期</span>
                            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                        </label>
                        <label className="add-activity__field">
                            <span>地点</span>
                            <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} />
                        </label>
                    </div>

                    <label className="add-activity__field">
                        <span>描述</span>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={3}
                            placeholder="这次活动是关于..."
                        />
                    </label>
                     
                     <label className="add-activity__toggle">
                        <input 
                            type="checkbox"
                            checked={requiresResponse}
                            onChange={(e) => setRequiresResponse(e.target.checked)} 
                        />
                        <span>需要对方填写回复</span>
                     </label>

                    {requiresResponse && (
                        <div className="add-activity__questions">
                            <span className="add-activity__field-label">回复问题</span>

                            {questions.map((q, qIdx) => {
                                const needsChoices = CHOICE_TYPES.includes(q.questionType);
                                return (
                                    <div className="add-activity__question-card">
                                        <div className="add-activity__question-row">
                                            <input 
                                                type="text" 
                                                value={q.question}
                                                onChange={(e) => updateQuestion(qIdx, { question: e.target.value })}
                                                placeholder={`问题 ${qIdx + 1}`}
                                            />
                                            <select 
                                                className="add-activity__type-select"
                                                value={q.questionType}
                                                onChange={(e) => 
                                                    updateQuestion(qIdx, {
                                                        questionType: e.target.value as QuestionType,
                                                        choices: [''],
                                                    })
                                                }
                                            >
                                                {QUESTION_TYPES.map((t) => (
                                                    <option key={t} value={t}>
                                                        {QUESTION_TYPE_LABELS[t]}
                                                    </option>
                                                ))}
                                            </select>
                                            <button 
                                                className="add-activity__question-remove"
                                                type="button"
                                                onClick={() => removeQuestion(qIdx)}
                                                aria-label="删除这个问题"   
                                                disabled={questions.length === 1} 
                                            >
                                                ×
                                            </button>
                                        </div>

                                        <label className="add-activity__required-toggle">
                                            <input 
                                                type="checkbox"
                                                checked={q.required}
                                                onChange={(e) => updateQuestion(qIdx, { required: e.target.checked })} 
                                            />
                                            <span>必填</span>
                                        </label>

                                        {needsChoices && (
                                            <div className="add-activity__choices">
                                                {q.choices.map((choice, cIdx) => (
                                                    <div className="add-activity__choice-row">
                                                        <input 
                                                            type="text"
                                                            value={choice}
                                                            onChange={(e) => updateChoice(qIdx, cIdx, e.target.value)}
                                                            placeholder={`选项 ${cIdx + 1}`}
                                                        />
                                                        <button 
                                                            className="add-activity__choice-remove"
                                                            type="button"
                                                            onClick={() => removeChoice(qIdx, cIdx)}
                                                            aria-label="删除这个选项"
                                                            disabled={q.choices.length === 1}
                                                        >
                                                            ×
                                                        </button>
                                                    </div>
                                                ))}
                                                <button 
                                                    className="add-activity__add-choice"
                                                    type="button"
                                                    onClick={() => addChoice(qIdx)}    
                                                >
                                                   + 添加选项
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}

                            <button className="add-activity__add-question" type="button" onClick={addQuestion}>
                                + 添加问题
                            </button>

                        </div>
                    )}

                    {error && <p className="add-activity__error">{error}</p>}

                    <div className="add-activity__actions">
                        <button className="btn btn-ghost" type="button" onClick={onClose}>
                            取消
                        </button>
                        <button className="btn btn-primary" type="submit" disabled={saving}>
                            {saving ? '创建中...' : '创建活动'}
                        </button>
                    </div>



                </form>

            </div>
        </div>
    )


}