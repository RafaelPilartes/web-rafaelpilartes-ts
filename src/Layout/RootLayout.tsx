import TopLeftImg from '../components/main/TopLeftImg'
import { Header } from '../components/main/Header'
import { BackToTop } from '../components/main/BackToTop'
import Nav from '../components/main/Nav'
import { Footer } from '../components/main/Footer'
import { motion, MotionConfig } from 'framer-motion'
import Transition from '../components/main/Transition'
import { Outlet, useLocation } from 'react-router-dom'

function RootLayout() {
  // Re-run the page transition only when the route changes, not when the
  // query string changes (filters, search and pagination live in the URL).
  const { pathname } = useLocation()

  return (
    <MotionConfig reducedMotion="user">
      <main className="text-white bg-cover bg-no-repeat font-poppins overflow-x-clip">
        {/* <Toaster /> */}

        <TopLeftImg />
        <Header />
        <motion.div key={pathname} className="h-full">
          <Transition />
          <Outlet />
        </motion.div>
        <BackToTop />
        <Nav />
        {/* <ContactForm /> */}
        <Footer />
      </main>
    </MotionConfig>
  )
}

export default RootLayout
