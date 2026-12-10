// Import Swiper React components
import { Swiper, SwiperSlide } from 'swiper/react'
import { Pagination, FreeMode } from 'swiper/modules'

// Import Swiper styles
import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/free-mode'
import 'swiper/css/pagination'

import { RxArrowTopRight } from 'react-icons/rx'
import { ServiceEntity } from '@/core/entities/content/ServiceEntity'

const ServiceSlider = ({ services }: { services: ServiceEntity[] }) => {
  return (
    <Swiper
      breakpoints={{
        320: {
          slidesPerView: 1,
          spaceBetween: 5
        },
        640: {
          slidesPerView: 3,
          spaceBetween: 15
        }
      }}
      freeMode={true}
      pagination={{
        clickable: true
      }}
      modules={[FreeMode, Pagination]}
      className="h-[240px] sm:h-[340px] "
    >
      {services.map((item, index) => {
        return (
          <SwiperSlide key={index}>
            <div className="bg-[#55555525] h-max rounded-lg px-6 py-8 flex sm:flex-col gap-x-6 sm:gap-x-6 group cursor-pointer hover:bg-[#a9414126] transition-all duration-300 ">
              {/* Icon */}
              <div className="text-4xl text-accent-text mb-4">{item.icon}</div>

              {/* Title & Description */}
              <div className="mb-8">
                <div className="mb-2 text-lg">{item.title}</div>
                <div className="max-w-[450px] leading-normal ">
                  {item.description}
                </div>
              </div>

              {/* Arrow */}
              <div className="text-3xl">
                <RxArrowTopRight className="group-hover:rotate-45 group-hover:text-accent-text transition-all duration-300" />
              </div>
            </div>
          </SwiperSlide>
        )
      })}
    </Swiper>
  )
}

export default ServiceSlider
