export interface CityHub {
  id: string;
  name: string;
  state: string;
  isTier1: boolean;
  branchName: string;
  tutorCount: number;
  studentCount: number;
  localities: string[];
}

export const CITY_HUBS: CityHub[] = [
  {
    id: 'city-blr',
    name: 'Bengaluru',
    state: 'Karnataka',
    isTier1: true,
    branchName: 'Bengaluru Tech & Education Hub - Koramangala',
    tutorCount: 148,
    studentCount: 420,
    localities: [
      'Koramangala',
      'Indiranagar',
      'HSR Layout',
      'Whitefield',
      'Jayanagar',
      'Hebbal',
      'JP Nagar',
      'Electronic City',
    ],
  },
  {
    id: 'city-del',
    name: 'Delhi NCR',
    state: 'Delhi',
    isTier1: true,
    branchName: 'Delhi Capital Regional Hub - South Ext.',
    tutorCount: 184,
    studentCount: 560,
    localities: [
      'South Extension',
      'Vasant Kunj',
      'Dwarka',
      'Noida Sector 62',
      'Gurgaon DLF Phase 5',
      'Greater Kailash',
      'Rohini',
    ],
  },
  {
    id: 'city-mum',
    name: 'Mumbai',
    state: 'Maharashtra',
    isTier1: true,
    branchName: 'Mumbai Coastal Branch - Bandra West',
    tutorCount: 162,
    studentCount: 490,
    localities: [
      'Bandra West',
      'Andheri East',
      'Powai',
      'Juhu',
      'Borivali West',
      'Thane West',
      'Navi Mumbai Vashi',
    ],
  },
  {
    id: 'city-hyd',
    name: 'Hyderabad',
    state: 'Telangana',
    isTier1: true,
    branchName: 'Hyderabad Cyber Branch - Hitec City',
    tutorCount: 118,
    studentCount: 340,
    localities: [
      'Hitec City',
      'Gachibowli',
      'Jubilee Hills',
      'Banjara Hills',
      'Kukatpally',
      'Madhapur',
      'Secunderabad',
    ],
  },
  {
    id: 'city-pun',
    name: 'Pune',
    state: 'Maharashtra',
    isTier1: true,
    branchName: 'Pune Academic Hub - Kothrud',
    tutorCount: 94,
    studentCount: 280,
    localities: [
      'Kothrud',
      'Viman Nagar',
      'Baner',
      'Aundh',
      'Wakad',
      'Hinjewadi',
      'Koregaon Park',
    ],
  },
  {
    id: 'city-chn',
    name: 'Chennai',
    state: 'Tamil Nadu',
    isTier1: true,
    branchName: 'Chennai Metro Branch - Anna Nagar',
    tutorCount: 96,
    studentCount: 295,
    localities: [
      'Anna Nagar',
      'Adyar',
      'T. Nagar',
      'Velachery',
      'Mylapore',
      'OMR',
      'Nungambakkam',
    ],
  },
  {
    id: 'city-kol',
    name: 'Kolkata',
    state: 'West Bengal',
    isTier1: true,
    branchName: 'Kolkata East Hub - Salt Lake City',
    tutorCount: 78,
    studentCount: 220,
    localities: [
      'Salt Lake Sector 1',
      'New Town',
      'Ballygunge',
      'Alipore',
      'Park Street',
      'Gariahat',
    ],
  },
  {
    id: 'city-ahm',
    name: 'Ahmedabad',
    state: 'Gujarat',
    isTier1: true,
    branchName: 'Ahmedabad Central - Bodakdev',
    tutorCount: 68,
    studentCount: 195,
    localities: [
      'Bodakdev',
      'Satellite',
      'Vastrapur',
      'Prahlad Nagar',
      'Navrangpura',
      'Thaltej',
    ],
  },
  {
    id: 'city-jpr',
    name: 'Jaipur',
    state: 'Rajasthan',
    isTier1: false,
    branchName: 'Jaipur Heritage Branch - Malviya Nagar',
    tutorCount: 52,
    studentCount: 160,
    localities: [
      'Malviya Nagar',
      'Vaishali Nagar',
      'C-Scheme',
      'Mansarovar',
      'Raja Park',
      'Tonk Road',
    ],
  },
  {
    id: 'city-lko',
    name: 'Lucknow',
    state: 'Uttar Pradesh',
    isTier1: false,
    branchName: 'Lucknow Awadh Branch - Gomti Nagar',
    tutorCount: 50,
    studentCount: 155,
    localities: [
      'Gomti Nagar',
      'Hazratganj',
      'Aliganj',
      'Indira Nagar',
      'Mahanagar',
      'Ashiyana',
    ],
  },
  {
    id: 'city-pat',
    name: 'Patna',
    state: 'Bihar',
    isTier1: false,
    branchName: 'Patna Central Academic Branch - Boring Road',
    tutorCount: 88,
    studentCount: 260,
    localities: [
      'Boring Road',
      'Kankarbagh',
      'Bailey Road',
      'Rajendra Nagar',
      'Anisabad',
      'Patliputra Colony',
    ],
  },
  {
    id: 'city-ran',
    name: 'Ranchi',
    state: 'Jharkhand',
    isTier1: false,
    branchName: 'Ranchi Regional Hub - Lalpur',
    tutorCount: 48,
    studentCount: 140,
    localities: ['Lalpur', 'Doranda', 'Kanke Road', 'Hinoo', 'Bariatu'],
  },
];

export const IMPACT_METRICS = [
  { value: '6+ Years', label: 'Teaching school students since 2019' },
  { value: '2,749+', label: 'All-time 1-on-1 tuition enrolments' },
  { value: '5,027+', label: 'Student learning profiles created' },
  { value: '6 Countries', label: 'Live classrooms across India & abroad' },
];

export const ONE_ON_ONE_COMPARISON = [
  {
    moment: 'The chapter',
    groupClass: 'The group follows its fixed shared batch plan regardless of your school schedule.',
    oneOnOne: 'Your dedicated teacher opens the exact fractions chapter in your child’s own schoolbook.',
  },
  {
    moment: 'A tricky step',
    groupClass: 'Several children share limited question time and hesitant learners stay quiet.',
    oneOnOne: 'Your child can pause mid-step and ask, “Why is one half bigger than one third?”',
  },
  {
    moment: 'Before the test',
    groupClass: 'The batch revises together on a generic date that may not match school unit tests.',
    oneOnOne: 'Thursday’s lesson becomes targeted practice and revision directly for Friday’s paper.',
  },
];

export const SUBJECT_CONCEPT_CHECKS = {
  maths: {
    grades: 'Classes 3–10',
    question: 'How much orange is one wedge when cut into four equal parts?',
    answer: 'One quarter (1/4). Four equal wedges make one whole orange.',
  },
  science: {
    grades: 'Classes 3–10',
    question: 'Which part of a bean seed grows out first during germination?',
    answer: 'The little root (radicle) emerges first and grows downward to absorb water; the shoot grows upward toward light.',
  },
  sst: {
    grades: 'Classes 3–8',
    question: 'With north at the top of a map, which way is the park located to the right of school?',
    answer: 'East. When north points to the top of a map, east is always to your right.',
  },
  english: {
    grades: 'Classes 3–10',
    question: 'Why does “Although it rained, we completed the match” require a comma?',
    answer: 'When a subordinate clause opens a sentence, a comma separates it cleanly from the main independent clause.',
  },
};

export interface FamilyReview {
  id: string;
  studentOrParent: string;
  context: string;
  title: string;
  quote: string;
  outcome: string;
  initials: string;
  accentBg: string;
}

export const FAMILY_REVIEWS: FamilyReview[] = [
  {
    id: 'rev-renuka',
    studentOrParent: 'Renuka',
    context: 'Class 7 · CBSE',
    title: 'Renuka’s experience with Maths',
    quote:
      'Whenever I got stuck on fractions or algebraic steps in class, I felt shy raising my hand. In my one-on-one sessions, my teacher lets me stop immediately, writes out my working on the board, and explains until every step clicks.',
    outcome: 'Improved Maths unit test scores from 72% to 93% in one term.',
    initials: 'RN',
    accentBg: 'bg-teal-100 text-teal-900',
  },
  {
    id: 'rev-samapika',
    studentOrParent: 'Samapika’s Family',
    context: 'Family review · School Holidays',
    title: 'Samapika’s lessons during the school holidays',
    quote:
      'We used the summer break to bridge weak Science and Maths fundamentals using her upcoming school textbooks. When school reopened, she already understood the first three chapters and started participating actively.',
    outcome: 'Completed 3 foundation chapters ahead of the new academic term.',
    initials: 'SM',
    accentBg: 'bg-cyan-100 text-cyan-900',
  },
  {
    id: 'rev-shivaansh',
    studentOrParent: 'Shivaansh’s Father',
    context: 'Parent review · CBSE',
    title: 'Shivaansh’s father on online tuition',
    quote:
      'With crowded group tuition, you never know whether your child actually solved the worksheet or just copied answers. Here, the teacher watches every step live on the whiteboard and the support team keeps us updated on test readiness.',
    outcome: 'Zero commute time and consistent weekly subjective test feedback.',
    initials: 'SF',
    accentBg: 'bg-emerald-100 text-emerald-900',
  },
  {
    id: 'rev-leroy',
    studentOrParent: 'Leroy’s Family',
    context: 'Family review · ICSE',
    title: 'Leroy’s experience with schoolwork',
    quote:
      'Whenever his school shifts chapter order before an exam, the tutor adapts immediately instead of forcing a rigid schedule. Homework evenings at home are much calmer now.',
    outcome: 'Consistent homework completion across Maths, Physics, and Chemistry.',
    initials: 'LR',
    accentBg: 'bg-sky-100 text-sky-900',
  },
  {
    id: 'rev-mayank',
    studentOrParent: 'Mayank',
    context: 'Class 10 · ICSE',
    title: 'Mayank on preparing for Board Maths',
    quote:
      'Bi-weekly timed subjective papers and line-by-line review of my written derivations helped me eliminate silly calculation errors before my Class 10 ICSE board exams.',
    outcome: 'Scored 96% in ICSE Class 10 Mathematics.',
    initials: 'MK',
    accentBg: 'bg-slate-200 text-slate-800',
  },
];

export const PARTNER_SCHOOLS = [
  'Shiv Nadar School',
  'Sanskriti School',
  'Greenwood High International School',
  'Scottish High International School',
  'Lotus Valley International School',
  'Pathways School',
  'SAI International School',
  'Delhi Public School',
  'Chatrabhuj Narsee School',
  'Global Indian International School',
];

export const GLOBAL_COUNTRIES = [
  { name: 'India', code: 'IN', timezone: 'IST (UTC+5:30)', slotNote: 'After-school evening & weekend slots' },
  { name: 'United States', code: 'US', timezone: 'EST / CST / PST', slotNote: 'Aligned with US evening school hours' },
  { name: 'United Kingdom', code: 'UK', timezone: 'GMT / BST', slotNote: 'After-school UK afternoon & weekend slots' },
  { name: 'Netherlands', code: 'NL', timezone: 'CET / CEST', slotNote: 'Flexible Central European weekday lessons' },
  { name: 'United Arab Emirates', code: 'UAE', timezone: 'GST (UTC+4)', slotNote: 'Synced with Gulf CBSE / ICSE / IB calendars' },
  { name: 'Australia', code: 'AU', timezone: 'AEST / AEDT', slotNote: 'Matched to Australian term schedules' },
];

export const TEACHER_SUPPORT_PILLARS = [
  {
    number: '01',
    title: 'A teacher matched to their class and subject',
    description:
      'We assign a vetted, university-certified teacher matched specifically to your child’s grade, school board, textbook, and Maths, Science, or English needs.',
  },
  {
    number: '02',
    title: 'Clear English and time to speak',
    description:
      'Your child can ask questions mid-explanation, show their handwritten or whiteboard working, and receive calm, step-by-step feedback on every concept.',
  },
  {
    number: '03',
    title: 'Help with changes and follow-ups',
    description:
      'Our dedicated academic support team handles class rescheduling, syllabus order updates, and regular parent follow-ups on chapters, practice, and exam revision.',
  },
];

export const PER_CLASS_PACKAGES = [
  {
    id: 'pkg-6m',
    name: '6-Month Package',
    pricePerClass: '₹350',
    cadence: 'per class',
    recommended: true,
    summary: 'Three live one-to-one lessons each week for Classes 3–10 across a full semester.',
    highlights: [
      '3 live 1-on-1 classes every week with your dedicated teacher',
      'Aligned to your child’s exact school textbooks & exam calendar',
      'Maths & Science (Classes 3–10) + Social Science guidance (Classes 3–6)',
      'Dedicated parent support team for scheduling & progress follow-ups',
    ],
  },
  {
    id: 'pkg-3m',
    name: '3-Month Package',
    pricePerClass: '₹450',
    cadence: 'per class',
    recommended: false,
    summary: 'Three live one-to-one lessons each week for Classes 3–10, ideal for term prep.',
    highlights: [
      '3 live 1-on-1 classes every week with your dedicated teacher',
      'Targeted chapter recovery and upcoming school unit test preparation',
      'Interactive digital whiteboard & doubt solving in every session',
      '100% Free Tutor Replacement Guarantee if teaching style needs adjustment',
    ],
  },
];

export const HOMEPAGE_PARENT_FAQS = [
  {
    q: 'My child has a test soon. Can we start with that chapter?',
    a: 'Yes. Share the chapter, textbook pages, or school worksheet with us before the first session. Your teacher can focus immediately on what your child needs for the upcoming test, then plan the rest of the term smoothly.',
  },
  {
    q: 'What if the school changes the order of chapters?',
    a: 'Simply let your teacher know what the school is covering this week. Because every class is 1-on-1, the lesson plan follows your child’s schoolwork and shifts immediately whenever school teachers change sequence.',
  },
  {
    q: 'Can families outside India enquire?',
    a: 'Yes. We actively teach students in the United States, United Kingdom, Netherlands, UAE, and Australia alongside India. Include your time zone and preferred call time, and we will match lesson slots around your child’s school day.',
  },
  {
    q: 'What should we bring to a demo class?',
    a: 'Bring one current homework question, tricky chapter, or school worksheet. It gives the teacher a real starting point and lets both you and your child experience how clearly they explain a topic you already need help with.',
  },
];

export const DEMO_PROCESS_STEPS = [
  {
    step: '01',
    title: 'Share a school topic',
    description: 'A chapter, homework worksheet, or upcoming unit test helps us understand exactly what your child needs.',
  },
  {
    step: '02',
    title: 'Speak with our team',
    description: 'Our academic coordinator calls within 15 minutes to confirm subject, school board, time zone, and demo slot.',
  },
  {
    step: '03',
    title: 'Meet the teacher live',
    description: 'Experience a free 60-minute 1-on-1 whiteboard session and see how clearly your matched tutor explains a real question.',
  },
];

export const SUBJECT_INTEREST_OPTIONS = [
  'Maths and Science',
  'Maths',
  'Science',
  'English & Grammar',
  'Social Science guidance (Classes 3–8)',
  'All Core Subjects',
  'Help me decide',
] as const;

export const BEST_CALL_TIMES = [
  'Morning (local time)',
  'Afternoon (local time)',
  'Evening (local time)',
  'Any time',
] as const;

export const SUPPORT_CHANNELS = {
  enquiriesPhone: '+91 7856850700',
  enquiriesTel: 'tel:+917856850700',
  whatsappNumber: '+91 7856850700',
  whatsappUrl: 'https://wa.me/917856850700',
  tutorPartnerPhone: '+91 7856850700',
  tutorPartnerTel: 'tel:+917856850700',
  email: 'support@studiescorner.in',
};

export const TOPPERS_2024 = [
  {
    initials: 'AN',
    name: 'Anshi',
    score: '97%',
    board: 'Overall - CBSE',
    ringGradient: 'from-[#155E68] to-[#38B6C8]',
    textColor: 'text-[#155E68]',
  },
  {
    initials: 'HA',
    name: 'Harsh',
    score: '96.6%',
    board: 'Overall - ICSE',
    ringGradient: 'from-cyan-700 to-teal-400',
    textColor: 'text-cyan-800',
  },
  {
    initials: 'AR',
    name: 'Aradhya',
    score: '95.6%',
    board: 'Overall - CBSE',
    ringGradient: 'from-emerald-600 to-teal-500',
    textColor: 'text-emerald-800',
  },
  {
    initials: 'AD',
    name: 'Aditya',
    score: '94.4%',
    board: 'Overall - CBSE',
    ringGradient: 'from-slate-800 to-[#288B96]',
    textColor: 'text-slate-800',
  },
];

export const TOPPERS_2023 = [
  { initials: 'RK', name: 'Rohan', score: '96.2%', board: 'Overall - CBSE' },
  { initials: 'MS', name: 'Meera', score: '95.8%', board: 'Overall - ICSE' },
  { initials: 'TP', name: 'Tanvi', score: '95.2%', board: 'Overall - CBSE' },
  { initials: 'DR', name: 'Devendra', score: '94.8%', board: 'Overall - CBSE' },
];

export const FAQ_ITEMS = [
  {
    q: 'My child has a test soon. Can we start with that chapter?',
    a: 'Yes. Share the chapter, textbook, or school worksheet with us. Your assigned teacher focuses first on what your child needs for the test, then organizes the rest of the term around their school calendar.',
  },
  {
    q: 'What if the school changes the order of chapters?',
    a: 'Tell your teacher what the school is covering now. Every lesson is 1-on-1, so the teaching plan adapts immediately to match your child’s exact schoolwork.',
  },
  {
    q: 'Can families outside India enquire?',
    a: 'Yes. Students join us from the US, UK, Netherlands, UAE, Australia, and across India. Share your time zone and preferred call window so we can align classes with your local school day.',
  },
  {
    q: 'How does StudiesCorner vet and select home and online tutors?',
    a: 'We operate a strict 4-stage screening process: 1) Aadhaar and legal identity verification, 2) Degree and academic transcript verification with universities, 3) Live subject test and pedagogical mock class audited by our senior coordinators, and 4) Police verification record audit. Only 4% of tutor applicants are ultimately certified.',
  },
  {
    q: 'What happens during the Free Demo class?',
    a: 'The free demo is a 60-minute diagnostic session via our live online whiteboard (or in-home where available). Bring one current chapter or homework question—the matched tutor works through it live and outlines a clear study plan with zero obligation.',
  },
  {
    q: 'Can I replace a tutor if the teaching style is not a good fit?',
    a: 'Yes, unconditionally. We offer a 100% Free Tutor Replacement Guarantee. If at any point you feel the pace or approach does not match your student’s learning style, our team assigns an alternate verified tutor within 48 hours without penalty.',
  },
  {
    q: 'How does the session entitlement and attendance ledger work?',
    a: 'When you purchase a tuition package (e.g. 3 classes per week), your account tracks every scheduled and completed class transparently. Rescheduled classes with advance notice are never deducted.',
  },
  {
    q: 'What education boards and grades do you support?',
    a: 'We provide specialized subject teachers for CBSE, ICSE, Cambridge / IGCSE, IB (International Baccalaureate), and 20+ Indian State Boards for Classes 3 through 10.',
  },
];

export const QUICK_DISPOSITIONS = [
  { label: 'Details explained, follow-up', text: 'details explained, followup', suggestedStatus: 'Follow-up' as const },
  { label: 'Call back tomorrow', text: 'cx busy want call tomm', suggestedStatus: 'Callback' as const },
  { label: 'Evening after 6 PM', text: 'cx busy want call in evening after 6pm', suggestedStatus: 'Callback' as const },
  { label: 'Busy on another call', text: 'Busy on another call', suggestedStatus: 'Callback' as const },
  { label: 'Demo session booked', text: 'demo booked with academic counselor', suggestedStatus: 'Demo Booked' as const },
  { label: 'Enrolled elsewhere', text: 'already taken elsewhere', suggestedStatus: 'Not Interested' as const },
  { label: 'Duplicate entry', text: 'Duplicate', suggestedStatus: 'Duplicate' as const },
];

export const SAMPLE_CSV_DATA = `Name,Contact,City,Std,Location,School,Source,Tagging
Aarav Mehta,+919820112233,Mumbai,8,Andheri West,Jamnabai Narsee,online,interested in math batch
Priya Nair,+919845667788,Bengaluru,6,Koramangala,Bethany High,offline,campus booth enquiry
Kabir Singh,+919811445566,Other,9,Chandigarh,St. John High,ai_missed,AI Missed inbound enquiry`;
