function EmptyState({ icon = "📭", title = "Nothing here yet", subtitle = "" }) {
  return (
    <div className="bg-white p-12 rounded-2xl shadow-sm border text-center flex flex-col items-center justify-center">
      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4 text-3xl">
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-gray-800 mb-1">{title}</h3>
      {subtitle && (
        <p className="text-gray-500 text-sm max-w-xs">{subtitle}</p>
      )}
    </div>
  )
}

export default EmptyState
