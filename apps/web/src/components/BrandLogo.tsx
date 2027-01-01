
import Image from "next/image";

interface BrandLogoProps {
  size?: number;
  className?: string;
  priority?: boolean;
  alt?: string;
}

export default function BrandLogo({
  size = 48,
  className = "",
  priority = false,
  alt = "VICE CITY"
}: BrandLogoProps) {
  return (
    <span
      className={`brand-logo ${className}`}
      style={{
        width: size,
        height: size,
        display: "inline-flex",
        flexShrink: 0
      }}
    >
      <Image
        src="/brand/vice-city-logo-light.png"
        alt={alt}
        width={size}
        height={size}
        priority={priority}
        className="logo-light"
        style={{
          width: "100%",
          height: "100%",
          objectFit: "contain"
        }}
      />

      <Image
        src="/brand/vice-city-logo-dark.png"
        alt=""
        aria-hidden="true"
        width={size}
        height={size}
        priority={priority}
        className="logo-dark"
        style={{
          width: "100%",
          height: "100%",
          objectFit: "contain"
        }}
      />

      <style jsx>{`
        .brand-logo {
          position: relative;
          align-items: center;
          justify-content: center;
        }

        .logo-light,
        .logo-dark {
          position: absolute;
          inset: 0;
          transition: opacity 180ms ease;
        }

        .logo-light {
          opacity: 1;
        }

        .logo-dark {
          opacity: 0;
        }

        :global(html.dark) .logo-light {
          opacity: 0;
        }

        :global(html.dark) .logo-dark {
          opacity: 1;
        }
      `}</style>
    </span>
  );
}
