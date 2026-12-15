
import { Link } from 'react-router-dom'

function Footer() {
  return (
    <footer className="bg-gray-950 text-gray-300">

      <div className="max-w-7xl mx-auto px-6 py-14">

        {/* Footer Main Content */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">

          {/* Brand */}
          <div>

            <Link to="/" className="inline-flex items-center gap-2 mb-5">

              <div className="bg-indigo-600 text-white w-10 h-10 rounded-xl flex items-center justify-center text-xl font-bold">
                H
              </div>

              <span className="text-2xl font-bold text-white">
                HomeWorth
              </span>

            </Link>

            <p className="text-gray-400 leading-relaxed text-sm">
              Discover smarter rental decisions with intelligent
              property insights. Explore properties, compare rental
              prices and find a home that matches your lifestyle
              and budget.
            </p>

            <div className="mt-6 flex gap-3">

              <a
                href="https://www.facebook.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="w-9 h-9 rounded-full bg-gray-800 flex items-center justify-center hover:bg-indigo-600 hover:text-white transition"
              >
                f
              </a>

              <a
                href="https://www.instagram.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="w-9 h-9 rounded-full bg-gray-800 flex items-center justify-center hover:bg-indigo-600 hover:text-white transition"
              >
                ◎
              </a>

              <a
                href="https://www.linkedin.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="w-9 h-9 rounded-full bg-gray-800 flex items-center justify-center hover:bg-indigo-600 hover:text-white transition"
              >
                in
              </a>

            </div>

          </div>

          {/* Quick Links */}
          <div>

            <h3 className="text-lg font-semibold text-white mb-6">
              Quick Links
            </h3>

            <ul className="space-y-3 text-sm">

              <li>
                <Link to="/" className="hover:text-indigo-400 transition">
                  Home
                </Link>
              </li>

              <li>
                <Link to="/about" className="hover:text-indigo-400 transition">
                  About Us
                </Link>
              </li>

              <li>
                <Link to="/properties" className="hover:text-indigo-400 transition">
                  Browse Properties
                </Link>
              </li>

              <li>
                <Link to="/how-it-works" className="hover:text-indigo-400 transition">
                  How It Works
                </Link>
              </li>

              <li>
                <Link to="/faqs" className="hover:text-indigo-400 transition">
                  FAQs
                </Link>
              </li>

              <li>
                <Link to="/contact" className="hover:text-indigo-400 transition">
                  Contact Us
                </Link>
              </li>

            </ul>

          </div>

          {/* Services */}
          <div>

            <h3 className="text-lg font-semibold text-white mb-6">
              Our Features
            </h3>

            <ul className="space-y-3 text-sm">

              <li>
                <Link to="/predict" className="hover:text-indigo-400 transition">
                  Smart Rent Estimation
                </Link>
              </li>

              <li>
                <Link to="/compare" className="hover:text-indigo-400 transition">
                  Compare Properties
                </Link>
              </li>

              <li>
                <Link to="/favorites" className="hover:text-indigo-400 transition">
                  Favorite Properties
                </Link>
              </li>

              <li>
                <Link to="/saved-searches" className="hover:text-indigo-400 transition">
                  Saved Searches
                </Link>
              </li>

              <li>
                <Link to="/properties" className="hover:text-indigo-400 transition">
                  Location-Based Search
                </Link>
              </li>

              <li>
                <Link to="/predict" className="hover:text-indigo-400 transition">
                  Rental Price Insights
                </Link>
              </li>

            </ul>

          </div>

          {/* Contact */}
          <div>

            <h3 className="text-lg font-semibold text-white mb-6">
              Contact Us
            </h3>

            <ul className="space-y-4 text-sm text-gray-400">

              <li className="flex items-start gap-3">
                <span className="text-indigo-400 text-lg">✉</span>
                <span>support@homeworth.com</span>
              </li>

              <li className="flex items-start gap-3">
                <span className="text-indigo-400 text-lg">📍</span>
                <span>Kerala, India</span>
              </li>

              <li className="flex items-start gap-3">
                <span className="text-indigo-400 text-lg">⌚</span>
                <span>Smart property insights, anytime.</span>
              </li>

            </ul>

            <Link
              to="/predict"
              className="inline-block mt-7 bg-indigo-600 text-white px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-indigo-700 transition"
            >
              Estimate Your Rent →
            </Link>

          </div>

        </div>

        {/* Divider */}
        <div className="border-t border-gray-800 mt-12 pt-7">

          <div className="flex flex-col md:flex-row justify-between items-center gap-5">

            <p className="text-sm text-gray-500 text-center">
              © {new Date().getFullYear()} HomeWorth. All rights reserved.
            </p>

            <div className="flex flex-wrap justify-center gap-6 text-sm">

              <Link
                to="/privacy-policy"
                className="text-gray-400 hover:text-white transition"
              >
                Privacy Policy
              </Link>

              <Link
                to="/terms"
                className="text-gray-400 hover:text-white transition"
              >
                Terms & Conditions
              </Link>

            </div>

          </div>

          <p className="text-center text-xs text-gray-600 mt-6">
            HomeWorth – Making Rental Decisions Smarter.
          </p>

        </div>

      </div>

    </footer>
  )
}

export default Footer
