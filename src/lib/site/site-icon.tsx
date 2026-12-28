import type { ReactNode } from "react";
import NextImage from "next/image";
import { CirclePlus, House, KeyRound, LogOut, Phone, Receipt, ReceiptText, Users } from "lucide-react";
import { FaInstagram } from "react-icons/fa6";
import type { SiteIconKey } from "./site-content-types";

// Icon for a stored icon key. Default sizes match the menus (20), contact links (24) and telegram (16).
const renderers: Record<SiteIconKey, (size?: number) => ReactNode> = {
  CirclePlus: (s = 20) => <CirclePlus size={s} />,
  ReceiptText: (s = 20) => <ReceiptText size={s} />,
  archiveMinus: (s = 20) => <NextImage src="/svgs/icons/archive-minus(bg-gray-11).svg" width={s} height={s} alt="archiveMenu" />,
  House: (s = 20) => <House size={s} />,
  KeyRound: (s = 20) => <KeyRound size={s} />,
  Users: (s = 20) => <Users size={s} />,
  Receipt: (s = 20) => <Receipt size={s} />,
  LogOut: (s = 20) => <LogOut size={s} />,
  Phone: (s = 24) => <Phone size={s} color="#CB1B1B" />,
  FaInstagram: (s = 24) => <FaInstagram size={s} color="#CB1B1B" />,
  telegram: (s = 16) => <NextImage src="/svgs/icons/telegram.svg" width={s} height={s} alt="telegram" />,
};

export function SiteIcon({ name, size }: { name: SiteIconKey; size?: number }) {
  return <>{renderers[name](size)}</>;
}
