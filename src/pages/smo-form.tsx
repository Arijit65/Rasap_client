import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import {
  fetchSmoById,
  createSmoRecord,
  updateSmoRecord,
  clearSelectedRecord,
  type SmoFormData,
} from '../store/slices/smoSlice'
import { ArrowLeft, Loader2 } from 'lucide-react'

const SMO_STATUSES = ['active', 'inactive', 'pending', 'suspended']

const emptyForm: SmoFormData = {
  coordinator_cls: '',
  page_name: '',
  client_input: '',
  library: '',
  library_file_upload: '',
  photoshoot_images: '',
  photoshoot_videos: '',
  graphics_designer_ca: '',
  posting_qc: '',
  content_qc: '',
  posting_dms: '',
  marketer_dms: '',
  technical_dms: '',
  content_dms: '',
  design_qc: '',
  sm_analyst: '',
  facebook: '',
  instagram: '',
  youtube: '',
  gmb: '',
  vendor_name: '',
  contact_person_name: '',
  contact_person_phone_number: '',
  package: '',
  language: '',
  phone_number: '',
  email: '',
  address: '',
  website: '',
  logo: '',
  business_description: '',
  products_or_services_offered: '',
  focus_product_or_service: '',
  offers_or_discounts: '',
  gmb_addon: '',
  status: '',
  subscription_date: '',
}

export default function SmoFormPage() {
  const { id } = useParams<{ id?: string }>()
  const isEdit = Boolean(id)
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { selectedRecord, isLoading, isSubmitting, error } = useAppSelector((s) => s.smo)

  const [form, setForm] = useState<SmoFormData>(emptyForm)
  const [success, setSuccess] = useState('')

  useEffect(() => {
    if (isEdit && id) dispatch(fetchSmoById(Number(id)))
    return () => { dispatch(clearSelectedRecord()) }
  }, [dispatch, id, isEdit])

  useEffect(() => {
    if (isEdit && selectedRecord) {
      const f: SmoFormData = {}
      ;(Object.keys(emptyForm) as Array<keyof SmoFormData>).forEach((key) => {
        const val = (selectedRecord as Record<string, unknown>)[key]
        if (key === 'subscription_date') {
          f[key] = val ? String(val).split('T')[0] : ''
        } else {
          f[key] = (val ?? '') as string
        }
      })
      setForm(f)
    }
  }, [isEdit, selectedRecord])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSuccess('')

    if (isEdit && id) {
      const res = await dispatch(updateSmoRecord({ id: Number(id), payload: form }))
      if (updateSmoRecord.fulfilled.match(res)) setSuccess('Record updated successfully.')
    } else {
      const res = await dispatch(createSmoRecord(form))
      if (createSmoRecord.fulfilled.match(res)) { setSuccess('Record created successfully.'); setForm(emptyForm) }
    }
  }

  if (isEdit && isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
      </div>
    )
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/smo/list')}
          className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
            {isEdit ? 'Edit SMO Record' : 'New SMO Record'}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            {isEdit ? `Editing record #${id}` : 'Fill in the details to create a new SMO record'}
          </p>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm px-4 py-3 rounded-lg">{error}</div>
      )}
      {success && (
        <div className="bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 text-sm px-4 py-3 rounded-lg">{success}</div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* Section: Client & Vendor Info */}
        <FormCard title="Client & Vendor Information">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Vendor Name" name="vendor_name" value={form.vendor_name ?? ''} onChange={handleChange} />
            <Field label="Contact Person Name" name="contact_person_name" value={form.contact_person_name ?? ''} onChange={handleChange} />
            <Field label="Contact Person Phone" name="contact_person_phone_number" value={form.contact_person_phone_number ?? ''} onChange={handleChange} />
            <Field label="Phone Number" name="phone_number" value={form.phone_number ?? ''} onChange={handleChange} />
            <Field label="Email" name="email" type="email" value={form.email ?? ''} onChange={handleChange} />
            <Field label="Website" name="website" value={form.website ?? ''} onChange={handleChange} placeholder="https://..." />
            <Field label="Language" name="language" value={form.language ?? ''} onChange={handleChange} />
            <Field label="Package" name="package" value={form.package ?? ''} onChange={handleChange} />
            <div className="sm:col-span-2">
              <Textarea label="Address" name="address" value={form.address ?? ''} onChange={handleChange} />
            </div>
          </div>
        </FormCard>

        {/* Section: Page & Content */}
        <FormCard title="Page & Content">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Page Name" name="page_name" value={form.page_name ?? ''} onChange={handleChange} />
            <Field label="Coordinator CLS" name="coordinator_cls" value={form.coordinator_cls ?? ''} onChange={handleChange} />
            <Field label="SM Analyst" name="sm_analyst" value={form.sm_analyst ?? ''} onChange={handleChange} />
            <Field label="Graphics Designer CA" name="graphics_designer_ca" value={form.graphics_designer_ca ?? ''} onChange={handleChange} />
            <div className="sm:col-span-2">
              <Textarea label="Client Input" name="client_input" value={form.client_input ?? ''} onChange={handleChange} />
            </div>
            <div className="sm:col-span-2">
              <Textarea label="Business Description" name="business_description" value={form.business_description ?? ''} onChange={handleChange} />
            </div>
            <div className="sm:col-span-2">
              <Textarea label="Products / Services Offered" name="products_or_services_offered" value={form.products_or_services_offered ?? ''} onChange={handleChange} />
            </div>
            <div className="sm:col-span-2">
              <Textarea label="Focus Product / Service" name="focus_product_or_service" value={form.focus_product_or_service ?? ''} onChange={handleChange} />
            </div>
            <div className="sm:col-span-2">
              <Textarea label="Offers / Discounts" name="offers_or_discounts" value={form.offers_or_discounts ?? ''} onChange={handleChange} />
            </div>
          </div>
        </FormCard>

        {/* Section: Social Media */}
        <FormCard title="Social Media Handles">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Facebook" name="facebook" value={form.facebook ?? ''} onChange={handleChange} placeholder="Page URL or username" />
            <Field label="Instagram" name="instagram" value={form.instagram ?? ''} onChange={handleChange} placeholder="@handle" />
            <Field label="YouTube" name="youtube" value={form.youtube ?? ''} onChange={handleChange} placeholder="Channel URL" />
            <Field label="GMB" name="gmb" value={form.gmb ?? ''} onChange={handleChange} placeholder="Google My Business link" />
            <Field label="GMB Add-on" name="gmb_addon" value={form.gmb_addon ?? ''} onChange={handleChange} />
          </div>
        </FormCard>

        {/* Section: Library & Media */}
        <FormCard title="Library & Media">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Library" name="library" value={form.library ?? ''} onChange={handleChange} />
            <Field label="Library File Upload" name="library_file_upload" value={form.library_file_upload ?? ''} onChange={handleChange} placeholder="URL or path" />
            <Field label="Photoshoot Images" name="photoshoot_images" value={form.photoshoot_images ?? ''} onChange={handleChange} placeholder="URL or path" />
            <Field label="Photoshoot Videos" name="photoshoot_videos" value={form.photoshoot_videos ?? ''} onChange={handleChange} placeholder="URL or path" />
            <Field label="Logo" name="logo" value={form.logo ?? ''} onChange={handleChange} placeholder="URL or path" />
          </div>
        </FormCard>

        {/* Section: QC & DMS */}
        <FormCard title="QC & DMS Assignments">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Posting QC" name="posting_qc" value={form.posting_qc ?? ''} onChange={handleChange} />
            <Field label="Content QC" name="content_qc" value={form.content_qc ?? ''} onChange={handleChange} />
            <Field label="Design QC" name="design_qc" value={form.design_qc ?? ''} onChange={handleChange} />
            <Field label="Posting DMS" name="posting_dms" value={form.posting_dms ?? ''} onChange={handleChange} />
            <Field label="Marketer DMS" name="marketer_dms" value={form.marketer_dms ?? ''} onChange={handleChange} />
            <Field label="Technical DMS" name="technical_dms" value={form.technical_dms ?? ''} onChange={handleChange} />
            <Field label="Content DMS" name="content_dms" value={form.content_dms ?? ''} onChange={handleChange} />
          </div>
        </FormCard>

        {/* Section: Status */}
        <FormCard title="Status & Subscription">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <SelectField label="Status" name="status" value={form.status ?? ''} onChange={handleChange} options={SMO_STATUSES} />
            <Field label="Subscription Date" name="subscription_date" type="date" value={form.subscription_date ?? ''} onChange={handleChange} />
          </div>
        </FormCard>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate('/smo/list')}
            className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center gap-2 px-5 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white rounded-lg transition-colors"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {isEdit ? 'Save Changes' : 'Create Record'}
          </button>
        </div>
      </form>
    </div>
  )
}

// ─── Helper Components ────────────────────────────────────────────────────────

function FormCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white dark:bg-[#1F1F23] rounded-xl border border-gray-200 dark:border-gray-700 p-6">
      <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-4">{title}</h2>
      {children}
    </div>
  )
}

function Field({
  label, name, value, onChange, type = 'text', placeholder,
}: {
  label: string; name: string; value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  type?: string; placeholder?: string
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
      <input
        type={type} name={name} value={value} onChange={onChange} placeholder={placeholder}
        className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-transparent text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
    </div>
  )
}

function Textarea({
  label, name, value, onChange,
}: {
  label: string; name: string; value: string
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
      <textarea
        name={name} value={value} onChange={onChange} rows={3}
        className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-transparent text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
      />
    </div>
  )
}

function SelectField({
  label, name, value, onChange, options,
}: {
  label: string; name: string; value: string
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void
  options: string[]
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
      <select
        name={name} value={value} onChange={onChange}
        className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-[#1F1F23] text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <option value="">Select...</option>
        {options.map((o) => <option key={o} value={o}>{o.charAt(0).toUpperCase() + o.slice(1)}</option>)}
      </select>
    </div>
  )
}
