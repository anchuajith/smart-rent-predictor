import { BrowserRouter, Routes, Route } from 'react-router-dom'

import './App.css'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'

import Home from './pages/Home.jsx'
import About from './pages/About.jsx'
import FAQs from './pages/FAQs.jsx'
import Properties from './pages/Properties.jsx'
import PropertyDetails from './pages/PropertyDetails.jsx'
import Predict from './pages/Predict.jsx'
import Compare from './pages/Compare.jsx'
import Favourites from './pages/Favourites.jsx'
import SavedSearches from './pages/SavedSearches.jsx'
import HowItWorks from './pages/HowItWorks.jsx'
import Contact from './pages/Contact.jsx'

import AdminApp from './admin/AdminApp.jsx'
import AgentApp from './agent/pages/AgentApp.jsx'
import CustomerApp from './customer/CustomerApp.jsx'

function PublicLayout() {
  return (
    <>
      <Header />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/properties" element={<Properties />} />
        <Route path="/properties/:id" element={<PropertyDetails />} />
        <Route path="/predict" element={<Predict />} />
        <Route path="/compare" element={<Compare />} />
        <Route path="/favourites" element={<Favourites />} />
        <Route path="/saved-searches" element={<SavedSearches />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/faqs" element={<FAQs />} />
        <Route path="/contact" element={<Contact />} />
      </Routes>

      <Footer />
    </>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/admin/*" element={<AdminApp />} />
        <Route path="/agent/*" element={<AgentApp />} />
        <Route path="/customer/*" element={<CustomerApp />} />
        <Route path="/*" element={<PublicLayout />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App