export type MemoryMediaType = 'photo' | 'video';

export interface MemoryItem {
  id: string;
  type: MemoryMediaType;
  src: string;
  caption: string;
  alt: string;
}

export const MEMORIES: MemoryItem[] = [
  {
    id: 'mem-polka-closeup',
    type: 'photo',
    src: '/assets/aistudio/b9b74f7c-d6ec-4df5-bcc5-9fc482845a8e_04095805.jpg',
    caption: 'ohhh dito ang tingin',
    alt: 'Close-up photobooth portrait in front of a navy polka-dot curtain smiling softly at each other',
  },
  {
    id: 'mem-holding-hands',
    type: 'photo',
    src: '/assets/aistudio/a75ac983-67f4-469b-9a7e-6bfc29fe75cf_7161cea9.jpg',
    caption: 'first date, kinda nervous',
    alt: 'Candid back view outdoors reaching playfully back to hold hands',
  },
  {
    id: 'mem-sunset',
    type: 'photo',
    src: '/assets/aistudio/ebc93871-d6fa-48b9-8602-eccf18688d8f_4998e625.jpg',
    caption: 'sino kaya ang may feelings jan',
    alt: 'Silhouette of the two of us standing by the shore under a golden sunset and crescent moon',
  },
  {
    id: 'mem-abe-night',
    type: 'photo',
    src: '/assets/aistudio/cccec01a-e682-438d-ac8d-d8c0b2230f5d_d5538829.jpg',
    caption: 'geng geng pala ang mga person',
    alt: 'Formal evening portrait smiling together at ABE Night flashing hand signs',
  },
  {
    id: 'mem-strips-flatlay',
    type: 'photo',
    src: '/assets/aistudio/1e90ebe3-8f89-4aa3-8137-a69d6a109ac9_ee241875.jpg',
    caption: 'wowow our second photo',
    alt: 'Collection of printed photobooth strips laid out together',
  },
  {
    id: 'mem-plushie',
    type: 'photo',
    src: '/assets/aistudio/831e4c20-10f0-4570-9fbe-ec8a9cf346a6_3c521612.jpg',
    caption: 'cutiee ang yoda na iyann',
    alt: 'Blaire hugging a mint-green Yoda plushie inside a cute shop',
  },
  {
    id: 'mem-matcha',
    type: 'photo',
    src: '/assets/aistudio/729327f3-6d8b-4dba-abcf-d286c0744b0c_28ba2d2f.jpg',
    caption: 'sino kaya nahihiya jann, my bdayyy!',
    alt: 'Mirror selfie together with text reading I Love You So Matcha',
  },
  {
    id: 'mem-floral-dress',
    type: 'photo',
    src: '/assets/aistudio/023266e5-8db7-4d4f-93fa-90e685c7103c_e97cafd1.jpg',
    caption: 'pretty girls ah',
    alt: 'Playful goofy photo in a floral sundress and headband flexing while she poses with a mini fan',
  },
  {
    id: 'mem-gym',
    type: 'photo',
    src: '/assets/aistudio/b13d9503-7de4-49fd-9459-5252ca51ce6f_43b5454e.jpg',
    caption: 'coach yarnn?',
    alt: 'Candid gym moment spotting while hanging from a pull-up bar',
  },
  {
    id: 'mem-red-strip',
    type: 'photo',
    src: '/assets/aistudio/face6b23-c2eb-4878-8f4c-fe049be75b9f_698faf35.jpg',
    caption: 'Our first photobooth',
    alt: 'Four-panel red-curtain photobooth double strip with playful poses',
  },
  {
    id: 'mem-ipad-puzzle',
    type: 'photo',
    src: '/assets/aistudio/72577054-1627-4771-adc6-5acfad06bcdd_23f57fdc.jpg',
    caption: 'ipad kid ang peg',
    alt: 'High-angle candid of Blaire focused on solving a puzzle game on her iPad',
  },
  {
    id: 'mem-puppy',
    type: 'photo',
    src: '/assets/aistudio/73e1315a-28e0-45f4-be19-8aa8a61e2bd5_efdaddad.jpg',
    caption: 'with zeus HAHAHA, tahol nga kayo',
    alt: 'Blaire smiling with a peace sign holding Zeus the black-and-tan dachshund puppy on her lap',
  },
  {
    id: 'mem-video-dance',
    type: 'video',
    src: '/assets/aistudio/cb0793c8-1891-4607-a06d-052b8e84e9ff_45584cee.mp4',
    caption: 'di ako kayang sabayan ohh',
    alt: 'Video clip of us dancing playfully together in the kitchen',
  },
  {
    id: 'mem-video-shades',
    type: 'video',
    src: '/assets/aistudio/e533d990-278e-4600-b4ea-068d846e776e_b0d618b8.mp4',
    caption: 'ako lang to yahh',
    alt: 'Video clip trying on green-tinted sunglasses inside a mall accessory shop',
  },
  {
    id: 'mem-cafe-strips',
    type: 'photo',
    src: '/assets/aistudio/fddc9663-dd5d-40d2-af1b-caed6819e62c_9874bfe4.jpg',
    caption: 'one of my fav pic of yours',
    alt: 'Blaire smiling softly while looking through our printed photobooth strips at a café table',
  },
  {
    id: 'mem-abe-laughing',
    type: 'photo',
    src: '/assets/aistudio/36e70adb-fbe0-48f4-96fa-c5281314d4f2_fd01b5eb.jpg',
    caption: 'ang fav pic ng isang yeida',
    alt: 'Candid laughing photo together in formal attire against a dark brick wall',
  },
  {
    id: 'mem-bougainvillea',
    type: 'photo',
    src: '/assets/aistudio/851bc9ed-356f-406d-9431-6b626658ee80_52923ff3.jpg',
    caption: 'sino kaya ang autistic jan o pareho?',
    alt: 'Nighttime selfie making silly faces in front of pink bougainvillea',
  },
  {
    id: 'mem-wall-signature',
    type: 'photo',
    src: '/assets/aistudio/f67c8ef2-fc80-4979-83e8-daa97404887a_b7116085.jpg',
    caption: "of course, let's be an engineer blaire!",
    alt: 'Wall signature reading ENGR. LIAN - ENGR. YBLAIRE',
  },
];

export const PHOTO_COUNT = MEMORIES.filter((m) => m.type === 'photo').length;
export const VIDEO_COUNT = MEMORIES.filter((m) => m.type === 'video').length;
