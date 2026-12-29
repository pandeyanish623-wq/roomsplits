import {
  BedDouble,
  Briefcase,
  Building2,
  Calendar,
  Clock3,
  Languages,
  MapPin,
  MoonStar,
  Phone,
  ShieldCheck,
  Sparkles,
  UserRound,
  Utensils,
} from "lucide-react";

export const ROLE_LABELS = {
  tenant: "Tenant",
  owner: "Property Owner",
  admin: "Administrator",
};

const TENANT_FIELDS = [
  {
    key: "bio",
    label: "About me",
    type: "textarea",
    maxLength: 280,
    placeholder: "Tell verified owners a bit about your routine, course, or work...",
    icon: UserRound,
  },
  {
    key: "occupation",
    label: "Occupation",
    type: "chips",
    options: ["Student", "Working Professional", "Intern", "Freelancer", "Other"],
    placeholder: "Select your occupation",
    icon: Briefcase,
  },
  {
    key: "organization",
    label: "College or company",
    type: "text",
    maxLength: 100,
    placeholder: "e.g. BIT Mesra or TCS",
    icon: Building2,
  },
  {
    key: "hometown",
    label: "Hometown",
    type: "text",
    maxLength: 80,
    placeholder: "e.g. Ranchi, Jharkhand",
    icon: MapPin,
  },
  {
    key: "foodPreference",
    label: "Food preference",
    type: "chips",
    options: ["Veg", "Non-Veg", "Eggetarian", "Jain", "Flexible"],
    placeholder: "Select meal preference",
    icon: Utensils,
  },
  {
    key: "lifestyle",
    label: "Lifestyle & sleep",
    type: "chips",
    options: ["Early bird", "Night owl", "Quiet & studious", "Social"],
    placeholder: "Describe your daily rhythm",
    icon: MoonStar,
  },
  {
    key: "preferredRoomType",
    label: "Preferred room type",
    type: "chips",
    options: ["Single", "Double Sharing", "Triple Sharing", "Flexible"],
    placeholder: "Choose sharing preference",
    icon: BedDouble,
  },
  {
    key: "moveInTimeline",
    label: "Planned move-in",
    type: "chips",
    options: ["Immediately", "Within 1 month", "Next 2–3 months", "Just exploring"],
    placeholder: "When do you plan to move in?",
    icon: Calendar,
  },
  {
    key: "languages",
    label: "Languages spoken",
    type: "text",
    maxLength: 80,
    placeholder: "e.g. English, Hindi",
    icon: Languages,
  },
  {
    key: "emergencyContact",
    label: "Contact / Emergency contact",
    type: "tel",
    maxLength: 20,
    placeholder: "Optional family or guardian phone",
    helperText: "Kept private on this browser; only share directly when needed.",
    icon: Phone,
  },
];

const OWNER_FIELDS = [
  {
    key: "bio",
    label: "About me & hosting style",
    type: "textarea",
    maxLength: 280,
    placeholder: "Share how you manage your PG/hostel and support residents...",
    icon: UserRound,
  },
  {
    key: "hostingRole",
    label: "Hosting role",
    type: "chips",
    options: ["Direct Property Owner", "Family-managed", "Caretaker / Manager"],
    placeholder: "Select how you manage stays",
    icon: ShieldCheck,
  },
  {
    key: "experienceYears",
    label: "Years hosting",
    type: "number",
    min: 0,
    max: 60,
    placeholder: "e.g. 4",
    icon: Sparkles,
  },
  {
    key: "operatingCity",
    label: "Operating city & area",
    type: "text",
    maxLength: 80,
    placeholder: "e.g. Lalpur, Ranchi",
    icon: MapPin,
  },
  {
    key: "languages",
    label: "Languages spoken",
    type: "text",
    maxLength: 80,
    placeholder: "e.g. Hindi, English",
    icon: Languages,
  },
  {
    key: "callHours",
    label: "Preferred call hours",
    type: "text",
    maxLength: 60,
    placeholder: "e.g. 9 AM – 8 PM",
    icon: Clock3,
  },
  {
    key: "houseCulture",
    label: "House culture / expectations",
    type: "textarea",
    maxLength: 240,
    placeholder: "Quiet study hours, cleanliness norms, visitor expectations...",
    icon: Building2,
  },
  {
    key: "supportPhone",
    label: "Support phone",
    type: "tel",
    maxLength: 20,
    placeholder: "e.g. 9876543210",
    icon: Phone,
  },
];

const ADMIN_FIELDS = [
  {
    key: "bio",
    label: "About me / Role note",
    type: "textarea",
    maxLength: 240,
    placeholder: "Verification & platform governance notes...",
    icon: UserRound,
  },
  {
    key: "department",
    label: "Department / Focus",
    type: "text",
    maxLength: 80,
    placeholder: "e.g. Trust & Safety, Property Review",
    icon: ShieldCheck,
  },
  {
    key: "languages",
    label: "Languages spoken",
    type: "text",
    maxLength: 80,
    placeholder: "e.g. English, Hindi",
    icon: Languages,
  },
];

export function getProfileFields(role) {
  if (role === "owner") return OWNER_FIELDS;
  if (role === "admin") return ADMIN_FIELDS;
  return TENANT_FIELDS;
}
