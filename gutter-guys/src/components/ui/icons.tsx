import type { SVGProps } from "react";
import type { ServiceConfig } from "@config/services";

type IconProps = SVGProps<SVGSVGElement>;

/** Simple line icons (24px grid, 2px stroke, currentColor). Decorative by default. */
function Icon({ children, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

export const PhoneIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />
  </Icon>
);

export const ArrowIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Icon>
);

export const CheckIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M20 6 9 17l-5-5" />
  </Icon>
);

export const PinIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z" />
    <circle cx="12" cy="10" r="3" />
  </Icon>
);

export const MapIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z" />
    <path d="M9 4v14M15 6v14" />
  </Icon>
);

export const ClockIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </Icon>
);

export const ShieldIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <path d="m9 12 2 2 4-4" />
  </Icon>
);

export const StarIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z" />
  </Icon>
);

export const CalendarIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </Icon>
);

export const RainIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M20 16.6A5 5 0 0 0 18 7h-1.3A8 8 0 1 0 4 15.3" />
    <path d="M8 19v2M8 13v2M16 19v2M16 13v2M12 21v2M12 15v2" />
  </Icon>
);

export const CameraIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z" />
    <circle cx="12" cy="13" r="3" />
  </Icon>
);

export const MessageIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </Icon>
);

export const MenuIcon = ({ open, ...p }: IconProps & { open?: boolean }) => (
  <Icon {...p}>{open ? <path d="M18 6 6 18M6 6l12 12" /> : <path d="M4 6h16M4 12h16M4 18h16" />}</Icon>
);

/* Service icons */

export const GutterIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M2 8h20" />
    <path d="M3 8v4a3 3 0 0 0 3 3h12a3 3 0 0 0 3-3V8" />
    <path d="M7 11.5c1.5-1 3-1 4.5 0s3 1 4.5 0" />
  </Icon>
);

export const DownspoutIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M3 4h12v3H3z" />
    <path d="M11 7v4a3 3 0 0 0 3 3h0a3 3 0 0 1 3 3v4" />
    <path d="M15 7v2" />
    <path d="M20 21v-2" />
  </Icon>
);

export const WrenchIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M14.7 6.3a4 4 0 0 0 5 5l-9 9a2.1 2.1 0 0 1-3-3l9-9a4 4 0 0 0-5-5l2.6 2.6-.6 2.4-2.4.6z" />
  </Icon>
);

export const GuardIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M3 9v3a3 3 0 0 0 3 3h12a3 3 0 0 0 3-3V9" />
    <path d="M2 9h20" />
    <path d="M5 6l2 3M9 6l2 3M13 6l2 3M17 6l2 3" />
  </Icon>
);

export const RoofIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M2 12 12 4l10 8" />
    <path d="M5 10v10h14V10" />
    <path d="M14 7.5l1.5-1.5M8 9l1-1" />
  </Icon>
);

export const ToolboxIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M3 9h18v10H3z" />
    <path d="M9 9V6h6v3" />
    <path d="M3 13h18" />
    <path d="M10 12v2M14 12v2" />
  </Icon>
);

export const VentIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="3" y="4" width="11" height="17" rx="2" />
    <circle cx="8.5" cy="14" r="3.5" />
    <path d="M6 7h2" />
    <path d="M14 8h3a3 3 0 0 1 3 3v2" />
    <path d="M18 17v1M21 16v3" />
  </Icon>
);

export const SprayIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M3 21l4-4" />
    <path d="M6 14l4 4" />
    <path d="M8 16l7-7" />
    <path d="M15 9l1.5-1.5" />
    <path d="M19 4.5l1.5-1M19.5 8H22M19 11.5l1.5 1" />
  </Icon>
);

export const SolarIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M6 13h14l-2 8H2z" />
    <path d="M4 17h15M11 13l-1.5 8" />
    <circle cx="16" cy="6" r="2" />
    <path d="M16 1.5v1M20.5 6h-1M12.5 6h-1M19 3l-.7.7M13 3l.7.7" />
  </Icon>
);

export const WindowIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="4" y="3" width="16" height="18" rx="1" />
    <path d="M12 3v18M4 12h16" />
    <path d="M6.5 7.5l2-2M6.5 10l4-4" />
  </Icon>
);

export const DrivewayIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M9 3 4 21M15 3l5 18" />
    <path d="M12 5v2M12 10.5v3M12 17v4" />
  </Icon>
);

export const LeafIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M5 20c0-9 6-15 15-16-.5 9.5-6.5 15-15 16z" />
    <path d="M4 21l10-10" />
  </Icon>
);

export const DumpsterIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M3 10l1.5-4h15l1.5 4z" />
    <path d="M4 10h16l-1.5 9h-13z" />
    <path d="M9 13v3M12 13v3M15 13v3" />
    <circle cx="7.5" cy="21" r="1" />
    <circle cx="16.5" cy="21" r="1" />
  </Icon>
);

export const LightsIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M2 4q10 8 20 0" />
    <path d="M6 6.6v1.6M12 8v1.6M18 6.6v1.6" />
    <ellipse cx="6" cy="10.8" rx="1.8" ry="2.6" />
    <ellipse cx="12" cy="12.2" rx="1.8" ry="2.6" />
    <ellipse cx="18" cy="10.8" rx="1.8" ry="2.6" />
  </Icon>
);

export const GateIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M3 3v18M21 3v18" />
    <path d="M3 7h18M3 17h18" />
    <path d="M3 17L21 7" />
    <path d="M9 7v10M15 7v10" />
  </Icon>
);

export const MailboxIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M3 14V9a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v5z" />
    <path d="M7 5a4 4 0 0 1 4 4v5" />
    <path d="M15 11V3h3" />
    <path d="M12 14v7M8 21h8" />
  </Icon>
);

export const SparkIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 3v4M12 17v4M3 12h4M17 12h4" />
    <path d="M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8" />
    <circle cx="12" cy="12" r="1.5" />
  </Icon>
);

export const StumpIcon = (p: IconProps) => (
  <Icon {...p}>
    <ellipse cx="12" cy="9" rx="7" ry="2.5" />
    <path d="M5 9v8M19 9v8" />
    <path d="M5 17c-1 1-2 2-3 2M19 17c1 1 2 2 3 2M5 17c2 1.5 12 1.5 14 0" />
    <path d="M10 9c0-.8 4-.8 4 0" />
  </Icon>
);

export const TruckIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M2 5h12v11H2z" />
    <path d="M14 9h4l4 4v3h-8" />
    <circle cx="6" cy="18" r="2" />
    <circle cx="18" cy="18" r="2" />
  </Icon>
);

const serviceIcons: Record<ServiceConfig["icon"], (p: IconProps) => React.JSX.Element> = {
  gutter: GutterIcon,
  downspout: DownspoutIcon,
  wrench: WrenchIcon,
  guard: GuardIcon,
  roof: RoofIcon,
  toolbox: ToolboxIcon,
  vent: VentIcon,
  spray: SprayIcon,
  solar: SolarIcon,
  window: WindowIcon,
  driveway: DrivewayIcon,
  leaf: LeafIcon,
  dumpster: DumpsterIcon,
  lights: LightsIcon,
  gate: GateIcon,
  mailbox: MailboxIcon,
  spark: SparkIcon,
  stump: StumpIcon,
  truck: TruckIcon,
};

export function ServiceIcon({ name, ...p }: IconProps & { name: ServiceConfig["icon"] }) {
  const C = serviceIcons[name];
  return <C {...p} />;
}
