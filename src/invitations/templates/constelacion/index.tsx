import { Alegreya_Sans, Marcellus } from "next/font/google";
import type { Template } from "../../types";
import { Closing, Envelope, EventDate, Hero, Schedule } from "./sections";
import "./constelacion.css";

const marcellus = Marcellus({ weight: "400", subsets: ["latin"], variable: "--font-marcellus" });
const alegreya = Alegreya_Sans({ weight: ["400", "700"], subsets: ["latin"], variable: "--font-alegreya" });

export const template: Template = {
  className: `co ${marcellus.variable} ${alegreya.variable}`,
  order: [
    "hero",
    "message",
    "date",
    "countdown",
    "calendar",
    "venue",
    "reception",
    "schedule",
    "teaCeremony",
    "story",
    "gallery",
    "parents",
    "godparents",
    "party",
    "dressCode",
    "rsvp",
    "seating",
    "lodging",
    "livestream",
    "gifts",
    "bank",
    "quiz",
    "songs",
    "faq",
    "guestPhotos",
    "guestbook",
    "memorial",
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
