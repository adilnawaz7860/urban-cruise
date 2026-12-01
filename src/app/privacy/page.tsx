import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/shared/legal-page";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Urban Cruise collects, uses and protects your personal information.",
};

const SECTIONS: LegalSection[] = [
  {
    heading: "Information We Collect",
    items: [
      "Enquiries: your name, email, phone number, destination, travel date, number of travellers and message.",
      "Accounts: your name, email, phone number, password (stored in hashed form) and saved packages.",
      "Newsletter: your email address.",
      "Calls and WhatsApp: the details you share with us when you contact us.",
    ],
  },
  {
    heading: "How We Use Your Information",
    items: [
      "To reply to your enquiries and share quotes.",
      "To arrange and manage your bookings.",
      "To run your account and wishlist.",
      "To send travel updates if you subscribed to our newsletter.",
    ],
  },
  {
    heading: "Sharing Your Information",
    text: "We do not sell your personal information. We share it only with the people and services needed to run this website and your trip, such as drivers, hotels, and our hosting, email and storage providers, or when the law requires it.",
  },
  {
    heading: "Cookies and Browser Storage",
    text: "We use cookies to keep you signed in. Your browser also stores preferences such as language and theme. If you block cookies, signing in may not work.",
  },
  {
    heading: "Your Choices",
    text: "You can ask us to show, correct or delete your personal information, or to stop sending you newsletters, by contacting us using the details below.",
  },
  {
    heading: "Changes to This Policy",
    text: "We may update this policy from time to time. The latest version is always available on this page.",
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro="This policy explains what information Urban Cruise collects when you use this website or contact us, and how we use it."
      sections={SECTIONS}
    />
  );
}
