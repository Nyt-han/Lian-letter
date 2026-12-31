import { LetterTemplate, MEDIA_ASSETS } from '../types';

export const LETTER_TEMPLATES: LetterTemplate[] = [
  {
    id: 'tpl-new-year',
    title: 'Before the clock strikes twelve',
    occasion: 'New Year',
    summary: 'Look back warmly on the year you shared and toast to the one beginning tonight.',
    salutation: 'My dearest,',
    body: `Before the fireworks fade and the calendar quietly turns its page, I wanted to sit down by candlelight and leave a letter in this year for you to carry into the next.

Thank you for every hour we shared—the mornings that felt effortless, the storms we waited out side by side, and the small kindnesses you offered when no one else was watching. This year was brighter simply because you were inside it.

As midnight arrives, my wish for us is gentle: honest laughter, unhurried dinners, brave new chapters, and the quiet certainty that we do not have to step into tomorrow alone.`,
    closing: 'Happy New Year, always,',
    postscript: 'Open this again next December and see how far we have come.',
    paperTheme: 'midnight',
    fontStyle: 'serif',
    sealColor: 'gold',
    image: MEDIA_ASSETS.newYearBanner,
  },
  {
    id: 'tpl-quiet-morning',
    title: 'An ordinary morning note',
    occasion: 'Just Because',
    summary: 'For telling someone what they mean to you on an unremarkable day.',
    salutation: 'My dearest,',
    body: `There is no occasion attached to this letter—no calendar reminder, no ribbon tied around it. I simply paused this morning while the house was still quiet and realized how rarely I put into words what you bring into my ordinary days.

You have a way of making even the smallest hours feel steadier. It is in the unhurried way you listen, the quiet humor you find when plans unravel, and the warmth you leave behind in every room you walk through.

If today turns noisy or heavy, I hope you remember this page and let it hold a little stillness for you. You are deeply appreciated, exactly as you are.`,
    closing: 'Always in your corner,',
    postscript: 'Save me a seat by the window when you read this.',
    paperTheme: 'cotton',
    fontStyle: 'serif',
    sealColor: 'burgundy',
    image: MEDIA_ASSETS.morningWindow,
  },
  {
    id: 'tpl-anniversary',
    title: 'Another year of us',
    occasion: 'Anniversary',
    summary: 'Reflect on shared memories, quiet growth, and what you look forward to next.',
    salutation: 'My love,',
    body: `Looking back over the past year, it is not the grand trips or photographs on the wall that stand out most. It is the quieter chapter between them: late-night conversations at the kitchen table, learning how to forgive gently, and finding comfort in the same familiar laugh.

Thank you for meeting me where I am and believing in who we are becoming together. Every season with you has felt a little truer than the last.

Here is to the year ahead—to the cities we have not walked yet, the songs we will replay too many times, and the ordinary evenings I still look forward to most.`,
    closing: 'With all my heart,',
    postscript: 'Dinner is already planned. Just bring yourself.',
    paperTheme: 'parchment',
    fontStyle: 'serif',
    sealColor: 'gold',
    image: MEDIA_ASSETS.botanicalPaper,
  },
  {
    id: 'tpl-gratitude',
    title: 'Things I never thanked you for',
    occasion: 'Gratitude',
    summary: 'Name the specific gestures, patience, and kindness you still remember.',
    salutation: 'Dear friend,',
    body: `I have been meaning to write this down properly instead of letting it pass in a hurried message.

Thank you for showing up without being asked, for remembering the small details I forget myself, and for offering honesty when it would have been easier to stay quiet. Knowing you are in my life has made me braver and kinder.

I never want you to wonder whether those moments went unnoticed. I kept every single one.`,
    closing: 'With lasting gratitude,',
    paperTheme: 'sage',
    fontStyle: 'serif',
    sealColor: 'forest',
  },
  {
    id: 'tpl-missing-you',
    title: 'Across the distance',
    occasion: 'Missing You',
    summary: 'A letter to bridge miles and keep someone close until you meet again.',
    salutation: 'To my favorite person,',
    body: `It is strange how a city can feel full and still quiet without one person in it. Twice today I saw something I knew would make you laugh and reached for my phone before remembering the hours between us.

Until we are finally sharing the same table again, I am holding onto the memory of our last afternoon together and counting down the pages until the next one.

Take care of yourself tonight. I am looking at the same sky, wishing you a soft evening.`,
    closing: 'Until I see you,',
    postscript: 'Read this again right before you board.',
    paperTheme: 'midnight',
    fontStyle: 'mono',
    sealColor: 'navy',
  },
  {
    id: 'tpl-birthday',
    title: 'On the day you were born',
    occasion: 'Birthday',
    summary: 'Celebrate the person they are today, beyond candles and wishes.',
    salutation: 'Happy birthday,',
    body: `Every year feels like a privilege to witness another chapter of your life unfold. You carry yourself with a grace and curiosity that makes the people around you stand a little taller.

My wish for you this year is simple: unhurried mornings, work that feels honest, laughter that catches you off guard, and the certainty that you are surrounded by people who truly see you.

Thank you for existing in this corner of time alongside me.`,
    closing: 'Warmest wishes always,',
    paperTheme: 'blush',
    fontStyle: 'serif',
    sealColor: 'rose',
  },
  {
    id: 'tpl-apology',
    title: 'A quiet apology',
    occasion: 'Apology',
    summary: 'Offer sincere accountability, patience, and room to mend.',
    salutation: 'Dear,',
    body: `I have been thinking carefully about what happened, and I wanted to write this without rushing or defending myself.

You deserved more patience and clearer honesty from me, and I am truly sorry for the hurt my words caused. I understand why it mattered, and I am taking time to reflect so I do better going forward.

There is no rush for a reply. Whenever you are ready to talk, I am here to listen with an open heart.`,
    closing: 'Sincerely,',
    paperTheme: 'cotton',
    fontStyle: 'sans',
    sealColor: 'navy',
  },
];

