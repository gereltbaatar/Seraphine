import Image from "next/image";

// Brand banner artwork (already includes the "Seraphine M.T" wordmark), shown
// as a rounded card aligned to the home container.
export const Banner = () => (
  <section className="w-full pb-8 md:hidden">
    <div className="mx-auto w-full max-w-[1540px] px-4 md:px-[80px]">
      <div className="overflow-hidden rounded-2xl md:rounded-3xl">
        <Image
          src="/banner.png"
          alt="Seraphine M.T"
          width={1730}
          height={996}
          priority
          sizes="(max-width: 1540px) 100vw, 1540px"
          className="h-auto w-full"
        />
      </div>
    </div>
  </section>
);
