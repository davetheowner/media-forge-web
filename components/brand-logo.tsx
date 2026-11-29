import Image from "next/image"

/**
 * Shared brand mark — anvil + eye logo.
 * Use `size` to control the icon container dimensions (default 32px).
 * The <Image> fills the container so it scales cleanly.
 */
export function BrandMark({ size = 32, className = "" }: { size?: number; className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      <Image
        src="/logo.png"
        alt="Media Forge logo"
        width={size - 8}
        height={size - 8}
        className="object-contain invert"
        priority
      />
    </span>
  )
}
