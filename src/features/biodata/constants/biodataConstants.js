export const TOTAL_STEPS = 3;
export const MAX_IMAGES = 4;
export const MAX_FILE_SIZE = 5 * 1024 * 1024;

export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
export const DISABILITY_OPTIONS = ['None', 'Physical', 'Visual', 'Hearing', 'Other'];
export const CREATED_BY_OPTIONS = ['Self', 'Parent', 'Sibling', 'Relative', 'Friend'];

export const LANGUAGE_CHIPS = [
  'Hindi', 'English', 'Bengali', 'Tamil', 'Telugu', 'Marathi',
  'Gujarati', 'Punjabi', 'Kannada', 'Malayalam', 'Odia', 'Urdu',
];

export const INCOME_OPTIONS = [
  'Below 2 LPA', '2–5 LPA', '5–7 LPA', '7–10 LPA',
  '10–15 LPA', '15–25 LPA', '25–50 LPA', '50+ LPA', 'Not Disclosed',
];

export const OCCUPATION_TYPE_OPTIONS = [
  'Government', 'Private', 'Business / Self-Employed', 'Freelancer', 'Defence', 'Not Working',
];

export const EMPLOYMENT_TYPE_OPTIONS = [
  'Full-Time', 'Part-Time', 'Contract', 'Consultant',
];

export const FAMILY_TYPE_OPTIONS = ['Joint Family', 'Nuclear Family', 'Extended Family'];
export const FAMILY_STATUS_OPTIONS = ['Upper Class', 'Upper Middle Class', 'Middle Class', 'Lower Middle Class'];
export const FAMILY_INCOME_OPTIONS = ['Below 2 LPA', '2–5 LPA', '5–10 LPA', '10–20 LPA', '20–50 LPA', '50+ LPA'];
export const FAMILY_VALUES_CHIPS = ['Traditional', 'Modern', 'Religious', 'Liberal', 'Balanced', 'Conservative'];

export const RELIGION_OPTIONS = ['Any', 'Hindu', 'Muslim', 'Christian', 'Sikh', 'Jain', 'Buddhist', 'Other'];

export const EDUCATION_CHIPS = [
  '10th Pass', '12th Pass', 'Diploma', 'Graduate', 'Post Graduate',
  'PhD', 'MBBS', 'B.Tech', 'MBA', 'CA', 'LLB',
];

export const PROFESSION_CHIPS = [
  'Doctor', 'Engineer', 'Teacher', 'Lawyer', 'Business', 'Government Job',
  'IT Professional', 'Banking', 'Army', 'Police', 'Nurse', 'Accountant',
];

export const CITY_CHIPS = [
  'Delhi', 'Mumbai', 'Patna', 'Lucknow', 'Varanasi',
  'Jaipur', 'Pune', 'Bangalore', 'Hyderabad', 'Kolkata',
];

export const HOBBIES_CHIPS = [
  'Reading', 'Cooking', 'Travel', 'Music', 'Dancing', 'Painting',
  'Photography', 'Yoga', 'Gardening', 'Sports', 'Movies', 'Meditation',
];

export const STEP_VALIDATION_FIELDS = {
  1: ['personalInfo.fullName', 'personalInfo.dob', 'personalInfo.caste'],
  2: [
    'educationInfo.highestQualification',
    'preferences.contactName',
    'preferences.contactPhone',
    'preferences.contactEmail',
    'preferences.preferredAgeMax',
  ],
};

export const TEMPLATE_PREVIEW_ROUTES = {
  RoyalMaharaja: 'RoyalMaharaja',
  ModernMinimal: 'ModernMinimal',
  FloralWedding: 'FloralWedding',
  TraditionalIndian: 'TraditionalIndian',
  PremiumDark: 'PremiumDark',
  RoyalBlueDiamond: 'RoyalBlueDiamond',
};
