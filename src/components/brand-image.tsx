import Image from "next/image";

const assets = {
  wordmark: { name: "ornek", width: 141, height: 35 },
  icon: { name: "node", width: 48, height: 48 },
  lockup: { name: "ornek-study", width: 242, height: 48 },
} as const;

export function BrandImage({ variant }: { variant: keyof typeof assets }) {
  const { name, width, height } = assets[variant];
  return (
    <span className={`brand-image brand-image--${variant}`} aria-hidden="true">
      <Image unoptimized src={`${process.env.NEXT_PUBLIC_ORNEK_GUEST === "1" ? "/Ornek-Study" : ""}/branding/${name}-light.svg`} alt="" width={width} height={height} className="brand-image-light" />
      <Image unoptimized src={`${process.env.NEXT_PUBLIC_ORNEK_GUEST === "1" ? "/Ornek-Study" : ""}/branding/${name}-dark.svg`} alt="" width={width} height={height} className="brand-image-dark" />
    </span>
  );
}
