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

export const TOPPERS_2024 = [
  {
    initials: 'AN',
    name: 'Anshi',
    score: '97%',
    board: 'Overall - CBSE',
    ringGradient: 'from-blue-600 to-indigo-600',
    textColor: 'text-blue-800',
  },
  {
    initials: 'HA',
    name: 'Harsh',
    score: '96.6%',
    board: 'Overall - ICSE',
    ringGradient: 'from-purple-600 to-pink-600',
    textColor: 'text-purple-800',
  },
  {
    initials: 'AR',
    name: 'Aradhya',
    score: '95.6%',
    board: 'Overall - CBSE',
    ringGradient: 'from-emerald-600 to-teal-600',
    textColor: 'text-emerald-800',
  },
  {
    initials: 'AD',
    name: 'Aditya',
    score: '94.4%',
    board: 'Overall - CBSE',
    ringGradient: 'from-amber-600 to-orange-600',
    textColor: 'text-amber-800',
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
    q: 'How does TrueLearn vet and select home and online tutors?',
    a: 'We operate a strict 4-stage screening process: 1) Aadhaar and legal identity verification, 2) Degree and academic transcript verification with universities, 3) Live subject test and pedagogical mock class audited by our senior coordinators, and 4) Police verification record audit. Only 4% of tutor applicants are ultimately certified.',
  },
  {
    q: 'What happens during the Free Demo class?',
    a: 'The free trial is a 45-minute diagnostic session at your home or via our live online whiteboard. The matched tutor reviews your child’s current textbooks, diagnoses conceptual gaps in a topic of your choice, and provides a clear lesson breakdown. There is zero obligation to enroll.',
  },
  {
    q: 'Can I replace a tutor if the teaching style is not a good fit?',
    a: 'Yes, unconditionally. We offer a 100% Free Tutor Replacement Guarantee. If at any point you feel the pace, accent, or approach does not match your student’s learning style, our Operations team will assign an alternate verified tutor within 48 hours without any penalty or lost session credits.',
  },
  {
    q: 'How does the session entitlement and attendance ledger work?',
    a: 'When you purchase a tuition package (e.g. 12 classes per month), your account is credited with exactly 12 session entitlements in an auditable ledger. When a tutor marks attendance as "Present", one credit is consumed and you receive a notification with lesson notes. Rescheduled classes are never deducted.',
  },
  {
    q: 'What education boards and grades do you support?',
    a: 'We provide specialized subject teachers for CBSE, ICSE, Cambridge / IGCSE, IB (International Baccalaureate), and State Boards from Class 1 through Class 12, as well as college-level entrance foundation courses.',
  },
  {
    q: 'How are fee payments and invoices handled?',
    a: 'Tuition fees are invoiced monthly via secure Razorpay checkout (UPI, NetBanking, Debit/Credit Cards). Parents receive computer-generated GST tax receipts and can track payment history in the Parent Desk.',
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
