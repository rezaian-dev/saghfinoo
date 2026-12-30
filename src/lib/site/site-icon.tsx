import type { ReactNode } from "react";
import NextImage from "next/image";
import { CirclePlus, House, KeyRound, LogOut, MapPin, Phone, Receipt, ReceiptText, Users } from "lucide-react";
import type { SiteIconKey } from "./site-content-types";

// Instagram glyph (not in lucide-react); same stroke style as the other icons.
const Instagram = ({ size = 24, color }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="2" y="2" width="20" height="20" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="0.5" fill={color} />
  </svg>
);

// Icon for a stored icon key. Default sizes match the menus (20), contact links (24) and telegram (16).
const renderers: Record<SiteIconKey, (size?: number) => ReactNode> = {
  CirclePlus: (s = 20) => <CirclePlus size={s} />,
  ReceiptText: (s = 20) => <ReceiptText size={s} />,
  archiveMinus: (s = 20) => <NextImage src="/svgs/icons/archive-minus.svg" width={s} height={s} alt="archiveMenu" />,
  House: (s = 20) => <House size={s} />,
  KeyRound: (s = 20) => <KeyRound size={s} />,
  Users: (s = 20) => <Users size={s} />,
  MapPin: (s = 20) => <MapPin size={s} />,
  Receipt: (s = 20) => <Receipt size={s} />,
  LogOut: (s = 20) => <LogOut size={s} />,
  Phone: (s = 24) => <Phone size={s} color="#CB1B1B" />,
  FaInstagram: (s = 24) => <Instagram size={s} color="#CB1B1B" />,
  telegram: (s = 16) => <NextImage src="/svgs/icons/telegram.svg" width={s} height={s} alt="telegram" />,
};

export function SiteIcon({ name, size }: { name: SiteIconKey; size?: number }) {
  return <>{renderers[name](size)}</>;
}
