/* Iconos de lucide-react con los valores por defecto del sistema visual: 16 px y trazo 1.75. */
import type { ComponentType, CSSProperties } from "react";
import * as L from "lucide-react";

export interface IconProps {
  size?: number;
  className?: string;
  color?: string;
  strokeWidth?: number;
  style?: CSSProperties;
}
export type IconType = ComponentType<IconProps>;

const mk = (Base: L.LucideIcon, name: string): IconType => {
  const C = ({ size = 16, className = "", color, strokeWidth = 1.75, style }: IconProps) => (
    <Base size={size} className={className} color={color} strokeWidth={strokeWidth} style={{ flex: "none", ...style }} aria-hidden="true" focusable="false" />
  );
  C.displayName = name;
  return C;
};

export const Compass = mk(L.Compass, "Compass");
export const Cube = mk(L.Box, "Cube");
export const LayoutGrid = mk(L.LayoutGrid, "LayoutGrid");
export const MapIcon = mk(L.Map, "MapIcon");
export const MessageSquare = mk(L.MessageSquare, "MessageSquare");
export const Headphones = mk(L.Headphones, "Headphones");
export const Coins = mk(L.Coins, "Coins");
export const Landmark = mk(L.Landmark, "Landmark");
export const Globe = mk(L.Globe, "Globe");
export const Command = mk(L.Command, "Command");
export const PanelRightClose = mk(L.PanelRightClose, "PanelRightClose");
export const PanelRightOpen = mk(L.PanelRightOpen, "PanelRightOpen");
export const Search = mk(L.Search, "Search");
export const ArrowRight = mk(L.ArrowRight, "ArrowRight");
export const ArrowLeft = mk(L.ArrowLeft, "ArrowLeft");
export const Ship = mk(L.Ship, "Ship");
export const Sailboat = mk(L.Sailboat, "Sailboat");
export const TreePalm = mk(L.TreePalm, "TreePalm");
export const Building2 = mk(L.Building2, "Building2");
export const Turtle = mk(L.Turtle, "Turtle");
export const CalendarDays = mk(L.CalendarDays, "CalendarDays");
export const Briefcase = mk(L.Briefcase, "Briefcase");
export const ArrowUpRight = mk(L.ArrowUpRight, "ArrowUpRight");
export const Check = mk(L.Check, "Check");
export const X = mk(L.X, "X");
export const Play = mk(L.Play, "Play");
export const Pause = mk(L.Pause, "Pause");
export const RotateCcw = mk(L.RotateCcw, "RotateCcw");
export const Send = mk(L.Send, "Send");
export const CornerDownLeft = mk(L.CornerDownLeft, "CornerDownLeft");
export const FolderOpen = mk(L.FolderOpen, "FolderOpen");
export const Lock = mk(L.Lock, "Lock");
export const CreditCard = mk(L.CreditCard, "CreditCard");
export const Phone = mk(L.Phone, "Phone");
export const Plane = mk(L.Plane, "Plane");
export const ChevronDown = mk(L.ChevronDown, "ChevronDown");
export const TrendingDown = mk(L.TrendingDown, "TrendingDown");
export const Hourglass = mk(L.Hourglass, "Hourglass");
export const Plus = mk(L.Plus, "Plus");
export const Route = mk(L.Route, "Route");
export const Inbox = mk(L.Inbox, "Inbox");
export const Mail = mk(L.Mail, "Mail");
export const Sparkles = mk(L.Sparkles, "Sparkles");

/** Tótem vertical del kiosco (no existe en lucide con esta proporción 9:16). */
export const Monitor: IconType = ({ size = 16, className = "", color, strokeWidth = 1.75, style }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color || "currentColor"} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className} style={{ flex: "none", ...style }} aria-hidden="true" focusable="false">
    <rect x="6" y="2" width="12" height="16" rx="2" />
    <path d="M12 18v4" />
    <path d="M8 22h8" />
    <path d="M9.5 6h5" />
  </svg>
);
