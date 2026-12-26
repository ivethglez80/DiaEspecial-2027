import { Karla, Young_Serif } from "next/font/google";
import type { Template } from "../../types";
import { Closing, Envelope, EventDate, Hero, Message, Rsvp, Venue } from "./sections";
import "./azulejo.css";

const young = Young_Serif({ weight: "400", subsets: ["latin"], variable: "--font-young" });
const karla = Karla({ subsets: ["latin"], variable: "--font-karla" });

export const template: Template = {
  className: `az ${young.variable} ${karla.variable}`,
  order: [
    "hero",
    "message",
    "date",
    "calendar",
    "venue",
    "reception",
    "teaCeremony",
    "schedule",
    "countdown",
    "parents",
    "godparents",
    "party",
    "gallery",
    "story",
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
    message: Message,
    date: EventDate,
    venue: Venue,
    rsvp: Rsvp,
    closing: Closing,
  },
};
