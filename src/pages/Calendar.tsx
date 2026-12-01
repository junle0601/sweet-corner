import { useEffect, useState } from "react";
//import { CALENDAR_MONTH_LABEL, calendarEvents } from "../data/dummyData";
import type { CalendarEvent } from "../types";
import './Calendar.css'
//import { useAsyncError } from "react-router-dom";
import { listCalendarEvents } from "../services/calendarService";

//const WEEKDAYSEN = ['M', 'T', 'W', 'T', 'F', 'S' , 'S'];
const WEEKDAYSZH = ['一', '二', '三', '四', '五', '六' , '日'];

function daysInMonth(year: number, month1to12: number) {
    //this is the method to get the total day in a month.
    return new Date(year, month1to12, 0).getDate();
}

function leadingBlanks(year: number, month1to12: number) {
    // getDay() will return the standard weekday index where Sunday is 0, saturday is 6
    const jsDay = new Date(year, month1to12 - 1, 1).getDay();
    // this will shift the day so that monday becomes 0 and sunday becomes 6
    return (jsDay + 6) % 7
}

// Later in backend, it will calculate and arrange every months and bring it to frontend.
// September 2026 starts on a Tuesday, so the grid's first cell (Monday) is empty
// and the month has 30 days.
//const LEADING_BLANKS = 1;
//const DAYS_IN_MONTH = 30;

function buildGrid(year: number, month1to12: number): (number | null)[] {
    const cells: (number | null)[] = Array(leadingBlanks(year, month1to12)).fill(null);
    for (let day = 1; day <= daysInMonth(year, month1to12); day++){
        cells.push(day);
    }

    while(cells.length % 7 !== 0){
        cells.push(null);
    }
    return cells;
}

// function eventsForDay(day: number): CalendarEvent[] {
//     return calendarEvents.filter((ev) => ev.day === day);
// }

export default function Calendar() {
    const today = new Date();
    const [year, setYear] = useState(today.getFullYear());
    const [month, setMonth] = useState(today.getMonth() + 1); // 1 - 12
    const [events, setEvents] = useState<CalendarEvent[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let active = true;
        setLoading(true);
        setError(null);


        listCalendarEvents(year, month)
            .then((data) => active && setEvents(data))
            .catch((err) => active && setError(err instanceof Error ? err.message : '加载失败'))
            .finally(() => active && setLoading(false));

        return () => {
            active = false;
        };
    }, [year, month]);

    const goPrev = () => {
        if (month === 1) {
            setYear((y) => y - 1);
            setMonth(12);
        } else {
            setMonth((m) => m - 1);
        }
    };

    const goNext = () => {
        if (month === 12) {
            setYear((y) => y + 1);
            setMonth(1);
        } else {
            setMonth((m) => m + 1);
        }
    };

    const cells = buildGrid(year, month);
    const eventsByDay = new Map<number, CalendarEvent>();
    events.forEach((ev) => eventsByDay.set(ev.day, ev));


    return (
        <div className="calendar-page">
            <div className="container">
                <div className="calendar-page__head">
                    <button className="calendar-page__nav" onClick={goPrev} aria-label="上个月" type="button">
                        ←
                    </button>
                    <h1 className="calendar-page__title">
                        {year} {month}月
                    </h1>
                    <button className="calendar-page__nav" onClick={goNext} aria-label="下个月" type="button">
                        →
                    </button>
                </div>

                {error && <p className="calendar-page__error">加载错误</p>}

                <div className="calendar-grid" aria-busy={loading}>
                    <div className="calendar-grid__weekdays">
                        {WEEKDAYSZH.map((d, i) => (
                            <div key={`${d}-${i}`} className="calendar-grid__weekday">
                                {d}
                            </div>
                        ))}
                    </div>

                    <div className="calendar-grid__cells">
                        {cells.map((day, idx) => {
                            const primary = day ? eventsByDay.get(day) : undefined;
                            // Boolean() converts primary into a true/false value.
                            const hasEvent = Boolean(primary);
                            return (
                                <div
                                    key={idx}
                                    className={
                                        'calendar-cell' +
                                        // ! is the non-null assertion : tells ts that I know primary isn't null/undefined here.
                                        (hasEvent ? ` calendar-cell--filled calendar-cell--${primary!.color}` : '')
                                    }>
                                        {day && (
                                            // React fragment group multiple elements without creating another HTML element.
                                            <>
                                            <span className="calendar-cell__day">
                                                {/* Convert the numbers into 2 digit string */}
                                                {String(day).padStart(2, '0')}
                                            </span>
                                            {primary?.title && 
                                            <span className="calendar-cell__event-title">
                                                {primary.title}
                                            </span> }
                                            </>
                                        )}

                                </div>
                            );
                        })}
                    </div>
                </div>
                <p className="calendar-page__hint">点击有颜色的日期，就是我们约定的日子～</p>
            </div>
        </div>
    );
}