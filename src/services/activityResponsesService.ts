import { supabase } from "../lib/supabaseClient";
import { getAnswersForUser, listActivityQuestions, type ActivityQuestion, type AnswerValue } from "./activityService";

export interface Respondent {
    userId: string;
    displayName: string;
    attending: 'yes' | 'no' | '';
    respondedAt: string; // ISO timestamp, from activity_rsvps.submitted_at
}

interface RsvpRow {
    user_id: string;
    attending: 'yes' | 'no';
    submitted_at: string;
}

interface ProfileRow {
    id: string;
    display_name: string;
}

/*
    Who has RSVP'd so far, with display names, oldest first. 2 plain
    queries plus a client-side merge rather than an embedded profiles(display_name) join 
    getAnswersForUser(). RLS on activity_rsvps is tenant-wide (not creator-only) see the schema
    migration notes. so this works for any tenant member;
*/
export async function listRespondents(activityId: string): Promise<Respondent[]> {
    const { data: rsvps, error } = await supabase
        .from('activity_rsvps')
        .select('user_id, attending, submitted_at')
        .eq('activity_id', activityId)
        .order('submitted_at', { ascending: true })
        .returns<RsvpRow[]>();

    if (error) throw error;
    if (!rsvps || rsvps.length === 0) return [];

    const userIds = rsvps.map((r) => r.user_id);
    const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('id, display_name')
        .in('id', userIds)
        .returns<ProfileRow[]>();
    
    if (profilesError) throw profilesError;
    const nameById = new Map((profiles ?? []).map((p) => [p.id, p.display_name]));

    return rsvps.map((r) => ({
        userId: r.user_id,
        displayName: nameById.get(r.user_id) ?? 'Unknown',
        attending: r.attending,
        respondedAt: r.submitted_at,
    }));
}


export interface AnsweredQuestion extends ActivityQuestion {
    answer: AnswerValue | null;
}

/*
    One respondent's full Q&A, in question order. Relies on the tightened activity_responses RLS
    (own rows, or any row if you're thee activity's creator) - if the caller is neither, this just comes back
    empty rather than erroring, since RLS filters rows rather than rejecting the query.
    
*/

export async function getRespondentAnswers(activityId: string, userId: string): Promise<AnsweredQuestion[]> {
    const [questions, answers] = await Promise.all([
        listActivityQuestions(activityId),
        getAnswersForUser(activityId, userId),
    ]);

    return questions.map((q) => ({
        ...q,
        answer: answers.get(q.id) ?? null,
    }));
}