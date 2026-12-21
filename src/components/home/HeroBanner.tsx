import { heroImages } from '@/data/homeContent'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

export function HeroBanner() {
  return (
    <section className="bg-navy-800 relative overflow-hidden rounded-xl">
      {/* Image strip */}
      <div className="flex h-[210px] w-full sm:h-[250px] lg:h-[300px]">
        {/* The two side photos are dropped on phones so the headline keeps its width */}
        <div className="relative w-full shrink-0 sm:w-[56%]">
          <img
            src={heroImages.headphones}
            alt=""
            className="h-full w-full object-cover object-right"
          />
          {/* Navy wash so the headline stays legible over the photo */}
          <div className="from-navy-900 via-navy-900/95 absolute inset-0 bg-gradient-to-r to-transparent" />
        </div>

        <div className="hidden w-[20%] shrink-0 sm:block">
          <img src={heroImages.coast} alt="" className="h-full w-full object-cover" />
        </div>

        <div className="hidden w-[24%] shrink-0 sm:block">
          <img src={heroImages.food} alt="" className="h-full w-full object-cover" />
        </div>
      </div>

      {/* Copy */}
      <div className="absolute inset-y-0 left-0 flex max-w-[70%] flex-col justify-center pl-5 sm:max-w-[48%] sm:pl-8 lg:pl-10">
        <h1 className="text-[22px] leading-[1.12] font-extrabold text-white sm:text-[30px] lg:text-[38px]">
          Find anything.
          <br />
          Anywhere.
        </h1>

        <p className="mt-2.5 text-[13px] leading-snug text-white/85 lg:mt-3.5 lg:text-[15px]">
          Products, services, experiences
          <br />
          and local businesses.
        </p>

        <Link
          to="/browse/products"
          className="text-navy-900 mt-4 inline-flex w-fit items-center gap-2 rounded-full bg-white px-5 py-2 text-[13px] font-bold transition hover:bg-slate-100 lg:mt-5 lg:px-6 lg:py-2.5 lg:text-sm"
        >
          Explore Now
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}
