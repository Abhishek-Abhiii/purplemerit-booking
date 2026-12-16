import Link from "next/link";

export interface LandingPageViewProps {
  isBackdrop?: boolean;
}

export function LandingPageView({ isBackdrop = false }: LandingPageViewProps) {
  return (
    <div className="min-h-screen w-full bg-white text-[#333333] font-inter">
      {/* Top Navbar matching Figma 1:1605 */}
      <header className="flex w-full items-center justify-between bg-[#f5f5f5] px-4 py-4 sm:px-6">
        <div className="flex items-center gap-6 lg:gap-12">
          <div
            aria-label="Creators.app"
            className="h-[24px] w-[110px] shrink-0 rounded-[2px] bg-[#bfbfbf]"
          />
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-[32px] bg-white px-4 py-1 text-[14px] text-[#737373]"
          >
            <a href="#features" className="hover:text-[#1e1e1e] transition-colors">
              Nav 1
            </a>
            <a href="#pricing" className="hover:text-[#1e1e1e] transition-colors">
              Nav 2
            </a>
            <a href="#creators" className="hover:text-[#1e1e1e] transition-colors">
              Nav 3
            </a>
            <a href="#about" className="hover:text-[#1e1e1e] transition-colors">
              Nav 4
            </a>
          </nav>
        </div>

        <div className="flex items-center gap-4 sm:gap-6">
          {isBackdrop ? (
            <span className="text-[14px] text-[#000100]">Sign In</span>
          ) : (
            <Link
              href="/auth"
              className="text-[14px] text-[#000100] hover:underline"
            >
              Sign In
            </Link>
          )}
          {isBackdrop ? (
            <span className="rounded-[4px] bg-[#1e1e1e] px-[16px] py-[8px] text-[14px] text-white whitespace-nowrap">
              Join as a Creator
            </span>
          ) : (
            <Link
              href="/auth?mode=signup"
              className="rounded-[4px] bg-[#1e1e1e] px-[16px] py-[8px] text-[14px] text-white hover:bg-[#333333] transition-colors whitespace-nowrap"
            >
              Join as a Creator
            </Link>
          )}
        </div>
      </header>

      {/* Hero matching Figma 1:1616 */}
      <main className="flex min-h-[calc(100vh-65px)] w-full flex-col items-center gap-[20px] bg-[#fafafa] px-4 py-16 sm:px-6 sm:py-[96px]">
        <p className="text-center text-[12px] tracking-[1.2px] text-[#8c8c8c] uppercase">
          PLACEHOLDER EYEBROW TEXT
        </p>

        <h1 className="max-w-[760px] text-center text-[34px] font-bold leading-[1.15] text-[#333333] sm:text-[48px]">
          Lo-Fi Dummy Headline Goes Here
        </h1>

        <p className="max-w-[560px] text-center text-[16px] leading-[1.5] text-[#737373] sm:text-[18px]">
          Placeholder supporting copy for the dummy landing page. This text
          stands in for real messaging until content is finalized.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-[12px] bg-white p-1">
          {isBackdrop ? (
            <>
              <span className="rounded-[4px] bg-[#4d4d4d] px-[24px] py-[12px] text-[14px] text-white">
                Get Started
              </span>
              <span className="rounded-[4px] border border-[#b3b3b3] px-[24px] py-[12px] text-[14px] text-[#4d4d4d]">
                Learn More
              </span>
            </>
          ) : (
            <>
              <Link
                href="/auth"
                className="rounded-[4px] bg-[#4d4d4d] px-[24px] py-[12px] text-[14px] text-white hover:bg-[#333333] transition-colors"
              >
                Get Started
              </Link>
              <Link
                href="/bookings"
                className="rounded-[4px] border border-[#b3b3b3] px-[24px] py-[12px] text-[14px] text-[#4d4d4d] hover:bg-[#f5f5f5] transition-colors"
              >
                Learn More
              </Link>
            </>
          )}
        </div>

        <div className="mt-2 flex h-[280px] w-full max-w-[1000px] items-center justify-center bg-[#d9d9d9] sm:h-[460px]">
          <span className="text-[14px] text-[#8c8c8c]">IMAGE PLACEHOLDER</span>
        </div>
      </main>
    </div>
  );
}

