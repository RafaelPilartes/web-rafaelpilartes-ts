import { Link } from 'react-router-dom'
import LanguageSwitcher from './ui/LanguageSwitcher'
import { BrandLogo } from '../common/BrandLogo'

export const Header = () => {
  return (
    <header className="absolute top-0 z-30 h-24 w-full flex items-center justify-center">
      <div className="container flex items-center justify-between">
        <Link to="/" aria-label="Rafael Pilartes — início">
          {/* Short wordmark on small screens: the full logo's surname would be too small to read */}
          <BrandLogo variant="wordmark" height={30} className="md:hidden" />
          <BrandLogo variant="full" height={56} className="hidden md:block" />
        </Link>

        <nav className="flex items-center gap-4 sm:gap-10">
          <LanguageSwitcher />
        </nav>
      </div>
    </header>
  )
}
