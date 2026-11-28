import profileImage from '../assets/profile.png'

const byNaturalPath = (a, b) =>
  a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' })

const medproImageModules = import.meta.glob(
  '../../project/medpro/images/*.webp',
  { eager: true, import: 'default' },
)

const medproImages = Object.keys(medproImageModules)
  .sort(byNaturalPath)
  .map((path) => medproImageModules[path])

const hlmartImageModules = import.meta.glob(
  '../../project/HLMart/image/mobile/*.{jpeg,jpg,png,webp}',
  { eager: true, import: 'default' },
)

const hlmartImages = Object.keys(hlmartImageModules)
  .sort(byNaturalPath)
  .map((path) => hlmartImageModules[path])

const pakyawImageModules = import.meta.glob(
  '../../project/Pakyawkalabaw/image/mobile/*.{jpeg,jpg,png,webp}',
  { eager: true, import: 'default' },
)

const pakyawImages = Object.keys(pakyawImageModules)
  .sort(byNaturalPath)
  .map((path) => pakyawImageModules[path])

const bringhacksImageModules = import.meta.glob(
  '../../project/Bringhacks/image/mobile/*.{jpeg,jpg,png,webp}',
  { eager: true, import: 'default' },
)

const bringhacksImages = Object.keys(bringhacksImageModules)
  .sort(byNaturalPath)
  .map((path) => bringhacksImageModules[path])

export const site = {
  profileImage,
  name: 'Trần Cao Duy Trường',
  title: 'Mobile & Software Developer',
  tagline:
    'I build production mobile and web products — cross-platform apps, REST APIs, and polished UX — from prototypes through App Store and Google Play releases.',
  email: 'duytruong8a1@gmail.com',
  phone: '+84 367 243 065',
  location: 'Ho Chi Minh City, Vietnam',
  resumeUrl: '/Tran_Cao_Duy_Truong_CV_Flutter_2305.pdf',
  social: {
    github: '',
    linkedin: '',
    twitter: '',
  },
}

export const navLinks = [
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '#projects' },
  { label: 'Experience', href: '#experience' },
  { label: 'Contact', href: '#contact' },
]

export const about = {
  paragraphs: [
    'Software developer based in Ho Chi Minh City with 5 years of experience shipping production apps across healthcare, logistics, e-commerce, real-time communication, and AI-enabled products.',
    'Comfortable across mobile (Flutter, React Native, native iOS/Android), web (React), and API-driven backends. Strong in architecture, REST integration (JWT/OAuth), Firebase, and release workflows on Google Play and the App Store. I work in Agile/Scrum with Git-based delivery and solid automated testing.',
    'Graduate of Ho Chi Minh City University of Technology (HCMUT), GPA 3.3/4.0, OISP Scholarship. IELTS 6.5.',
  ],
  highlights: [
    { label: 'Experience', value: '5+ years' },
    { label: 'Focus', value: 'Mobile & Web' },
    { label: 'Education', value: 'HCMUT' },
  ],
}

export const skills = [
  { label: 'Flutter', icon: 'flutter', category: 'Mobile' },
  { label: 'React Native', icon: 'react', category: 'Mobile' },
  { label: 'Android Native (Kotlin / Java)', icon: 'android', category: 'Mobile' },
  { label: 'iOS Native (Swift / Objective-C)', icon: 'apple', category: 'Mobile' },
  { label: 'Dart', icon: 'dart', category: 'Mobile' },
  { label: 'ReactJS', icon: 'react', category: 'Web' },
  { label: 'JavaScript / TypeScript', icon: 'javascript', category: 'Web' },
  { label: 'HTML / CSS', icon: 'web', category: 'Web' },
  { label: 'Node.js', icon: 'nodejs', category: 'Backend' },
  { label: 'C# Backend (.NET)', icon: 'csharp', category: 'Backend' },
  { label: 'WebSocket', icon: 'websocket', category: 'Realtime' },
  { label: 'REST APIs', icon: 'api', category: 'Backend' },
  { label: 'Firebase', icon: 'firebase', category: 'Cloud' },
  { label: 'AWS', icon: 'aws', category: 'Cloud' },
  { label: 'SQL Database', icon: 'database', category: 'Backend' },
  { label: 'Git', icon: 'git', category: 'Workflow' },
  { label: 'Agile / Scrum', icon: 'agile', category: 'Workflow' },
]

export const experience = [
  {
    company: 'UTGL',
    role: 'Mobile Developer',
    period: '2025 – 2026',
    url: 'https://www.utgl.net/',
    bullets: [
      'Built and maintained cross-platform mobile features for production products.',
      'Integrated REST APIs and partnered with UI/UX and backend teams to ship production-ready releases.',
      'Participated in Agile delivery, code reviews, and iterative improvements to app performance and UX.',
    ],
  },
  {
    company: 'Develop.Software LLC',
    role: 'Mobile Developer',
    period: '2024 – 2025',
    url: 'https://www.develop.software/',
    bullets: [
      'Built and optimized cross-platform mobile apps; designed reusable UI components for client products.',
      'Partnered with designers and backend engineers to deliver API-driven, production-ready features.',
      'Applied licensed/open-source pub packages strategically to accelerate delivery without sacrificing quality.',
    ],
  },
  {
    company: 'BringHacks',
    role: 'Part-time Mobile Engineer',
    period: '2023 – 2024',
    bullets: [
      'Shipped consumer mobile app features with iterative Agile delivery and store releases.',
      'Integrated REST/Firebase APIs, fixed defects, and improved UX through widget-level refinements.',
    ],
  },
  {
    company: 'Beings',
    role: 'Mobile Engineer (calling / streaming)',
    period: '2023 – 2024',
    bullets: [
      'Developed real-time communication UI with platform-channel integration for WebRTC/streaming modules.',
      'Configured iOS/Android native build settings and WebRTC packaging for stable call delivery.',
      'Contributed to architecture discussions, reliability fixes, and cross-team coordination in English.',
    ],
  },
  {
    company: 'Medpro',
    role: 'Mobile Developer',
    period: '2020 – 2023',
    bullets: [
      'Owned healthcare mobile apps end-to-end: booking flows, medical workflows, and accessibility-focused UX.',
      'Stack: cross-platform mobile, REST APIs, JWT-style auth, Firebase, FCM push, and release pipelines.',
      'Published and maintained Google Play and App Store releases for BV Mắt, UMC, and UMC2.',
    ],
  },
]

/** All gallery images from every project (MedPro, PakyawKalabaw, BringHacks, HL Mart, …). */
export const allProjectGalleryImages = [
  ...medproImages,
  ...pakyawImages,
  ...bringhacksImages,
  ...hlmartImages,
]

export const projects = [
  {
    id: 'medpro',
    title: 'MedPro',
    role: 'Lead Mobile Developer',
    impact: '3 Hospital Apps · Google Play & App Store',
    category: 'Mobile',
    deviceType: 'mobile',
    featured: true,
    description:
      'Healthcare booking apps for hospitals and clinics (BV Mắt, UMC, UMC2). Cross-platform screens with Dart and BLoC, REST APIs (JWT auth), Firebase, FCM push — released on Google Play and the App Store.',
    highlights: [
      'Shipped & maintained 3 hospital apps (BV Mắt, UMC, UMC2) on Google Play & App Store',
      'Built end-to-end appointment booking, JWT auth, and FCM push notification flows',
      'Designed accessibility-focused medical UX using Dart & BLoC state management',
    ],
    tags: ['Flutter', 'Healthcare', 'Dart', 'BLoC'],
    googlePlayUrl:
      'https://play.google.com/store/apps/details?id=vn.com.medpro&hl=vi',
    appStoreUrl:
      'https://apps.apple.com/vn/app/medpro-%C4%91%E1%BA%B7t-l%E1%BB%8Bch-kh%C3%A1m-b%E1%BB%87nh/id1481561748',
    images: medproImages,
  },
  {
    id: 'pakyawkalabaw',
    title: 'PakyawKalabaw',
    role: 'Full-Stack Mobile Engineer',
    impact: 'Live Dispatch · Flutter + C# + ReactJS',
    category: 'E-Commerce & Logistics',
    deviceType: 'mobile',
    description:
      'Logistics app for contractors and clients in the Philippines. Flutter mobile flows with Google Maps SDK; C# REST APIs and ReactJS admin dashboard for dispatch and order management.',
    highlights: [
      'Integrated Google Maps SDK for live contractor dispatch & route tracking',
      'Connected Flutter mobile client to C# (.NET) REST APIs and ReactJS admin portal',
      'Published production Android build on Google Play for Philippine logistics ops',
    ],
    tags: ['Flutter', 'C#', 'ReactJS', 'Philippines'],
    images: pakyawImages,
    autoSlide: true,
    googlePlayUrl:
      'https://play.google.com/store/apps/details?id=com.developsoftware.pakyawkalabaw',
    liveUrl: 'https://pakyawkalabaw.com/',
  },
  {
    id: 'bringhacks',
    title: 'BringHacks',
    role: 'Mobile Engineer',
    impact: 'Consumer iOS & Android · Firebase + REST',
    category: 'Mobile',
    deviceType: 'mobile',
    description:
      'Consumer tips and quotes app on Android and iOS. Flutter with Firebase/REST APIs and BLoC/Riverpod; React admin companion for content management.',
    highlights: [
      'Built cross-platform iOS & Android consumer experience with BLoC & Riverpod',
      'Integrated Firebase & REST content feeds synced with a React admin companion',
      'Refined widget-level animations and store-ready release builds',
    ],
    tags: ['Flutter', 'Firebase', 'Consumer'],
    images: bringhacksImages,
    autoSlide: true,
  },
  {
    id: 'olivia',
    title: 'Olivia',
    role: 'Mobile & AI Integration Engineer',
    impact: 'Live 3D Avatar · OpenAI & WebSocket',
    category: 'AI & Real-Time',
    deviceType: 'browser',
    featured: true,
    description:
      'AI-powered 3D conversation and chat/video mobile product. Flutter UI for avatar sessions with Riverpod/BLoC, OpenAI/LLM pipelines, and REST/WebSocket event handling for live sessions.',
    highlights: [
      'Engineered real-time 3D avatar conversation UI with Riverpod & BLoC',
      'Connected OpenAI/LLM streaming pipelines over WebSocket & REST event streams',
      'Built low-latency chat/video session controls for interactive AI dialogue',
    ],
    tags: ['Flutter', 'Riverpod', 'LLM', '3D'],
    youtubeUrl: 'https://www.youtube.com/watch?v=9GeXwjuslnQ',
  },
  {
    id: 'hlmart',
    title: 'HL Mart',
    role: 'Mobile Developer',
    impact: 'Full Catalog & Checkout · WooCommerce API',
    category: 'E-Commerce & Logistics',
    deviceType: 'mobile',
    featured: true,
    description:
      'E-commerce mobile app for catalog browsing and online orders. Catalog, cart, and checkout flows with go_router navigation and WooCommerce REST API integration.',
    highlights: [
      'Implemented deep-linkable catalog, cart & checkout flows with go_router',
      'Integrated WooCommerce REST APIs for real-time inventory and order sync',
      'Delivered responsive mobile shopping UX tuned for fast browsing',
    ],
    tags: ['Flutter', 'E-commerce', 'Dart', 'WooCommerce'],
    images: hlmartImages,
    autoSlide: true,
    liveUrl: 'https://hlmart.vn/',
  },
  {
    id: 'beam',
    title: 'Beam',
    role: 'Mobile Engineer (WebRTC)',
    impact: 'Real-Time Voice & Video · Platform Channels',
    category: 'AI & Real-Time',
    deviceType: 'browser',
    featured: true,
    description:
      'Real-time voice and video calling platform. Production calling UI with flutter_webrtc via platform channels, REST/streaming/signaling services, and cross-platform reliability fixes.',
    highlights: [
      'Built production voice & video calling UI with flutter_webrtc & platform channels',
      'Configured native iOS/Android WebRTC packaging and build pipelines',
      'Stabilized signaling & streaming reliability across mobile network transitions',
    ],
    tags: ['Flutter', 'flutter_webrtc', 'Real-time'],
    liveUrl: 'https://beings.com/',
  },
]
