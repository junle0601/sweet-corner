import {  useEffect, useMemo, useState, useRef, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { 
    getActivity,
    getMyAnswers,
    getMyRsvp,
    isAnswerEmpty,
    listActivityQuestions,
    submitActivityAnswers,
    submitActivityRsvp,
    type ActivityQuestion,
    type AnswerValue,

 } from "../services/activityService";
import {
    getRespondentAnswers,
    listRespondents,
    type Respondent,
    type AnsweredQuestion,
} from "../services/activityResponsesService";
import './ActivityDetail.css'
import type { Activity } from "../types";
import { useAuth } from "../context/AuthContext";

const PAGE_SIZE = 10;

function formatAnswerDisplay(q: AnsweredQuestion): string {
    if (q.answer === null) return '（未填写）';
    if (Array.isArray(q.answer)) return q.answer.length > 0 ? q.answer.join(', ') : '（未选择）';
    return q.answer.trim().length > 0 ? q.answer : '（未填写）';
}

function formatRespondedAt(iso: string): string {
    return new Date(iso).toLocaleDateString('zh-CN', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}


function stringAnswer(value: AnswerValue | undefined): string {
    return typeof value === 'string' ? value : '';
}

function arrayAnswer(value: AnswerValue | undefined): string[] {
    return Array.isArray(value) ? value : [];
}


export default function ActivityDetail() {
    // React router hook that extracts dynamic URL params. 
    // example: /activities/act-123, id will auto hold the string value "act-123".
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [activeTab, setActiveTab] = useState<'mine' | 'responses'>('mine');
    const [respondents, setRespondents] = useState<Respondent[]>([]);
    const [respondentsLoading, setRespondentsLoading] = useState(false);
    const [respondentsError, setRespondentsError] = useState<string | null>(null);
    const [respondentsLoaded, setRespondentsLoaded] = useState(false);
    const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
    const [selectedAnswers, setSelectedAnswers] = useState<AnsweredQuestion[]>([]);
    const [selectedLoading, setSelectedLoading] = useState(false);
    const [responsePage, setResponsePage] = useState(0); // separate from 'page', which belongs to the 'my response' form

    const [activity, setActivity] = useState<Activity | null>(null);
    const [questions, setQuestions] = useState<ActivityQuestion[]>([]);
    const [answers, setAnswers] = useState<Record<string, AnswerValue>>({}); // keyed by question id
    const [attending, setAttending] = useState<'yes' | 'no' | ''>('');
    const [alreadySubmitted, setAlreadySubmitted] = useState(false);

    const [loading, setLoading] = useState(true);
   // const [notFound, setNotFound] = useState(true);
    const [page, setPage] = useState(0);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [justSubmitted, setJustSubmitted] = useState(false);

    const [noButtonEscaped, setNoButtonEscaped] = useState(false);

    const formRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if(!id) return;
        let active = true;

        Promise.all([getActivity(id), listActivityQuestions(id), getMyAnswers(id), getMyRsvp(id)])
            .then(([act, qs, myAnswers, myRsvp]) => {
                if (!active) return;
                if (!act) {
                    // setNotFound(true);
                    return;
                }
                setActivity(act);
                setQuestions(qs);
                // Object.fromEntries() converts an array/iterable pf [key, value] pairs into a normal JS obj.
                //Map has an .entries() method, each entry is a 2-item array
                /*
                    suppose have:
                    const entries = [
                        ["q1", "Yes"],
                        ["q2", "No"],
                        ["q3", "Maybe"]
                    ];

                    Then Object.fromEntries(entries) will get:
                    {
                        q1: "Yes",
                        q2: "No",
                        q3: "Maybe"
                    }
                */
                if (myAnswers.size > 0) setAnswers(Object.fromEntries(myAnswers));
                if (myRsvp) setAttending(myRsvp);
                if (myAnswers.size > 0 || myRsvp) setAlreadySubmitted(true);
            })
            // .catch(() => active && setNotFound(true))
            .finally(() => active && setLoading(false));

        return () => {
            active = false;
        };
    }, [id]);

    const isCreator = Boolean(activity && user && activity.created_by === user.id);

    // Load the respondent list the first time the creator opens the tab -
    // not eagerly on mount, since non-creators never needs this query at all.
    useEffect(() => {
        if (activeTab !== 'responses' || !id || !isCreator || respondentsLoaded) return;
        let active = true;
        setRespondentsLoading(true);
        setRespondentsError(null);

        listRespondents(id)
            .then((list) => {
                if (!active) return;
                setRespondents(list);
                setRespondentsLoaded(true);
                if (list.length > 0) setSelectedUserId(list[0].userId);
            })
            .catch((err) => active && setRespondentsError(err instanceof Error ? err.message : '加载失败'))
            .finally(() => active && setRespondentsLoading(false));

        return () => {
            active = false;
        };
    }, [activeTab, id, isCreator, respondentsLoaded]);

    //load the selected respondent's answers whenever the selection changes.
    useEffect(() => {
        if (!id || !selectedUserId) return;
        let active = true;
        setSelectedLoading(true);
        setResponsePage(0);

        getRespondentAnswers(id, selectedUserId)
            .then((list) => active && setSelectedAnswers(list))
            .catch(() => active && setSelectedAnswers([]))
            .finally(() => active && setSelectedLoading(false));

        return () => {
            active = false;
        };
    }, [id, selectedUserId]);

    const totalPages = Math.max(1, Math.ceil(questions.length / PAGE_SIZE));

    // Take only the questions that belong to the current page, and remmeber that result until questions
    // or page changes.
    // .slice() extracts part of an array, start at index a and take elements until, but not inclluding index b.
    const pageQuestions = useMemo(
        () => questions.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE),
        [questions, page]
    );

    //response
    const responseTotalPages = Math.max(1, Math.ceil(selectedAnswers.length / PAGE_SIZE));
    const responsePageQuestions = useMemo(
        () => selectedAnswers.slice(responsePage * PAGE_SIZE, responsePage * PAGE_SIZE + PAGE_SIZE),
        [selectedAnswers, responsePage]
    );

    useEffect(() => {
        if (formRef.current) {
            formRef.current.scrollIntoView({
                behavior: 'smooth',
                block: 'start',
            });
        }
    }, [page]);

    if (loading) {
        return (
            <div className="activity-detail activity-detail--empty">
                <div className="container">
                    <p>加载中...</p>
                </div>
            </div>
        );
    }

    if(!activity) {
        return (
            <div className="activity-detail activity-detail--empty">
                <div className="container">
                    <p>不好意思😬，找不到这个活动～</p>
                    <Link to="/activity" className="btn btn-ghost">
                        返回活动列表
                    </Link>
                </div>
            </div>
        );
    }

    const setSingleAnswer = (questionId: string, value: string) => {
        // [questionId] = use the value inside questionId as the property name, exp: "q3"
        setAnswers((prev) => ({ ...prev, [questionId]: value}));
    };

    //This is to decide whether the checkbox should be ticked or emptied.
    const toggleMultiAnswer = (questionId: string, choice: string) => {
        setAnswers((prev) => {
            const current = arrayAnswer(prev[questionId]);
            const next = current.includes(choice) 
            ? current.filter((c) => c !== choice) 
            : [...current, choice];

            return { ...prev, [questionId]: next};
        });
    };

    // e = Event.
    // When user interacts with Webpage, browser auto creates a massive obj full of data about that action.
    // React intercepts this and passes it as thhe first arg (usually named e or event) into the custom function.
    //FormEvent represents any event triggered by HTML form element (<form>, <input>, <textarea>, <select>)
    const handleSubmit = async(e: FormEvent) => {
        e.preventDefault();
        if (!id || !attending) return;

        const missingRequired = questions.find((q) => q.required && isAnswerEmpty(answers[q.id] ?? ''));
        if (missingRequired) {
            const idx = questions.indexOf(missingRequired);
            setPage(Math.floor(idx / PAGE_SIZE));
            setError(`还有必填的问题没有完成：${missingRequired.question}`);
            return;
        }

        setError(null);
        setSubmitting(true);
        try {
            await Promise.all([
                submitActivityRsvp(id, attending),
                submitActivityAnswers(
                    questions.map((q) => ({ questionId: q.id, num: q.num, answer: answers[q.id] ?? (q.questionType === 'multiple_choice' ? [] : '')})), id, attending
                ),
            ]);
            setJustSubmitted(true);
            setAlreadySubmitted(true);
        } catch (err) {
            setError(err instanceof Error ? err.message : '提交失败，再试一次吧～');
        } finally {
            setSubmitting(false);
        }
    };

    const renderQuestionInput = (q: ActivityQuestion) => {
        switch (q.questionType) {
            case 'date' :
                return (
                    <input 
                        type="date"
                        value={stringAnswer(answers[q.id])}
                        onChange={(e) => setSingleAnswer(q.id, e.target.value)}
                        required={q.required} 
                    />
                );
            
            case 'dropdown' :
                return (
                    <select 
                        value={stringAnswer(answers[q.id])}
                        onChange={(e) => setSingleAnswer(q.id, e.target.value)}
                        className="activity-detail__select"
                    >
                        <option 
                            value=""
                        >
                            请选择...
                        </option>
                        {(q.choices ?? []).map((choice) => (
                            <option key={choice} value={choice}>
                                {choice}
                            </option>
                        ))}
                    </select>
                );

            case 'single_choice' :
                return (
                    <div className="activity-detail__option-group">
                        {(q.choices ?? []).map((choice) => (
                            <label key={choice} className="activity-detail__option">
                                <input 
                                    type="radio"
                                    name={q.id}
                                    value={choice}
                                    checked={stringAnswer(answers[q.id]) === choice}
                                    onChange={() => setSingleAnswer(q.id, choice)} 
                                />
                                <span>{choice}</span>
                            </label>
                        ))}
                    </div>
                );

            case 'multiple_choice' :
                return (
                    <div className="activity-detail__option-group">
                        {(q.choices ?? []).map((choice) => (
                            <label key={choice} className="activity-detail__option">
                                <input 
                                    type="checkbox"
                                    checked={arrayAnswer(answers[q.id]).includes(choice)}
                                    onChange={() => toggleMultiAnswer(q.id, choice)} 
                                />
                                <span>{choice}</span>
                            </label>
                        ))}
                    </div>
                );

            case 'textarea' :
                default:
                    return (
                        <textarea 
                            value={stringAnswer(answers[q.id])}
                            onChange={(e) => setSingleAnswer(q.id, e.target.value)}
                            rows={3}
                            placeholder="写下你的想法"
                        />
                    );
        }
    };

    return (
        <div className="activity-detail">
            <div className="activity-detail__hero">
                <img src={activity.image} alt={activity.titleZh} />
                <div className="activity-detail__hero-overlay"></div>
            </div>

            <div className="container activity-detail__body">
                <button className="activity-detail__back"
                    onClick={() => navigate('/activity')} type="button">
                        ← 返回活动
                </button>

                <p className="activity-detail__date">{activity.date}</p>
                <h1 className="activity-detail__title">{activity.titleZh}</h1>
                <p className="activity-detail__title-en">{activity.titleEn}</p>

                <p className="activity-detail__location">
                    <span aria-hidden="true">📍</span> {activity.location}
                </p>

                <p className="activity-detail__desc">{activity.description}</p>

                {activity.requiresResponse && (
                    <div 
                        ref={formRef}
                        className="activity-detail__form-card"
                    >
                        {isCreator && (
                            <div className="activity-detail__tabs">
                                <button
                                    type="button"
                                    className={'activity-detail__tab' + (activeTab === 'mine' ? ' activity-detail__tab--active' : '')}
                                    onClick={() => setActiveTab('mine')}
                                >
                                    我的回复
                                </button>
                                <button
                                    type="button"
                                    className={'activity-detail__tab' + (activeTab === 'responses' ? ' activity-detail__tab--active' : '')}
                                    onClick={() => setActiveTab('responses')}
                                >
                                    查看回复{` (${respondents.length})` }
                                </button>
                            </div>
                        )}

                        {activeTab === 'responses' && isCreator ? (
                            <div className="activity-detail__responses">
                                {respondentsLoading && <p className="activity-detail__note">加载中...</p>}
                                {respondentsError && <p className="activity-detail__error">{respondentsError}</p>}

                                {!respondentsLoading && !respondentsError && respondents.length === 0 && (
                                    <p className="activity-detail__note">暂无回复</p>
                                )}

                                {respondents.length > 0 && (
                                    <>
                                        <div className="activity-detail__respondent-chips">
                                            {respondents.map((r) => (
                                                <button
                                                    key={r.userId}
                                                    type="button"
                                                    className={
                                                        'activity-detail__respondent-chip' +
                                                        (r.userId === selectedUserId ? ' activity-detail__respondent-chip--active' : '')
                                                    }
                                                    onClick={() => setSelectedUserId(r.userId)}
                                                >
                                                    <span>{r.attending === 'yes' ? '♡' : '-'}</span>
                                                    {r.displayName}
                                                </button>
                                            ))}
                                        </div>

                                        {selectedLoading ? (
                                            <p className="activity-detail__note">加载中...</p>
                                        ) : (
                                            <>
                                                {(() => {
                                                    const selected = respondents.find((r) => r.userId === selectedUserId);
                                                    return selected ? (
                                                        <p className="activity-detail__respondent-meta">
                                                            意愿：{selected.attending === 'yes' ? '愿意 ♡' : '再考虑一下'}, 回复于{' '}
                                                            {formatRespondedAt(selected.respondedAt)}
                                                        </p>
                                                    ) : null;
                                                })()}
                                                {/* final () means call/run this func immediately
                                                    This pattern is called an IIFE (Immediately Invoked Function Expression)
                                                */}

                                                {responsePageQuestions.length === 0 && selectedAnswers.length === 0 ? (
                                                    <p className="activity-detail__note">这个活动没有附加问题</p>
                                                ) : (
                                                    responsePageQuestions.map((q) => (
                                                        <div key={q.id} className="activity-detail__field">
                                                            <span className="activity-detail__field-label">
                                                                {q.num}. {q.question}
                                                            </span>
                                                            <p className="activity-detail__readonly-answer">{formatAnswerDisplay(q)}</p>
                                                        </div>
                                                    ))
                                                )}

                                                {responseTotalPages > 1 && selectedAnswers.length > 0 && (
                                                    <div className="activity-detail__pagination">
                                                        <button 
                                                            type="button"
                                                            className="activity-detail__page-btn"
                                                            onClick={() => setResponsePage((p) => Math.max(0, p - 1))}
                                                            disabled={responsePage === 0}
                                                        >
                                                            ← 上一页
                                                        </button>
                                                        <span className="activity-detail__page-label">
                                                            第 {responsePage + 1} / {responseTotalPages} 页
                                                        </span>
                                                        <button 
                                                            type="button"
                                                            className="activity-detail__page-btn"
                                                            onClick={() => setResponsePage((p) => Math.min(responseTotalPages - 1, p + 1))}
                                                            disabled={responsePage === responseTotalPages - 1}
                                                        >
                                                            下一页 →
                                                        </button>
                                                    </div>
                                                )}
                                            </>    
                                        )}
                                    </>
                                )}
                            </div>

                            ) : justSubmitted ? (
                            <div className="activity-detail__submitted">
                                <span aria-hidden="true">💌</span>
                                <p>收到你的回复咯～ 期待那天到来吧嘿嘿</p>
                                <button className="activity-detail__edit-btn" type="button" onClick={() => setJustSubmitted(false)}>
                                    修改回复
                                </button>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit}>
                                <div className="activity-detail__form-head">
                                    <h2 className="activity-detail__form-title">填写以下详情</h2>
                                    {questions.length > PAGE_SIZE && (
                                        <span className="activity-detail__count">共 {questions.length} 问题</span>
                                    )}
                                </div>

                                {alreadySubmitted && !justSubmitted && (
                                    <p className="activity-detail__resubmit-note">你之前回复过，可以在这里修改</p>
                                )}

                                <div className="activity-detail__field">
                                    <span className="activity-detail__field-label">你是否愿意再续前缘？</span>
                                    <div className="activity-detail__choices">
                                        <button
                                            type="button"
                                            className={
                                                'activity-detail__choice' +
                                                (attending === 'yes' ? ' activity-detail__choice--active-yes' : '')
                                            }
                                            onClick={() => setAttending('yes')}
                                        >
                                            愿意 ♡
                                        </button>
                                        {/* <button
                                            type="button"
                                            className={
                                                'activity-detail__choice' +
                                                (attending === 'no' ? ' activity-detail__choice--active-no' : '')
                                            }
                                            onClick={() => setAttending('no')}
                                        >
                                            再考虑一下😮‍💨
                                        </button> */}
                                        <button
                                            type="button"
                                            className={
                                                'activity-detail__choice' +
                                                (attending === 'no' ? ' activity-detail__choice--active-no' : '') +
                                                (noButtonEscaped ? ' activity-detail__choice--escaped' : '')
                                            }
                                            onMouseEnter={() => {
                                                setNoButtonEscaped(true);
                                            }}
                                            onClick={() => {
                                                setAttending('yes');
                                                setNoButtonEscaped(false);
                                            }}
                                        >
                                            再考虑一下😮‍💨
                                        </button>
                                    </div>
                                </div>

                                {pageQuestions.map((q) => (
                                    <div key={q.id} className="activity-detail__field">
                                        <span className="activity-detail__field-label">
                                            {q.num}. {q.question}
                                            {q.required && <span className="activity-detail__required-mark"> *</span>}  
                                        </span>
                                        {renderQuestionInput(q)}
                                    </div>
                                ))}

                                {totalPages > 1 && questions.length > 0 && (
                                    <div className="activity-detail__pagination">
                                        <button 
                                            type="button"
                                            className="activity-detail__page-btn"
                                            onClick={() => setPage((p) => Math.max(0, p - 1))}
                                            disabled={page === 0}
                                        >
                                            ← 上一页
                                        </button>
                                        <span className="activity-detail__page-label">
                                            第 {page + 1} / {totalPages} 页
                                        </span>
                                        <button 
                                            className="activity-detail__page-btn"
                                            type="button"
                                            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                                            disabled={page === totalPages - 1}
                                        >
                                            下一页 →
                                        </button>
                                    </div>
                                )}

                                {error && <p className="activity-detail__error">{error}</p>}

                                <button 
                                    type="submit" 
                                    className="btn btn-primary activity-detail__submit" 
                                    disabled={!attending || submitting}
                                >
                                    {submitting ? '提交中' : '提交回复'}
                                </button>
                            </form>
                        )}

                    </div>
                )}
            </div>
        </div>
    );

}
