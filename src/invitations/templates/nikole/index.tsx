import { Cormorant, Parisienne } from "next/font/google";
import type { Template } from "../../types";
import {
  BigDay,
  Closing,
  Countdown,
  DressCode,
  Envelope,
  Hero,
  Message,
  Schedule,
} from "./sections";
import "./nikole.css";

const parisienne = Parisienne({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-parisienne",
});
const cormorant = Cormorant({
  subsets: ["latin"],
  variable: "--font-cormorant",
});

export const template: Template = {
  className: `nk ${parisienne.variable} ${cormorant.variable}`,
  order: [
    "hero",
    "message",
    "parents",
    "godparents",
    "date",
    "calendar",
    "venue",
    "reception",
    "teaCeremony",
    "countdown",
    "story",
    "schedule",
    "party",
    "dressCode",
    "gallery",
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
    message: Message,
    date: BigDay,
    countdown: Countdown,
    schedule: Schedule,
    dressCode: DressCode,
    closing: Closing,
  },
};
