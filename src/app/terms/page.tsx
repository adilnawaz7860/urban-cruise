import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/shared/legal-page";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The terms that apply when you use the Urban Cruise website and services.",
};

const SECTIONS: LegalSection[] = [
  {
    heading: "Enquiries and Bookings",
    text: "Sending an enquiry or a WhatsApp message is not a confirmed booking. A booking is confirmed only after our team confirms availability, price and details with you.",
  },
  {
    heading: "Prices",
    text: "Prices shown on the website are starting or estimated prices. They can change with travel dates, group size, vehicle, availability and taxes. The final price is the one we confirm with you.",
  },
  {
    heading: "Inclusions and Exclusions",
    text: "Each package covers only what is listed or confirmed for your booking. Anything not mentioned should be treated as not included. Please ask us if you are unsure.",
  },
  {
    heading: "Payments, Cancellations and Refunds",
    text: "Payment, cancellation and refund conditions are shared with you at the time of booking. Please read and agree to them before you pay.",
  },
  {
    heading: "Your Responsibilities",
    items: [
      "Give correct contact and traveller details.",
      "Carry valid identity documents and any permits needed for your trip.",
      "Follow local laws and the rules of temples, monuments, hotels and vehicles.",
    ],
  },
  {
    heading: "Changes and Delays",
    text: "Weather, traffic, road closures, government orders or other events outside our control may change an itinerary. We will try to arrange a suitable alternative, and any extra cost will be discussed with you.",
  },
  {
    heading: "Website Content",
    text: "Photos and descriptions are for general information. The text, images and branding on this website may not be copied or reused without permission.",
  },
  {
    heading: "Governing Law",
    text: "These terms are governed by the laws of India.",
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      intro="These terms apply when you use the Urban Cruise website or book our travel and car services."
      sections={SECTIONS}
    />
  );
}
