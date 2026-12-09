
import { Link } from 'react-router-dom'

function SavedSearches() {
  const searches = [
    {
      location: 'Kakkanad, Kochi',
      type: 'Apartment',
      bedrooms: '2+ Bedrooms',
      budget: 'Up to ₹20,000'
    },
    {
      location: 'Edappally, Kochi',
      type: 'Villa',
      bedrooms: '3+ Bedrooms',
      budget: 'Up to ₹30,000'
    }
  ]

  return (
    <main className="bg-gray-50 min-h-screen py-16 px-6">
      <div className="max-w-5xl mx-auto">

        <h1 className="text-3xl md:text-4xl font-bold">
          Saved Searches
        </h1>
        <p className="text-gray-500 mt-3 mb-10">
          Quickly revisit your preferred property searches.
        </p>

        <div className="space-y-5">
          {searches.map((search, index) => (
            <div key={index} className="bg-white rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row justify-between gap-5">

              <div>
                <h2 className="font-bold text-xl text-gray-900">
                  📍 {search.location}
                </h2>
                <div className="flex flex-wrap gap-2 mt-4">
                  {[search.type, search.bedrooms, search.budget].map(item => (
                    <span key={item} className="bg-indigo-50 text-indigo-700 px-3 py-2 rounded-full text-xs">
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <Link
                to={`/properties?location=${encodeURIComponent(search.location)}`}
                className="bg-indigo-600 text-white px-6 py-3 rounded-lg text-center self-start"
              >
                View Results
              </Link>

            </div>
          ))}
        </div>

      </div>
    </main>
  )
}

export default SavedSearches
