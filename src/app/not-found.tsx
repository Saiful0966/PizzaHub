import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-[80vh] bg-[#FAF7F5] flex flex-col items-center justify-center px-4 py-12 text-center">
      <div className="relative mb-4 select-none">
        <div className="flex h-36 w-36 items-center justify-center rounded-full bg-rose-50/80">
          <svg
            viewBox="0 0 120 120"
            className="h-28 w-28 drop-shadow-sm"
            aria-label="Cute Pizza Slice"
          >
            <path
              d="M34 62 C22 58, 18 48, 24 42"
              stroke="#1F2937"
              strokeWidth="3.5"
              strokeLinecap="round"
              fill="none"
            />
            <circle cx="24" cy="41" r="4.5" fill="#D91B24" />

            <path
              d="M84 64 C96 62, 102 54, 98 47"
              stroke="#1F2937"
              strokeWidth="3.5"
              strokeLinecap="round"
              fill="none"
            />
            <circle cx="98" cy="46" r="4.5" fill="#D91B24" />

            <path
              d="M52 94 L46 110 L38 110"
              stroke="#1F2937"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <ellipse cx="38" cy="111" rx="6" ry="3.5" fill="#C2410C" />

            <path
              d="M66 94 L72 110 L80 110"
              stroke="#1F2937"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <ellipse cx="80" cy="111" rx="6" ry="3.5" fill="#1F2937" />

            <polygon
              points="60,24 28,88 92,88"
              fill="#FBBF24"
              stroke="#D97706"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />

            <path
              d="M52 24 Q60 17 68 24 L64 31 L56 31 Z"
              fill="#F59E0B"
              stroke="#B45309"
              strokeWidth="2"
              strokeLinejoin="round"
            />

            <circle cx="46" cy="74" r="5.5" fill="#EF4444" opacity="0.85" />
            <circle cx="74" cy="75" r="5" fill="#EF4444" opacity="0.85" />
            <circle cx="60" cy="82" r="4.5" fill="#F97316" opacity="0.85" />

            <circle cx="53" cy="56" r="3.5" fill="#111827" />
            <circle cx="67" cy="56" r="3.5" fill="#111827" />
            <circle cx="54.2" cy="54.8" r="1.2" fill="#FFFFFF" />
            <circle cx="68.2" cy="54.8" r="1.2" fill="#FFFFFF" />

            <ellipse cx="47" cy="62" rx="4" ry="2.5" fill="#FB7185" opacity="0.7" />
            <ellipse cx="73" cy="62" rx="4" ry="2.5" fill="#FB7185" opacity="0.7" />

            
            <path
              d="M55 62 Q60 67 65 62"
              stroke="#111827"
              strokeWidth="2.5"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
        </div>
      </div>

      <h1 className="text-6xl sm:text-7xl font-extrabold tracking-tight text-[#E53935]">
        404
      </h1>

      <h2 className="mt-2 text-xl sm:text-2xl font-extrabold text-gray-900">
        Page Not Found
      </h2>
      <p className="mt-2 max-w-md text-xs sm:text-sm leading-relaxed text-gray-500">
        The page you are looking for might have been removed, had its name
        changed, or is temporarily unavailable.
      </p>

      <div className="mt-6">
        <Link
          href="/"
          className="inline-flex items-center justify-center rounded-lg bg-[#D91B24] px-6 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-sm hover:bg-[#b8151d] transition cursor-pointer"
        >
          Go Back Home
        </Link>
      </div>
    </main>
  );
}