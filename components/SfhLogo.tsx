import Image from "next/image";

interface SfhLogoProps {
  className?: string;
  priority?: boolean;
}

/**
 * Renders the unmodified Sport For Humanity logo (`/sfh-logo.png`, 300x300).
 */
export function SfhLogo({
  className = "h-12 w-12",
  priority = false,
}: SfhLogoProps) {
  return (
    <Image
      src="/sfh-logo.png"
      alt="Sport For Humanity"
      width={300}
      height={300}
      priority={priority}
      className={`shrink-0 object-contain ${className}`}
    />
  );
}
