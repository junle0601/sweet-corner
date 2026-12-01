import type { Activity, CalendarEvent, GalleryItem, SecretItem } from '../types';
import { birthdayStories } from './birthdayStories';
import cardImage from '../assets/card.png';
import squishy from '../assets/squishy.png';
import flower from '../assets/flower.png';
import doll from '../assets/doll.jpg';

export const CALENDAR_MONTH_LABEL = '2026 9月';

export const calendarEvents: CalendarEvent[] = [
  { id: 'ev-3', day: 3, color: 'green' },
  { id: 'ev-6', day: 6, title: '再续前缘', color: 'red' },
  { id: 'ev-8', day: 8, color: 'blue' },
  { id: 'ev-9', day: 9, color: 'blue' },
  { id: 'ev-11', day: 11, color: 'gray' },
  { id: 'ev-18', day: 18, color: 'purple' },
  { id: 'ev-22', day: 22, color: 'orange' },
];

export const activities: Activity[] = [
  {
    id: 'act-reunion',
    created_by: null,
    date: 'MAY 02, 2026',
    titleZh: '再续前缘',
    titleEn: 'Where We Left Off',
    location: '状态：未处理',
    description:
      '这是属于我们俩重逢的告白之夜，点击填写详情做肯定。',
    image: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?q=80&w=1200&auto=format&fit=crop',
    status: 'pending',
    statusLabel: '状态：未处理',
    requiresResponse: true,
  },
  {
    id: 'act-cooking',
    created_by: null,
    date: 'MAY 15, 2026',
    titleZh: '一起做饭',
    titleEn: 'Cooking Together',
    location: 'Our Kitchen',
    description:
      'Attempting homemade gnocchi from scratch. Flurry of flour, classic jazz on vinyl, and lots of laughs.',
    image: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?q=80&w=1200&auto=format&fit=crop',
    status: 'confirmed',
    statusLabel: 'Confirmed',
    requiresResponse: false,
  },
  {
    id: 'act-stargazing',
    created_by: null,
    date: 'JUNE 10, 2026',
    titleZh: '夏夜观星',
    titleEn: 'Summer Stargazing',
    location: 'Hilltop Meadow',
    description:
      'Bundling in thick blankets, thermos of hot cocoa, and locating the constellations in absolute peace.',
    image: 'https://images.unsplash.com/photo-1475274047050-1d0c0975c63e?q=80&w=1200&auto=format&fit=crop',
    status: 'confirmed',
    statusLabel: 'Confirmed',
    requiresResponse: false,
  },
  {
    id: 'act-picnic',
    created_by: null,
    date: 'JULY 04, 2026',
    titleZh: '河边野餐',
    titleEn: 'Riverside Picnic',
    location: 'Willow Bank Park',
    description:
      'A basket of little sandwiches, a worn-out blanket, and an afternoon with nowhere else to be.',
    image: 'https://images.unsplash.com/photo-1523301343968-6a6ebf63c672?q=80&w=1200&auto=format&fit=crop',
    status: 'idea',
    statusLabel: 'Idea',
    requiresResponse: false,
  },
];

export const galleryItems: GalleryItem[] = [
  {
    id: 'gal-cafe',
    image: 'https://images.unsplash.com/photo-1521017432531-fbd92d768814?q=80&w=1200&auto=format&fit=crop',
    date: 'March 12, 2025',
    title: 'Café Afternoons',
    description:
      'Rainy window seat, two flat whites, and a book we both pretended to read.',
    tags: ['Cozy', 'Coffee'],
  },
  {
    id: 'gal-fog',
    image: 'https://images.unsplash.com/photo-1499363536502-87642509e31b?q=80&w=1200&auto=format&fit=crop',
    date: 'April 04, 2025',
    title: 'Coastal Fog',
    description: 'We walked the shoreline until the fog swallowed the lighthouse whole.',
    tags: ['Coast', 'Quiet'],
  },
  {
    id: 'gal-baking',
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=1200&auto=format&fit=crop',
    date: 'May 18, 2025',
    title: 'Sunday Baking',
    description: 'Flour everywhere, a lopsided tart, and the best afternoon of the week.',
    tags: ['Baking', 'Home'],
  },
  {
    id: 'gal-cabin',
    image: 'https://images.unsplash.com/photo-1476041800959-2f6bb412c8ce?q=80&w=1200&auto=format&fit=crop',
    date: 'June 22, 2025',
    title: 'Cabin Sleep',
    description: 'Firewood crackling, thick blankets, and the quietest night of the year.',
    tags: ['Cabin', 'Winter'],
  },
  {
    id: 'gal-sunset',
    image: 'https://images.unsplash.com/photo-1495577318883-4a2b0b8dd6c1?q=80&w=1200&auto=format&fit=crop',
    date: 'August 09, 2025',
    title: 'Sunset Strolls',
    description:
      'We found a quiet clearing in the wildflower field just as the sun touched the ridge. Golden outlines, wild summer daisies, and complete stillness.',
    tags: ["Summer '25", 'Meadow', 'Nostalgia'],
  },
  {
    id: 'gal-film',
    image: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?q=80&w=1200&auto=format&fit=crop',
    date: 'September 30, 2025',
    title: 'Film Scans',
    description: 'Candlelight dinner, disposable camera, and grainy proof that we were there.',
    tags: ['Film', 'Dinner'],
  },
];

export const secretItems: SecretItem[] = [
  {
    id: 'sec-anniversary',
    title: '生日',
    subtitle: 'Birthday',
    helper: '生日时才有密码',
    password: '18192021222324',
    content: {
      heading: '生日快乐 ♡',
      body: '从 18 岁到 24 岁，每一岁都有一份为你准备的心意。按顺序打开，再点击「揭晓」看看里面的惊喜。',
      // description appears first; gift title, body, image and video appear only after 揭晓.
      // For a photo, add image: { src: '/images/birthday/18.jpg', alt: '18 岁的礼物' }
      // inside gift, and place your file in public/images/birthday/18.jpg.
      birthdayGifts: [
        { age: 18, ...birthdayStories[18], gift: { title: '18 岁的礼物', body: '自制卡片～', image: { src: cardImage, alt: '18 岁的礼物' } } },
        { age: 19, ...birthdayStories[19], gift: { title: '19 岁的礼物', body: 'Squishyyyy', image: { src: squishy, alt: 'squishy'} } },
        { age: 20, ...birthdayStories[20], gift: { title: '20 岁的礼物', body: '' } },
        {
          age: 21,
          ...birthdayStories[21],
          gift: {
            title: '21 岁的礼物',
            body: '下面打开',
            // Replace with the YouTube video ID, not the full URL.
            video: { kind: 'youtube', id: 'XVkqyJhy-iE' }, 
          },
        },
        { age: 22, ...birthdayStories[22], gift: { title: '22 岁的礼物', body: 'Flower', image: { src: flower, alt: 'Flower' } } },
        { age: 23, ...birthdayStories[23], gift: { title: '23 岁的礼物', body: '你的模型～', image: { src: doll, alt: '你的模型' } } },
        {
          age: 24,
          ...birthdayStories[24],
          gift: {
            title: '24 岁的礼物',
            body: '',
          },
        },
      ],
    },
  },
  {
    id: 'sec-justbecause',
    title: '表白当天',
    subtitle: 'Just Because',
    helper: '没有理由，只是想给你',
    password: '20261016WOAINI',
      content: {
        heading: '给你的小惊喜',
        body: '...',
      //  video: { kind: 'file', src: '/videos/表白.mov' },
          video: { kind: 'youtube', id: 'rmYf2viq5WU' },
      },
  },
  // {
  //   id: 'sec-wish',
  //   title: 'Our Secret Wish',
  //   subtitle: 'Wishes',
  //   helper: 'Locked away for dream projects, here until we make it happen',
  //   password: 'ourwish',
  //   content: {
  //     heading: '我们的心愿清单',
  //     body: 'Placeholder wish list — this unlocks the real content later.',
  //   },
  // },
];
