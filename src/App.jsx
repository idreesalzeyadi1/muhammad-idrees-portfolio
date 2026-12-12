import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Skills from './components/Skills'
import Experience from './components/Experience'
import Education from './components/Education'
import Certificates from './components/Certificates'
import Projects from './components/Projects'
import Reviews from './components/Reviews'
import Footer from './components/Footer'
import ReviewForm from './components/ReviewForm'
import AdminReviews from './components/AdminReviews'
import Blog from './components/Blog'
import BlogDetail from './components/BlogDetail'
import { usePageSeo } from './hooks/usePageSeo'

function Portfolio() {
  usePageSeo({
    title: 'Idrees Alzeyadi | Computer Science Teacher',
    description: 'Computer Science Teacher and ICT Educator in Peshawar and Chitral, fluent in Pashto.',
    path: '/',
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: 'Idrees Alzeyadi',
      url: 'https://www.idreesalzeyadi.online/',
      image: 'https://www.idreesalzeyadi.online/profile-pic.jpg',
      jobTitle: 'Computer Science Teacher',
    },
  })

  return (
    <div className="min-h-screen bg-dark-900 overflow-x-hidden">
      <Navbar />
      <main>
        <Hero />
        <Skills />
        <Experience />
        <Education />
        <Certificates />
        <Projects />
        <Reviews />
      </main>
      <Footer />
    </div>
  )
}

function BlogLayout() {
  usePageSeo({
    title: 'Blog & Articles | Idrees Alzeyadi',
    description: 'Articles and practical notes on web development, React, Firebase, SEO, and career lessons by Idrees Alzeyadi.',
    path: '/blog',
  })

  return (
    <div className="min-h-screen bg-dark-900 overflow-x-hidden">
      <Navbar />
      <Blog />
      <Footer />
    </div>
  )
}

function ReviewPage() {
  usePageSeo({
    title: 'Leave a Review | Idrees Alzeyadi',
    description: 'Share your experience working with Idrees Alzeyadi.',
    path: '/review',
  })

  return <ReviewForm />
}

function PublicSectionPage({ title, description, path, Section }) {
  usePageSeo({ title: `${title} | Idrees Alzeyadi`, description, path })

  return (
    <div className="min-h-screen bg-dark-900 overflow-x-hidden">
      <Navbar />
      <main>
        <Section />
      </main>
      <Footer />
    </div>
  )
}

function AdminPage() {
  usePageSeo({
    title: 'Admin | Idrees Alzeyadi',
    description: 'Website administration.',
    path: '/admin',
    noIndex: true,
  })

  return <AdminReviews />
}

function BlogDetailLayout() {
  return (
    <div className="min-h-screen bg-dark-900 overflow-x-hidden">
      <Navbar />
      <BlogDetail />
      <Footer />
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"          element={<Portfolio />} />
        <Route path="/review"    element={<ReviewPage />} />
        <Route path="/admin"     element={<AdminPage />} />
        <Route path="/skills"    element={<PublicSectionPage title="Skills" description="Explore web development, SEO, digital marketing, and design skills from Idrees Alzeyadi." path="/skills" Section={Skills} />} />
        <Route path="/education" element={<PublicSectionPage title="Education" description="View the education and academic background of Idrees Alzeyadi, web developer and SEO specialist." path="/education" Section={Education} />} />
        <Route path="/certificates" element={<PublicSectionPage title="Certificates" description="Explore professional certificates and training completed by Idrees Alzeyadi." path="/certificates" Section={Certificates} />} />
        <Route path="/projects"  element={<PublicSectionPage title="Projects" description="Browse web development and software projects built by Idrees Alzeyadi." path="/projects" Section={Projects} />} />
        <Route path="/blog"      element={<BlogLayout />} />
        <Route path="/blog/:id"  element={<BlogDetailLayout />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App