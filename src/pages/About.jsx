
import { Link } from 'react-router-dom'

function About() {
  return (
    <main className="bg-white">

      {/* Hero */}
      <section className="bg-gradient-to-r from-indigo-950 to-purple-800 text-white py-24 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <span className="text-indigo-200 font-semibold text-sm uppercase tracking-widest">
            About HomeWorth
          </span>

          <h1 className="text-4xl md:text-6xl font-bold mt-5 mb-6">
            Making Every Rental Decision Smarter
          </h1>

          <p className="text-indigo-100 text-lg leading-relaxed">
            Discover properties, understand rental prices and find the
            right home with intelligent property insights.
          </p>
        </div>
      </section>

      {/* Introduction */}
      <section className="max-w-7xl mx-auto px-6 py-20 grid md:grid-cols-2 gap-12 items-center">

        <div>
          <img
            src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1000"
            alt="Modern home"
            className="w-full h-[400px] object-cover rounded-3xl shadow-lg"
          />
        </div>

        <div>
          <span className="text-indigo-600 font-semibold text-sm">
            WHO WE ARE
          </span>

          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mt-3 mb-6">
            A Smarter Way to Discover Rental Properties
          </h2>

          <p className="text-gray-600 leading-relaxed mb-5">
            HomeWorth is a smart real estate rental platform designed
            to simplify property discovery and rental price estimation.
            We bring property listings, useful neighborhood information
            and intelligent rental insights together in one place.
          </p>

          <p className="text-gray-600 leading-relaxed mb-7">
            Our platform helps tenants explore suitable homes and helps
            property owners understand potential rental values based on
            property characteristics and location.
          </p>

          <Link
            to="/properties"
            className="inline-block bg-indigo-600 text-white px-7 py-3 rounded-full hover:bg-indigo-700 transition"
          >
            Explore Properties →
          </Link>
        </div>

      </section>

      {/* Mission and Vision */}
      <section className="bg-gray-50 py-20 px-6">
        <div className="max-w-7xl mx-auto">

          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
              Our Mission & Vision
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-8">

            <div className="bg-white p-9 rounded-2xl shadow-sm border border-gray-100">
              <div className="text-4xl mb-5">🎯</div>
              <h3 className="text-2xl font-bold mb-4 text-gray-900">
                Our Mission
              </h3>
              <p className="text-gray-600 leading-relaxed">
                To simplify the rental property experience by providing
                accessible property information, intelligent rent estimates
                and useful tools that support informed decisions.
              </p>
            </div>

            <div className="bg-white p-9 rounded-2xl shadow-sm border border-gray-100">
              <div className="text-4xl mb-5">🚀</div>
              <h3 className="text-2xl font-bold mb-4 text-gray-900">
                Our Vision
              </h3>
              <p className="text-gray-600 leading-relaxed">
                To build a trusted rental property platform where technology
                makes finding, evaluating and comparing homes easier for
                everyone.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-6 py-20">

        <div className="text-center mb-12">
          <span className="text-indigo-600 font-semibold text-sm">
            WHAT MAKES US DIFFERENT
          </span>
          <h2 className="text-3xl md:text-4xl font-bold mt-3">
            Everything in One Platform
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {[
            ['🗺️', 'Location-Based Search', 'Discover rental properties by location and neighborhood.'],
            ['🏠', 'Detailed Listings', 'Explore property images, specifications and amenities.'],
            ['🤖', 'Smart Rent Estimation', 'Estimate rental values using property features and location.'],
            ['⚖️', 'Property Comparison', 'Compare different rental properties side by side.'],
            ['❤️', 'Favorites', 'Save interesting properties for future reference.'],
            ['📈', 'Rental Insights', 'Explore rental price trends and neighborhood information.']
          ].map((feature, index) => (
            <div key={index} className="p-7 border border-gray-100 rounded-2xl hover:shadow-lg transition">
              <div className="text-4xl mb-5">{feature[0]}</div>
              <h3 className="text-xl font-bold mb-3">{feature[1]}</h3>
              <p className="text-gray-500 leading-relaxed">{feature[2]}</p>
            </div>
          ))}
        </div>

      </section>

      {/* CTA */}
      <section className="bg-indigo-950 text-white py-16 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-5">
            Find a Home That Fits Your Needs
          </h2>
          <p className="text-indigo-200 mb-8">
            Start exploring properties and discover a smarter way to rent.
          </p>
          <Link to="/properties" className="inline-block bg-white text-indigo-900 px-8 py-3 rounded-full font-semibold hover:bg-indigo-100">
            Explore Properties →
          </Link>
        </div>
      </section>

    </main>
  )
}

export default About
