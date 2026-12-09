
import { Link } from 'react-router-dom'

function HowItWorks() {
  const steps = [
    ['01', 'Explore Properties', 'Browse available rental properties and discover homes in your preferred locations.'],
    ['02', 'Apply Filters', 'Filter properties based on price, bedrooms, amenities and property type.'],
    ['03', 'Compare Options', 'Compare multiple properties and evaluate their specifications.'],
    ['04', 'Predict Rental Value', 'Enter property details to receive an estimated rental value from the prediction system.']
  ]

  return (
    <main className="bg-gray-50 min-h-screen">

      <section className="bg-indigo-950 text-white py-20 px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold">
            How HomeWorth Works
          </h1>
          <p className="text-indigo-200 mt-5 text-lg">
            A simple way to discover properties and make smarter rental decisions.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-20">

        <div className="space-y-8">
          {steps.map((step, index) => (
            <div key={index} className="flex gap-6 bg-white p-7 rounded-2xl shadow-sm items-start">
              <div className="w-16 h-16 shrink-0 rounded-xl bg-indigo-600 text-white flex items-center justify-center text-xl font-bold">
                {step[0]}
              </div>
              <div>
                <h2 className="text-xl md:text-2xl font-bold text-gray-900">
                  {step[1]}
                </h2>
                <p className="text-gray-500 mt-3 leading-relaxed">
                  {step[2]}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-14">
          <Link to="/properties" className="inline-block bg-indigo-600 text-white px-8 py-3 rounded-full hover:bg-indigo-700">
            Start Exploring →
          </Link>
        </div>

      </section>
    </main>
  )
}

export default HowItWorks
