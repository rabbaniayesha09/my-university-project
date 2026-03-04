// Placeholder component for pages not yet implemented
const PlaceholderPage = ({ title, description }) => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">{title || 'Page'}</h1>
        <p className="text-gray-600 mt-1">{description || 'This page is under development'}</p>
      </div>
      <div className="card">
        <div className="text-center py-12">
          <p className="text-gray-500">This feature will be available soon.</p>
          <p className="text-sm text-gray-400 mt-2">Check PAGE_TEMPLATES.md for implementation guide</p>
        </div>
      </div>
    </div>
  )
}

export default PlaceholderPage
