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
    "date",
    "calendar",
    "venue",
    "countdown",
    "schedule",
    "dressCode",
    "gallery",
    "rsvp",
    "bank",
    "guestPhotos",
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
