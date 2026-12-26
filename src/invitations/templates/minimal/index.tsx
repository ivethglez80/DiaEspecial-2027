import { Familjen_Grotesk } from "next/font/google";
import type { Template } from "../../types";
import { Closing, Envelope, EventDate, Hero, Schedule } from "./sections";
import "./minimal.css";

const familjen = Familjen_Grotesk({
  subsets: ["latin"],
  variable: "--font-familjen",
});

export const template: Template = {
  className: `mn ${familjen.variable}`,
  order: [
    "hero",
    "message",
    "date",
    "calendar",
    "countdown",
    "venue",
    "schedule",
    "gallery",
    "dressCode",
    "rsvp",
    "bank",
    "guestPhotos",
    "closing",
  ],
  sections: {
    envelope: Envelope,
    hero: Hero,
    date: EventDate,
    schedule: Schedule,
    closing: Closing,
  },
};
