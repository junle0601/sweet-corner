import { supabase } from "../lib/supabaseClient";
import type { CalendarEvent } from "../types";

interface CalendarEventRow {
    id: string;
    event_date: string;
    title: string | null;
    color: CalendarEvent['color'];
}

// Fetches events for a given month and maps them to the frontend's
// { day, title, color } shape used by the Calendar grid.

export async function listCalendarEvents(year: number, month1to12: number): Promise<CalendarEvent[]> {
    // padStart(2, ...) = make the string at least 2 chars long, if it's shorter, add the 0 to beginning (start)
    const start = `${year}-${String(month1to12).padStart(2, '0')}-01`;
    // JS Date constructor are 0-based, uses Jan(0), Feb(1), 2... Dec(11),
    // newDate(year, monthIndex(0-11), day)
    // So, here is the clever trick, we proceed with month1-12, so we would get the next month of the target month, 
    // and then day = 0 will get the day immediately before the 1st day of the specified month, which is the end of the day of the target month!
    // So this is actually a convenient way to get the last day of the requested month.
    // therefore exp get: September 30, 2025
    // getDate() will give us the date: 30.
    const end = new Date(year, month1to12, 0).getDate(); //last day of nonth
    const endStr = `${year}-${String(month1to12).padStart(2, '0')}-${String(end).padStart(2, '0')}`;

    const { data, error } = await supabase
        .from('calendar_events')
        .select('id, event_date, title, color')
        // gte = greater than or equal to >= (event_date >= start)
        .gte('event_date', start)
        // lte = <= (event_date <= endStr)
        .lte('event_date', endStr)
        .order('event_date', { ascending: true })
        // TS generic : treat the rows returned by this query as an array of CalendarEventRow objs.
        // This does not convert the Supabase data into that structure at runtime, mainly tells TS what shape to expect.
        // It is primarily just type information
        // mainly for TS to warn you when you don't follow this type.
        .returns<CalendarEventRow[]>();

    if (error) throw error;

    return (data ?? []).map((row) => ({
        id: row.id,
        day: Number(row.event_date.slice(-2)),
        title: row.title ?? undefined,
        color: row.color,
    }));
}

export async function createCalendarEvent(input: {
    date: string; // 'YYYY-MM-DD'
    title?: string;
    color: CalendarEvent['color'];
    linkedActivityId?: string;
}) {
    const { error } = await supabase.from('calendar_events').insert({
        event_date: input.date,
        title: input.title ?? null,
        color: input.color,
        linked_activity_id: input.linkedActivityId ?? null,
    });
    if (error) throw error;
}

export async function deleteCalendarEvent(id: string) {
    const { error } = await supabase.from('calendar_events')
        .delete()
        .eq('id', id);
    if (error) throw error;
}


// Keeping a calendar entry in sync with activity RSVPs
export async function syncCalendarEventForActivity(activityId: string) {
    const[{ data: rsvps, error: rsvpError}, { data: activityRow, error: activityError}] = await Promise.all([
        supabase.from('activity_rsvps').select('attending').eq('activity_id', activityId),
        // Raw columns, not the display-formatted Activity type - mapActivity()
        // in activityService.ts discards the ISO date in favor of a
        //"MAY 02, 2026"-style string, which event_date can't use.
        supabase.from('activities').select('activity_date, title_zh').eq('id', activityId).maybeSingle(),
    ]);
    if (rsvpError) throw rsvpError;
    if (activityError) throw activityError;
    if (!activityRow) return;

    const anyoneAttending = (rsvps ?? []).some((r) => r.attending === 'yes');

    const { data: existing, error: existingError } = await supabase
        .from('calendar_events')
        .select('id')
        .eq('linked_activity_id', activityId)
        .maybeSingle();
    if (existingError) throw existingError;

    if (anyoneAttending && !existing) {
        await createCalendarEvent({
            date: activityRow.activity_date,
            title: activityRow.title_zh,
            color: 'red',
            linkedActivityId: activityId,
        });
    } else if (!anyoneAttending && existing) {
        await deleteCalendarEvent(existing.id);
    }
    
}