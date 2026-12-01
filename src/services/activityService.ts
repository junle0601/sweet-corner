import { supabase } from "../lib/supabaseClient";
import type { Activity, ActivityResponse } from "../types";
import { syncCalendarEventForActivity } from "./calendarService";

// Record is a built-in TS utility type.
// General syntax: Record<KeyType, ValueType>
// This will create an object whose keys have KeyType and whose values have ValueType.
// Could technically write with ordinary obj, but Record gives stronger type checking
// This status label fallback provides default/fallback labels for activity statuses, can display human-readable label in UI.
const ACTIVITY_BUCKET = 'activities';


const STATUS_LABEL_FALLBACK: Record<Activity['status'], string> = {
    confirmed: 'Confirmed',
    pending: 'Pending',
    idea: 'Idea',
};

function formatDisplayDate(isoDate: string): string {
    return new Date(isoDate).toLocaleDateString('en-US', {
        // Jan, Feb, Mar
        month: 'short', 
        // 01, 02, 03
        day: '2-digit',
        // 2026
        year: 'numeric',
    }).toUpperCase();
}

//takes one database row and convert it into one frontend activity obj
function mapActivity(
    row: {
        id: string;
        activity_date: string;
        title_zh: string;
        title_en: string | null;
        location: string | null;
        description: string | null;
        image_url: string | null;
        status: Activity['status'];
        status_label: string | null;
        requires_response: boolean;
        created_by: string | null;
    }
): Activity {
    return {
        id: row.id,
        date: formatDisplayDate(row.activity_date),
        titleZh: row.title_zh,
        titleEn: row.title_en ?? '',
        location: row.location ?? '',
        description: row.description ?? '',
        image: row.image_url ?? 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?q=80&w=1200&auto=format&fit=crop',
        status: row.status,
        statusLabel: row.status_label ?? STATUS_LABEL_FALLBACK[row.status],
        requiresResponse: row.requires_response,
        created_by: row.created_by,
    };
}

export async function listActivities(): Promise<Activity[]> {
    const { data, error } = await supabase
        .from('activities')
        .select(
            'id, activity_date, title_zh, title_en, location, description, image_url, status, status_label, requires_response, created_by'
        )
        .order('activity_date', { ascending: true });
    
    if (error) throw error;
    return (data ?? []).map(mapActivity);
    // put function inside Array.map(func) means [func(data[0]), func(data[1])]
    // shorthand for data.map(row => mapActivity(row))
}

export async function getActivity(id: string): Promise<Activity | null> {
    const { data, error } = await supabase
        .from('activities')
        .select(
            'id, activity_date, title_zh, title_en, location, description, image_url, status, status_label, requires_response, created_by'
        )
        .eq('id', id)
        .maybeSingle();

    if (error) throw error;
    return data ? mapActivity(data) : null;
}

async function uploadActivityImage(tenantId: string, file: File): Promise<string> {
    const ext = file.name.split('.').pop() ?? 'jpg';
    const path = `${tenantId}/${crypto.randomUUID()}.${ext}`;

    const { error: uploadError } = await supabase.storage.from(ACTIVITY_BUCKET).upload(path, file, {
        cacheControl: '3600',
        upsert: false,
    });
    if (uploadError) throw uploadError;
    
    const { data } = supabase.storage.from(ACTIVITY_BUCKET).getPublicUrl(path);
    return data.publicUrl;
}


// Question types
export type QuestionType = 'single_choice' | 'multiple_choice' | 'dropdown' | 'date' | 'textarea';

// Types that need a non-empty 'choices' list -mirrors the DB CHECK constraint
export const CHOICE_TYPES: QuestionType[] = ['single_choice', 'multiple_choice', 'dropdown'];

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
    single_choice: '单选',
    multiple_choice: '多选',
    dropdown: '下拉选择',
    date: '日期',
    textarea: '文本',
};

// a single-value answer for every type except multiple_choice, which is string[].
export type AnswerValue = string | string[];

export interface QuestionDraft {
    question: string;
    questionType: QuestionType;
    choices: string[];
    required: boolean;
}

export interface ActivityQuestion {
    id: string;
    num: number;
    question: string;
    questionType: QuestionType;
    choices: string[] | null;
    required: boolean;
}

interface QuestionRow {
    id: string;
    num: number;
    question: string;
    question_type: QuestionType;
    choices: string[] | null;
    required: boolean;
}

function mapQuestion(row: QuestionRow): ActivityQuestion {
    return {
        id: row.id,
        num: row.num,
        question: row.question,
        questionType: row.question_type,
        choices: row.choices,
        required: row.required,
    };
}

export async function createActivityWithQuestions(input: {
    tenantId: string;
    date: string; // 'YYYY-MM-DD'
    titleZh: string;
    titleEn?: string;
    location?: string;
    description?: string;
    imageFile?: File | null;
    requiresResponse: boolean;
    questions: QuestionDraft[];
}): Promise<string> {
    const { data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error('not signed in');

    const imageUrl = input.imageFile ? await uploadActivityImage(input.tenantId, input.imageFile) : null;

    const { data: activity, error: activityError } = await supabase
        .from('activities')
        .insert({
            activity_date: input.date,
            title_zh: input.titleZh,
            title_en: input.titleEn || null,
            location: input.location || null,
            description: input.description || null,
            image_url: imageUrl,
            status: 'idea',
            requires_response: input.requiresResponse,
            created_by: user.id,
        })
        .select('id')
        .single();

    if (activityError) throw activityError;

    const questions = input.questions.filter((q) => q.question.trim().length > 0);
    if(questions.length > 0){
        const rows = questions.map((q, idx) => {
            const needChoices = CHOICE_TYPES.includes(q.questionType);
            return {
                activity_id: activity.id,
                num: idx + 1,
                question: q.question.trim(),
                question_type: q.questionType,
                // The DB Check constraint rejects null choices for choice-types and 
                // non-null choices for everything else - mirror that here so a bad
                // combination fails with a clear insert error, not a slient 400 (bad request)
                choices: needChoices ? q.choices.map((c) => c.trim()).filter(Boolean) : null,
                required: q.required,
            };
        });

        const invalid = rows.find((r) => CHOICE_TYPES.includes(r.question_type as QuestionType) && (!r.choices || r.choices.length === 0));
        if (invalid) throw new Error(` ${invalid.question} 必须要至少一个选项`);

        const { error: qError } = await supabase.from('activity_questions').insert(rows);
        if (qError) throw qError;
    }

    return activity.id as string;
}

// Questions & Answers
export interface ActivityQuestion {
    id: string;
    num: number;
    question: string;
}

interface QuestionRow {
    id: string;
    num: number;
    question: string;
}

// List the activity's question template, in order.
export async function listActivityQuestions(activityId: string): Promise<ActivityQuestion[]> {
    const { data, error } = await supabase
        .from('activity_questions')
        .select('id, num, question, question_type, choices, required')
        .eq('activity_id', activityId)
        .order('num', { ascending: true })
        .returns<QuestionRow[]>();

    if (error) throw error;
    return (data ?? []).map(mapQuestion);
}

interface AnswerRow {
    question_id: string;
    answer: string | null;
}

/* 
    Any one user's answers for an activity, keyed by question id.
*/
export async function getAnswersForUser(activityId: string, userId: string): Promise<Map<string, AnswerValue>> {
    const { data: questionRows, error: questionError } = await supabase
        .from('activity_questions')
        .select('id')
        .eq('activity_id', activityId);
    if (questionError) throw questionError;

    const questionIds = (questionRows ?? []).map((q) => q.id as string);
    if (questionIds.length === 0) return new Map();

    const { data, error } = await supabase
        .from('activity_responses')
        .select('question_id, answer')
        .eq('user_id', userId)
        .in('question_id', questionIds)
        .returns<AnswerRow[]>();

    if (error) throw error;

    const map = new Map<string, AnswerValue>();
    (data ?? []).forEach((row) => {
        if (row.answer !== null) map.set(row.question_id, row.answer);
    });
    return map;
}

// The current user's own answers for an activity, keyed by question id. No 'attending' here anymore
// asnwer is jsonb, so supabase-js already deserializes it to a plain string or string[]
// no JSON.parse needed on the way in or JSON.stringify on the way out.
// export async function getMyAnswers(activityId: string): Promise<Map<string, AnswerValue>> {
//     const {
//         data: { user },
//     } = await supabase.auth.getUser();
//     if (!user) return new Map();

//     const { data, error } = await supabase
//         .from('activity_responses')
//         .select('question_id, answer, activity_questions!inner(activity_id)')
//         .eq('user_id', user.id)
//         .eq('activity_questions.activity_id', activityId)
//         .returns<AnswerRow[]>();

//     if (error) throw error;

//     const map = new Map<string, AnswerValue>();
//     (data ?? []).forEach((row) => {
//         if(row.answer !== null) map.set(row.question_id, row.answer);
//     });
//     return map;
// }

export async function getMyAnswers(activityId: string): Promise<Map<string, AnswerValue>> {
    const {
        data: { user },
    } = await supabase.auth.getUser();
    if (!user) return new Map();
    return getAnswersForUser(activityId, user.id);
}

export function isAnswerEmpty(value: AnswerValue): boolean {
    return Array.isArray(value) ? value.length === 0 : value.trim().length === 0;
}

// Upsert the current user's answers, one row per question, Doesn't touch attending.
export async function submitActivityAnswers(answers: { questionId: string; num: number; answer: AnswerValue }[], activityId: string, attending: 'yes' | 'no' | '') {
    const {
        data: { user }
    } = await supabase.auth.getUser();
    if (!user) throw new Error('not signed in');

    const rows = answers
        .filter((a) => !isAnswerEmpty(a.answer))
        .map((a) => ({
            question_id: a.questionId,
            user_id: user.id,
            answer: a.answer, //jsonb column - pass the string/array as-is postgrest serializes it
        }));

    if (rows.length === 0) return;

    const { error } = await supabase
        .from('activity_responses')
        .upsert(rows, { onConflict: 'question_id,user_id' });
    if (error) throw error;

    //if num is 1 means it is the new date being updated
    if (answers[0].num === 1) {
        const { data: activityRow, error: activityError } = await supabase
            .from('activities')
            .update({
                activity_date: rows[0].answer
            })
            .eq('id', activityId)
            .select('activity_date')
            .maybeSingle();

        if (activityError) throw activityError;
        if (!activityRow) return;

        if(attending === 'yes') {
            await syncCalendarEventForActivity(activityId);
        }
    }





}


/* 
    RSVP (attending) - one row per (activity, user), independent of
    however many questions the activity has.
*/

// Get the current user's own RSVP for an activity, or null if they haven't set one.
export async function getMyRsvp(activityId: string): Promise<'yes' | 'no' | null> {
    const {
        data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    const { data, error } = await supabase
        .from('activity_rsvps')
        .select('attending')
        .eq('activity_id', activityId)
        .eq('user_id', user.id)
        .maybeSingle();

    if (error) throw error;
    return data?.attending ?? null;
}

export async function submitActivityRsvp(activityId: string, attending: 'yes' | 'no') {
    const {
        data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error('not signed in');


    const { error } = await supabase
        .from('activity_rsvps')
        .upsert(
            {activity_id: activityId, user_id: user.id, attending, submitted_at: new Date().toISOString() },
            { onConflict: 'activity_id,user_id'}
        );
    if (error) throw error;

    //2 requests, not 1 transaction: if this throws, the RSVP itself is
    // already saved correctly - only the calendar mirror is stale. Letting it
    // propagate lets the caller decide whether to retry, surface a toast, etc.
    //await syncCalendarEventForActivity(activityId);

    
}

export async function createActivity(input: {
    date: string; //'YYYY-MM-DD'
    titleZh: string;
    titleEn?: string;
    location?: string;
    description?: string;
    imageUrl?: string;
    status?: Activity['status'];
    statusLabel?: string;
    requiresResponse?: boolean;
}) {
    const { error } = await supabase.from('activities').insert({
        activity_date: input.date,
        title_zh: input.titleZh,
        title_en: input.titleEn ?? null,
        location: input.location ?? null,
        description: input.description ?? null,
        image_url : input.imageUrl ?? null,
        status: input.status ?? 'idea',
        status_label: input.statusLabel ?? null,
        requires_response: input.requiresResponse ?? false,
    });
    if (error) throw error;
}

// The current user's own response to an activity, if they've submitted one
export async function getMyResponse(activityId: string): Promise<ActivityResponse | null> {
    const {
        data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    const { data, error } = await supabase
        .from('activity_responses')
        .select('activity_id, attending, num, question, answer')
        .eq('activity_id', activityId)
        .eq('user_id', user.id)
        .maybeSingle();

    if (error) throw error;
    return data ? { 
        activityId: data.activity_id, 
        attending: data.attending, 
        num: data.num, 
        question: data.question, 
        answer: data.answer ?? ''} : null;
}

export async function submitActivityResponse(
    activityId: string,
    attending: 'yes' | 'no' | '',
    num: string,
    answer: string
) {
    const {
        data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error('not signed in');

    const { error } = await supabase
        .from('activity_responses')
        // upsert: insert if the record X exist; update if it already exists
        .upsert(
            { activity_id: activityId, user_id: user.id, attending, num: num, answer: answer || null },
            // conflict: if a row already exists with same activityId and userId, treat that as a conflic and update the existing row instead of inserting another area.
            // This will find the correct response of the user to either do insertion or update.
            { onConflict: 'activity_id,user_id'}
        );
    if (error) throw error;
}
