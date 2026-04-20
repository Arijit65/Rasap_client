import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import {
  fetchDynamicRecords,
  deleteDynamicRecord,
  clearDynamicData,
  type RelatedInfo,
} from '../store/slices/dynamicDataSlice'
import { showSuccessToast, showErrorToast } from '../store/slices/toastSlice'
import { Plus, Search, Pencil, Trash2, Loader2, ArrowLeft, Database } from 'lucide-react'

// Helper to format cell value based on field type and _related data
const formatCellValue = (value: unknown, type: string, related?: RelatedInfo[]): string => {
  if (value === null || value === undefined || value === '') return '—'

  switch (type) {
    case 'date':
      try {
        return new Date(value as string).toLocaleDateString()
      } catch {
        return String(value)
      }
    case 'daterange':
      if (typeof value === 'object' && value !== null) {
        const range = value as { start?: string; end?: string }
        const start = range.start ? new Date(range.start).toLocaleDateString() : '?'
        const end = range.end ? new Date(range.end).toLocaleDateString() : '?'
        return `${start} - ${end}`
      }
      return String(value)
    case 'checkbox':
      return value ? 'Yes' : 'No'
    case 'multiselect':
      if (Array.isArray(value)) {
        return value.join(', ')
      }
      return String(value)
    case 'number':
      return typeof value === 'number' ? value.toLocaleString() : String(value)
    case 'url':
      return String(value)
    case 'color':
      return String(value)
    case 'json':
      return typeof value === 'object' ? JSON.stringify(value).slice(0, 50) + '...' : String(value)
    case 'relation':
    case 'sync':
      // Use _related data for display values if available
      if (related && related.length > 0) {
        return related.map(r => r.display_value || `#${r.id}`).join(', ')
      }
      // Fallback to showing IDs
      if (Array.isArray(value)) {
        return value.map(v => `#${v}`).join(', ')
      }
      return value ? `#${value}` : '—'
    default:
      return String(value)
  }
}

// Helper to render cell with appropriate styling
const renderCell = (value: unknown, type: string, related?: RelatedInfo[]) => {
  const formatted = formatCellValue(value, type, related)

  switch (type) {
    case 'checkbox':
      return (
        <span
          className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
            value ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
          }`}
        >
          {formatted}
        </span>
      )
    case 'color':
      return (
        <div className="flex items-center gap-2">
          <div
            className="w-4 h-4 rounded border border-gray-200 dark:border-gray-700"
            style={{ backgroundColor: String(value) || '#ccc' }}
          />
          <span>{formatted}</span>
        </div>
      )
    case 'url':
      return value ? (
        <a
          href={String(value)}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 dark:text-blue-400 hover:underline truncate max-w-[200px] block"
        >
          {formatted}
        </a>
      ) : (
        '—'
      )
    case 'relation':
    case 'sync':
      // Display relation values with a link-like style
      if (!value || (Array.isArray(value) && value.length === 0)) return '—'
      return (
        <span className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400">
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
          </svg>
          {formatted}
        </span>
      )
    default:
      return <span className="truncate max-w-[200px] block">{formatted}</span>
  }
}

export default function DynamicListPage() {
  const { tableName } = useParams<{ tableName: string }>()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { records, total, totalPages, page, currentTable, isLoading, error } = useAppSelector(
    (s) => s.dynamicData
  )

  const [search, setSearch] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  useEffect(() => {
    if (tableName) {
      dispatch(fetchDynamicRecords({ tableName, page: currentPage, limit: 20, search: search || undefined }))
    }
    return () => {
      dispatch(clearDynamicData())
    }
  }, [dispatch, tableName, currentPage, search])

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this record?')) return
    if (tableName) {
      const result = await dispatch(deleteDynamicRecord({ tableName, id }))
      if (deleteDynamicRecord.fulfilled.match(result)) {
        const displayName = currentTable?.display_name || tableName
        dispatch(showSuccessToast('Record Deleted', `${displayName} record #${id} has been deleted.`))
      } else {
        dispatch(showErrorToast('Delete Failed', 'Failed to delete the record.'))
      }
    }
  }

  // Get fields that should be shown in list
  const listFields = currentTable?.fields?.filter((f) => f.show_in_list !== false).slice(0, 6) || []

  if (!tableName) {
    return (
      <div className="p-6 text-center text-gray-500 dark:text-gray-400">
        No table specified
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/admin/tables')}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
              {currentTable?.display_name || tableName}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{total} total records</p>
          </div>
        </div>
        <button
          onClick={() => navigate(`/custom/${tableName}/form`)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
        >
          <Plus className="h-4 w-4" />
          New Record
        </button>
      </div>

      {/* Search */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search records..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setCurrentPage(1)
            }}
            className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-[#1F1F23] text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="bg-white dark:bg-[#1F1F23] rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
          </div>
        ) : !currentTable ? (
          <div className="text-center py-16">
            <Database className="h-12 w-12 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
            <p className="text-gray-500 dark:text-gray-400 text-sm">Table not found</p>
          </div>
        ) : records.length === 0 ? (
          <div className="text-center py-16">
            <Database className="h-12 w-12 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
            <p className="text-gray-500 dark:text-gray-400 text-sm">No records found.</p>
            <button
              onClick={() => navigate(`/custom/${tableName}/form`)}
              className="mt-4 text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
            >
              Create your first record
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-[#18181B]">
                  <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">#</th>
                  {listFields.map((field) => (
                    <th
                      key={field.name}
                      className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400"
                    >
                      {field.label}
                    </th>
                  ))}
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700/50">
                {records.map((rec) => (
                  <tr key={rec.id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                    <td className="px-4 py-3 text-gray-400">{rec.id}</td>
                    {listFields.map((field) => (
                      <td key={field.name} className="px-4 py-3 text-gray-600 dark:text-gray-300">
                        {renderCell(
                          rec.data?.[field.name], 
                          field.type,
                          rec._related?.[field.name]
                        )}
                      </td>
                    ))}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2 justify-end">
                        <button
                          onClick={() => navigate(`/custom/${tableName}/form/${rec.id}`)}
                          className="p-1.5 rounded-md text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors"
                          title="Edit"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(rec.id)}
                          className="p-1.5 rounded-md text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
          <span>
            Page {currentPage} of {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
              className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-white/5 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Previous
            </button>
            <button
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
              className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-white/5 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
