import {
  HiHome,
  HiUser,
  HiRectangleGroup,
  HiViewColumns,
  HiDocumentText,
  HiEnvelope,
  HiPaintBrush
} from 'react-icons/hi2'
import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { routsNameMain } from '../../data/routsName'
import { useHasPublishedDesign } from '@/viewModels/design-work.viewmodel'

interface navDataInterface {
  name: string
  path: string
  icon: JSX.Element
}

const Nav = () => {
  const { pathname } = useLocation()
  const { t } = useTranslation('nav')
  const hasDesign = useHasPublishedDesign()

  const navData: navDataInterface[] = [
    { name: t('home'), path: routsNameMain.home, icon: <HiHome /> },
    { name: t('about'), path: routsNameMain.about, icon: <HiUser /> },
    { name: t('services'), path: routsNameMain.services, icon: <HiRectangleGroup /> },
    { name: t('works'), path: routsNameMain.works, icon: <HiViewColumns /> },
    // The design link only shows once at least one design work is published.
    ...(hasDesign ? [{ name: t('design'), path: routsNameMain.design, icon: <HiPaintBrush /> }] : []),
    { name: t('blog'), path: routsNameMain.blog, icon: <HiDocumentText /> },
    { name: t('contacts'), path: routsNameMain.contacts, icon: <HiEnvelope /> }
  ]

  return (
    <nav className="pointer-events-none flex flex-col items-center xl:justify-center gap-y-4 fixed h-max bottom-0 mt-auto xl:right-[2%] z-50 top-0 w-full xl:w-16 xl:max-w-md xl:h-screen">
      {/* Inner */}
      <div className="pointer-events-auto flex w-full xl:flex-col items-center justify-between xl:justify-center gap-y-10 px-4 md:px-40 xl:px-0 h-[70px] xl:h-max py-8 bg-[rgb(34_35_43/0.9)] backdrop-blur-sm text-3xl xl:text-xl xl:rounded-full ">
        {navData.map((link: navDataInterface, index: number) => {
          return (
            <Link
              className={`${
                link.path === pathname && 'text-accent-text'
              } relative flex items-center group hover:text-accent-text transition-all duration-300`}
              key={index}
              to={link.path}
            >
              {/* tooltip */}
              <div
                className="absolute pr-14 right-[-12px] opacity-0
              pointer-events-none transition-all duration-300 xl:group-hover:opacity-100 xl:group-hover:right-0"
              >
                <div className="bg-white relative flex text-canvas items-center p-[6px] rounded-[3px]">
                  <div className="text-[12px] leading-none font-semibold capitalize">
                    {link.name}
                  </div>

                  {/* triangle */}
                  <div className="border-solid border-l-white border-l-8 border-y-transparent border-y-[6px] border-r-0 absolute -right-2"></div>
                </div>
              </div>
              {link.icon}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

export default Nav
