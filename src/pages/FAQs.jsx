
import { useState } from 'react'

function FAQs() {
  const [active, setActive] = useState(null)

  const questions = [
    {
      q: 'What is HomeWorth?',
      a: 'HomeWorth is a real estate rental platform that helps users explore rental properties, compare options and estimate rental values.'
    },
    {
      q: 'How does rent prediction work?',
      a: 'The prediction system uses property characteristics such as location, area, bedrooms, property type and other relevant features to estimate rental value.'
    },
    {
      q: 'Can I compare multiple properties?',
      a: 'Yes. You can select up to three properties and compare their prices, specifications, locations and amenities.'
    },
    {
      q: 'Can I save my favorite properties?',
      a: 'The platform is designed to let users save properties for future reference. Persistent favorites can be connected to localStorage or user accounts.'
    },
    {
      q: 'Are rental estimates guaranteed?',
      a: 'No. Rental estimates are indicative values based on available data and model predictions. Actual rental prices can vary.'
    },
    {
      q: 'Can I search properties by location?',
      a: 'Yes. You can search by location and use filters to narrow down properties based on your requirements.'
    }
  ]

  return (
    <main className="bg-gray-50 min-h-screen py-20 px-6">

      <div className="max-w-3xl mx-auto">

        <div className="text-center mb-12">
          <span className="text-indigo-600 font-semibold text-sm">
            HELP CENTER
          </span>
          <h1 className="text-3xl md:text-5xl font-bold text-gray-900 mt-3">
            Frequently Asked Questions
          </h1>
          <p className="text-gray-500 mt-4">
            Find answers to common questions about HomeWorth.
          </p>
        </div>

        <div className="space-y-4">
          {questions.map((item, index) => (
            <div key={index} className="bg-white rounded-xl border border-gray-100 shadow-sm">

              <button
                onClick={() => setActive(active === index ? null : index)}
                className="w-full flex justify-between items-center p-5 text-left gap-4"
                aria-expanded={active === index}
              >
                <span className="font-semibold text-gray-900">
                  {item.q}
                </span>
                <span className="text-indigo-600 text-xl">
                  {active === index ? '−' : '+'}
                </span>
              </button>

              {active === index && (
                <div className="px-5 pb-5 text-gray-600 leading-relaxed">
                  {item.a}
                </div>
              )}

            </div>
          ))}
        </div>

      </div>
    </main>
  )
}

export default FAQs
