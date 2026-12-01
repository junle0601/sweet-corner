import { useRef, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AddActivityModal from "../components/AddActivityModal";
import { listActivities } from "../services/activityService";
import  type { Activity } from "../types";
import { useAuth } from "../context/AuthContext";
import './Activity.css'

export default function Activity() {
    // standard way to grab a direct reference to a physical DOM element in React so can manipulate it without triggering a re-render.
    // useRef : creates a persistent ref obj that keeps its value across component re-renders. contains a single property : .current
    // HTMLDivElement: TypeScript Generic tells ts this ref will points to <div> element.
    // Set the initial value to null, is a strict requirement in React because the actual physical <div> element doesn't exist yet when the 
    // component starts rendering. React will auto populate it with the real element once it mounts to the screen.
    const scrollerRef = useRef<HTMLDivElement>(null);
    const navigate = useNavigate();
    const { tenant } = useAuth();
    const [activities, setActivities] = useState<Activity[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showAddModal, setShowAddModal] = useState(false);


    const loadActivities = () => {
        setLoading(true);
        listActivities()
                //.then() will exec after listActivities() successfully finishes. .then(), .catch(), .fianlly() all these are the functions of Promise
                    .then((data) => setActivities(data))
                    .catch((err) => setError(err instanceof Error ? err.message : '加载失败'))
                    .finally(() => setLoading(false));
    }

    useEffect(() => {
        //active is used to prevent state updates after the component has been unmounted.
    //    let active = true;
        loadActivities();
       
        
        //clean up func: React calls it when the effects needs to be cleaned up, when unmounted.
        return () => {
      //      active = false;
        };
    }, []);

    // image carousel
    // (dir: 1 | -1) : leverages ts literal union types, strictly forces the func to only accept 1 (for scrolling forward/right) or
    // -1 for (scrolling backward/left). This prevents from accidentally passing random numbers or string into func
    const scrollByCard = (dir: 1 | -1) => {
        // ? = optional chaining : if scrolling element isn't mounted on the screen yet (meaning current = null), the code will
        // safely halt instead of crashing app with Type error.
        // if dir = 1, scroll right by 320px, if -1, scroll left by 320px
        scrollerRef.current?.scrollBy({ left: dir * 320, behavior: 'smooth'});
    };

    const handleCreated = () => {
        setShowAddModal(false);
        loadActivities();   
    }

    return (
        <div className="activity-page">
            <div className="container">
                <div className="activity-page__head">
                    <div>
                        <p className="eyebrow">PLANNING AHEAD</p>
                        <h1 className="activity-page__title">
                            活动
                        </h1>
                        <p className="activity-page__subtitle">
                            期待已久的二人世界
                        </p>
                    </div>
                    <button 
                        className="activity-page__add"
                        onClick={() => setShowAddModal(true)}
                        aria-label="新增活动"
                        type="button"
                        >
                        +
                    </button>
                </div>

                {error && <p className="activity-page__error">加载失败</p>}
                {!loading && !error && activities.length === 0 && (
                    <p className="activity-page__empty">还没有安排任何活动，快去添加一个吧 ♡</p>
                )}


                <div className="activity-scroller-wrap">
                    {/* attch the scroller using ref attribute to activate scrolling */}
                    <div className="activity-scroller" ref={scrollerRef}>
                        {activities.map((activity) => (
                            <button
                                key={activity.id}
                                className="activity-card"
                                onClick={() => navigate(`/activity/${activity.id}`)}
                                type="button"
                            >
                                <div className="activity-card__image-wrap">
                                    <img src={activity.image} alt={activity.titleZh} className="activity-card__image" />
                                    <span className={`activity-card__status activity-card__status--${activity.status}`}>
                                        {activity.statusLabel}
                                    </span>
                                </div>
                                <div className="activity-card__body">
                                    <p className="activity-card__date">{activity.date}</p>
                                    <h3 className="activity-card__title">{activity.titleZh}</h3>
                                    <p className="activity-card__location">
                                        <span aria-hidden="true">📍</span> {activity.location}
                                    </p>
                                    <p className="activity-card__desc">{activity.description}</p>
                                </div>
                            </button>
                        ))}
                        <div className="activity-scroller__end" aria-hidden="true"/>
                    </div>
                    
                    {activities.length > 0 && (
                        <button  
                            className="activity-scroller__arrow"
                            onClick={() => scrollByCard(1)}
                            aria-label="查看更多"
                            type="button">
                                →
                        </button>
                    )}
                </div>
            </div>

            {showAddModal && tenant && (
                <AddActivityModal tenantId={tenant.id} onClose={() => setShowAddModal(false)} onCreated={handleCreated}  />
            )}


            
        </div>
    );
}