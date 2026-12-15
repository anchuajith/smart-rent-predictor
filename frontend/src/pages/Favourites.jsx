
import { Link } from 'react-router-dom'
import { properties } from '../data/properties'
import PropertyCard from '../components/PropertyCard'

function Favourites() {
  const favoriteProperties = properties.slice(0, 3)

  return (
    <main className="bg-gray-50 min-h-screen py-16 px-6">
      <div className="max-w-7xl mx-auto">

        <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
          My Favorite Properties ❤️
        </h1>

        <p className="text-gray-500 mt-3 mb-10">
          Keep track of properties you are interested in.
        </p>

        {favoriteProperties.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {favoriteProperties.map(p => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-12 text-center">
            <div className="text-5xl mb-4">♡</div>
            <h2 className="text-xl font-bold">No Favorites Yet</h2>
            <p className="text-gray-500 mt-2">
              Start exploring and save your favorite properties.
            </p>
            <Link to="/properties" className="inline-block mt-5 bg-indigo-600 text-white px-6 py-3 rounded-lg">
              Explore Properties
            </Link>
          </div>
        )}

      </div>
    </main>
  )
}

export default Favourites
