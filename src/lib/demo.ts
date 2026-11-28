import type {
  BarbershopSettings,
  BlockedDate,
  BusinessHour,
  Service,
} from "./types";

/**
 * In-memory seed data used when Supabase isn't configured.
 * Lets the public site render its full premium UI in "demo mode".
 */

export const DEMO_SETTINGS: BarbershopSettings = {
  id: "demo-settings",
  barbershop_name: "Shears & Steel",
  barbershop_email: "hello@shearsandsteel.co",
  barbershop_phone: "+1 (555) 014-2255",
  barbershop_address: "128 Oak Street, Brooklyn, NY 11201",
  slot_interval_minutes: 30,
  booking_notice_hours: 2,
  time_zone: "America/New_York",
  created_at: new Date().toISOString(),
};

export const DEMO_SERVICES: Service[] = [
  {
    id: "demo-1",
    name: "Signature Haircut",
    description:
      "Precision cut tailored to your face, hair texture, and lifestyle. Includes consultation, shampoo, and finish.",
    duration_minutes: 45,
    price: 45,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "demo-2",
    name: "Skin Fade",
    description:
      "A razor-clean fade with seamless blending and a sharp, modern silhouette.",
    duration_minutes: 45,
    price: 50,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "demo-3",
    name: "Beard Sculpt",
    description:
      "Hot towel prep, beard shaping with shears and trimmer, finished with conditioning oil.",
    duration_minutes: 30,
    price: 30,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "demo-4",
    name: "Cut & Beard",
    description:
      "A complete reset — full haircut paired with a tailored beard sculpt.",
    duration_minutes: 75,
    price: 70,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "demo-5",
    name: "Hot Towel Shave",
    description:
      "Traditional straight-razor shave with hot towels, pre-shave oil, and aftershave balm.",
    duration_minutes: 45,
    price: 55,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "demo-6",
    name: "Heritage Service",
    description:
      "The full chair experience — cut, beard, hot towel shave, and signature scalp massage.",
    duration_minutes: 90,
    price: 95,
    is_active: true,
    created_at: new Date().toISOString(),
  },
];

export const DEMO_BUSINESS_HOURS: BusinessHour[] = [
  { id: "h0", weekday: 0, is_open: false, start_time: "10:00", end_time: "17:00" },
  { id: "h1", weekday: 1, is_open: true, start_time: "09:00", end_time: "19:00" },
  { id: "h2", weekday: 2, is_open: true, start_time: "09:00", end_time: "19:00" },
  { id: "h3", weekday: 3, is_open: true, start_time: "09:00", end_time: "20:00" },
  { id: "h4", weekday: 4, is_open: true, start_time: "09:00", end_time: "20:00" },
  { id: "h5", weekday: 5, is_open: true, start_time: "09:00", end_time: "20:00" },
  { id: "h6", weekday: 6, is_open: true, start_time: "09:00", end_time: "18:00" },
];

export const DEMO_BLOCKED_DATES: BlockedDate[] = [];
