import Link from "next/link";

/** A turned-walnut door knob on a brass rose, with an arrow carved in. It turns a little under the hand. */
export default function BackKnob({ href, label = "Back" }: { href: string; label?: string }) {
  return (
    <Link
      href={href}
      aria-label={label}
      className="group inline-block rounded-full outline-offset-4 focus-visible:outline-2 focus-visible:outline-ember"
    >
      <svg viewBox="0 0 100 100" className="size-18 drop-shadow-[0_7px_9px_#2a1f1766] sm:size-20" aria-hidden>
        <defs>
          <linearGradient id="knob-brass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f8e3a6" />
            <stop offset=".45" stopColor="#b98a42" />
            <stop offset=".7" stopColor="#e2c07a" />
            <stop offset="1" stopColor="#6f4a1d" />
          </linearGradient>
          <radialGradient id="knob-wood" cx=".36" cy=".28" r=".8">
            <stop offset="0" stopColor="#b06c40" />
            <stop offset=".45" stopColor="#6b3a20" />
            <stop offset="1" stopColor="#2a140a" />
          </radialGradient>
          <radialGradient id="knob-shine">
            <stop offset="0" stopColor="#fff3dc" stopOpacity=".6" />
            <stop offset="1" stopColor="#fff3dc" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* the brass rose, not quite round */}
        <path d="M50 3C77 2 97 22 97 49 98 77 77 97 51 97 23 98 3 78 3 51 2 23 23 3 50 3Z" fill="url(#knob-brass)" />
        <circle cx="50" cy="50" r="40" fill="#3a2411" />

        {/* the knob: grain and arrow turn with it, the light stays put */}
        <circle cx="50" cy="50" r="37.5" fill="url(#knob-wood)" />
        <g className="origin-center transition-transform duration-500 ease-out motion-safe:group-hover:-rotate-[24deg] motion-safe:group-active:-rotate-[38deg]">
          <g fill="none" stroke="#1d0c05" strokeOpacity=".3" strokeWidth="1">
            <ellipse cx="54" cy="52" rx="32" ry="28" />
            <ellipse cx="55" cy="53" rx="25" ry="20" />
            <ellipse cx="56" cy="53" rx="18" ry="13" />
          </g>
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M72 52C60 49 46 50 30 51M45 35C41 42 36 47 29 51 36 54 42 59 46 66" stroke="#fff0cf" strokeOpacity=".35" strokeWidth="6" transform="translate(.8 1.4)" />
            <path d="M72 52C60 49 46 50 30 51M45 35C41 42 36 47 29 51 36 54 42 59 46 66" stroke="#f3d793" strokeWidth="5" />
          </g>
        </g>
        <ellipse cx="37" cy="27" rx="17" ry="9" fill="url(#knob-shine)" transform="rotate(-32 37 27)" />
      </svg>
    </Link>
  );
}
