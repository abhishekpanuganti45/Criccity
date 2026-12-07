import * as React from "react"
import Image from "next/image"

export interface TeamLogoProps {
  /** Full team name, used to build the default alt text ("{name} logo"). */
  name?: string
  /** Short/abbreviated team name, used for the text fallback when no logo is available. */
  shortName: string
  logoUrl?: string | null
  /** Classes for the box wrapping the image (size, shape, border, background). */
  containerClassName: string
  /** Classes applied to the <img>/<Image> element itself. */
  imgClassName?: string
  /** Classes for the fallback element. Defaults to `containerClassName`. */
  fallbackClassName?: string
  /** Content shown when there is no logo. Defaults to the first 3 letters of `shortName`. */
  fallbackContent?: React.ReactNode
  /** Overrides the computed alt text. */
  alt?: string
  imgWidth?: number
  imgHeight?: number
  /** Use next/image instead of a plain <img>. */
  useNextImage?: boolean
  /** "box" renders a div fallback (default), "text" renders a plain span, "none" renders nothing. */
  fallbackVariant?: "box" | "text" | "none"
}

export function TeamLogo({
  name,
  shortName,
  logoUrl,
  containerClassName,
  imgClassName = "size-full object-contain",
  fallbackClassName,
  fallbackContent,
  alt,
  imgWidth,
  imgHeight,
  useNextImage = false,
  fallbackVariant = "box",
}: TeamLogoProps) {
  const altText = alt ?? (name ? `${name} logo` : shortName)

  if (logoUrl) {
    if (useNextImage) {
      return (
        <div className={containerClassName}>
          <Image
            src={logoUrl}
            alt={altText}
            width={imgWidth ?? 40}
            height={imgHeight ?? 40}
            className={imgClassName}
            unoptimized={logoUrl.endsWith(".svg")}
          />
        </div>
      )
    }
    return (
      <div className={containerClassName}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logoUrl}
          alt={altText}
          width={imgWidth}
          height={imgHeight}
          className={imgClassName}
        />
      </div>
    )
  }

  if (fallbackVariant === "none") return null

  const content = fallbackContent ?? shortName.slice(0, 3)

  if (fallbackVariant === "text") {
    return <span className={fallbackClassName}>{content}</span>
  }

  return <div className={fallbackClassName ?? containerClassName}>{content}</div>
}
