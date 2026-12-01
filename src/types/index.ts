export type CalendarColor = 'red' | 'green' | 'blue' | 'gray' | 'purple' | 'orange';

export interface CalendarEvent {
    id: string;
    day: number; 
    title?: string;
    color: CalendarColor;
}

export type SecretVideo =
  | { kind: 'youtube'; id: string }
  | { kind: 'file'; src: string };


export type ActivityStatus = 'confirmed' | 'pending' | 'idea';

export interface Activity {
    id: string;
    date: string;
    titleZh: string;
    titleEn: string;
    location: string;
    description: string;
    image: string;
    status: ActivityStatus;
    statusLabel: string;
    requiresResponse: boolean;
    created_by: string | null;
}

export interface ActivityResponse {
    activityId: string;
    attending: 'yes' | 'no' | '';
    num: string;
    question: string;
    answer: string | null;
}

export interface GalleryItem {
    id: string;
    image: string;
    date: string;
    title: string;
    description: string;
    tags: string[];
}

export interface SecretItem {
    id: string;
    title: string;
    subtitle: string;
    helper: string;
    password: string;
    content: {
        heading: string;
        body: string;
        video?: SecretVideo;
        wheel?: WheelSegment[];
        birthdayGifts?: BirthdayGift[];
    }
}

export interface SecretContent {
    heading: string;
    body: string;
}

export interface WheelGift {
    title: string;
    body: string;
    video?: SecretVideo;
}

export interface WheelSegment {
    age: number;
    gift: WheelGift;
}

export type BirthdayStoryMedia =
    | { kind: 'image'; src: string; alt: string; caption?: string }
    | { kind: 'video'; video: SecretVideo; title: string; caption?: string };

export interface BirthdayStory {
    heading?: string;
    /** A hint shown before pressing 揭晓. Keep the actual surprise below. */
    description: string;
    /** Optional photos or videos shown after the story, before 揭晓. */
    media?: BirthdayStoryMedia[];
}

export interface BirthdayGift extends BirthdayStory {
    age: number;
    gift: {
        title: string;
        body: string;
        image?: { src: string; alt: string };
        video?: SecretVideo;
    };
}
