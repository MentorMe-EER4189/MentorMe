export interface Mentor {
  id: string;
  name: string;
  shortName: string;
  role: string;
  category: "Engineering" | "Education" | "Finance" | "HR";
  avatarUrl: string;
  available: boolean;
}

export const mentorsData: Mentor[] = [
  {
    id: "1",
    name: "Dr. Dilum Rathnayake",
    shortName: "Dilum",
    role: "Software Engineer",
    category: "Engineering",
    avatarUrl:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80",
    available: true,
  },
  {
    id: "2",
    name: "Mr. Nipun Akalanka",
    shortName: "Nipun",
    role: "Maths Teacher",
    category: "Education",
    avatarUrl:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80",
    available: true,
  },
  {
    id: "3",
    name: "Mr. Supun Vithanage",
    shortName: "Supun",
    role: "Financial Advisor",
    category: "Finance",
    avatarUrl:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&auto=format&fit=crop&q=80",
    available: false,
  },
  {
    id: "4",
    name: "Mr. Kasun Liyanage",
    shortName: "Kasun",
    role: "Software Engineer",
    category: "Engineering",
    avatarUrl:
      "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&auto=format&fit=crop&q=80",
    available: true,
  },
  {
    id: "5",
    name: "Mr. Suraj Samaraweera",
    shortName: "Suraj",
    role: "Senior Software Engineer",
    category: "Engineering",
    avatarUrl:
      "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&auto=format&fit=crop&q=80",
    available: true,
  },
  {
    id: "6",
    name: "Dr. Dasun Madushan",
    shortName: "Dasun",
    role: "Software Engineer",
    category: "Engineering",
    avatarUrl:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&auto=format&fit=crop&q=80",
    available: false,
  },
  {
    id: "7",
    name: "Mr. Namal Jayasinghe",
    shortName: "Namal",
    role: "Software Engineer",
    category: "Engineering",
    avatarUrl:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80",
    available: true,
  },
  {
    id: "8",
    name: "Dr. Rathnayake",
    shortName: "Rathnayake",
    role: "Human Resources Manager",
    category: "HR",
    avatarUrl:
      "https://images.unsplash.com/photo-1544723795-3fb6469f5b39?w=400&auto=format&fit=crop&q=80",
    available: true,
  },
    {
    id: "2",
    name: "Mr. lakmin navodya",
    shortName: "lakmin",
    role: "Maths Teacher",
    category: "Education",
    avatarUrl:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80",
    available: true,
  },
];