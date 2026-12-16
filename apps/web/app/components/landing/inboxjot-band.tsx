export function InboxjotBand() {
  return (
    <section className="bg-black text-white">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 px-7 pt-8 pb-10 sm:px-10 md:flex-row md:items-center md:justify-between lg:pt-10 lg:pb-12">
        <a
          className="group flex items-center gap-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white md:gap-6"
          href="https://inboxjot.com?ref=maily.to"
          rel="noopener noreferrer"
          target="_blank"
        >
          <img
            alt=""
            className="size-12 shrink-0 md:size-16 lg:size-[72px]"
            src="/images/inboxjot-mark.svg"
          />
          <h2 className="text-2xl font-semibold tracking-tight md:text-3xl lg:text-[40px] lg:leading-[46px]">
            Write it in Maily.
            <br />
            Send it with{' '}
            <span className="text-shimmer decoration-[#f13f34] decoration-4 underline-offset-4 group-hover:underline">
              Inboxjot
            </span>
            .
          </h2>
        </a>

        <a
          className="flex min-h-[56px] shrink-0 items-center justify-center bg-white px-7 py-3 text-xl font-medium text-black transition-colors hover:bg-ink hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:min-h-[72px] lg:text-2xl"
          href="https://inboxjot.com?ref=maily.to"
          rel="noopener noreferrer"
          target="_blank"
        >
          Try Inboxjot
        </a>
      </div>
    </section>
  );
}
