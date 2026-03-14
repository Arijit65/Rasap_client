import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import {
  fetchOnboardingById,
  createOnboardingRecord,
  updateOnboardingRecord,
  clearSelectedRecord,
  type OnboardingFormData,
} from '../store/slices/onboardingSlice'
import { ArrowLeft, Loader2 } from 'lucide-react'

const PACKAGE_TYPES = ['Basic', 'Standard', 'Premium', 'Enterprise']
const ONBOARDING_STATUSES = ['pending', 'active', 'completed', 'cancelled']
const SERVICE_PLAN_STATUSES = ['trial', 'active', 'expired', 'suspended']
const ACCESS_STATUSES = ['granted', 'pending', 'revoked']
const CUSTOMER_TYPES = ['new', 'existing', 'renewal']

const emptyForm: OnboardingFormData = {
  sale_date: '',
  sales_executive: '',
  billing_name: '',
  phone_number: '',
  location: '',
  package_type: '',
  add_ons: '',
  total_amount: 0,
  paid_amount: 0,
  invoice_link: '',
  onboarding_status: '',
  service_plan_status: '',
  access_status: '',
  customer_type: '',
}

export default function OnboardingFormPage() {
  const { id } = useParams<{ id?: string }>()
  const isEdit = Boolean(id)
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { selectedRecord, isLoading, isSubmitting, error } = useAppSelector((s) => s.onboarding)

  const [form, setForm] = useState<OnboardingFormData>(emptyForm)
  const [success, setSuccess] = useState('')

  useEffect(() => {
    if (isEdit && id) {
      dispatch(fetchOnboardingById(Number(id)))
    }
    return () => { dispatch(clearSelectedRecord()) }
  }, [dispatch, id, isEdit])

  useEffect(() => {
    if (isEdit && selectedRecord) {
      setForm({
        sale_date: selectedRecord.sale_date?.split('T')[0] ?? '',
        sales_executive: selectedRecord.sales_executive ?? '',
        billing_name: selectedRecord.billing_name ?? '',
        phone_number: selectedRecord.phone_number ?? '',
        location: selectedRecord.location ?? '',
        package_type: selectedRecord.package_type ?? '',
        add_ons: selectedRecord.add_ons ?? '',
        total_amount: Number(selectedRecord.total_amount) ?? 0,
        paid_amount: Number(selectedRecord.paid_amount) ?? 0,
        invoice_link: selectedRecord.invoice_link ?? '',
        onboarding_status: selectedRecord.onboarding_status ?? '',
        service_plan_status: selectedRecord.service_plan_status ?? '',
        access_status: selectedRecord.access_status ?? '',
        customer_type: selectedRecord.customer_type ?? '',
      })
    }
  }, [isEdit, selectedRecord])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSuccess('')

    const payload: OnboardingFormData = {
      ...form,
      total_amount: Number(form.total_amount) || 0,
      paid_amount: Number(form.paid_amount) || 0,
    }

    if (isEdit && id) {
      const res = await dispatch(updateOnboardingRecord({ id: Number(id), payload }))
      if (updateOnboardingRecord.fulfilled.match(res)) {
        setSuccess('Record updated successfully.')
      }
    } else {
      const res = await dispatch(createOnboardingRecord(payload))
      if (createOnboardingRecord.fulfilled.match(res)) {
        setSuccess('Record created successfully.')
        setForm(emptyForm)
      }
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
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/onboarding/list')}
          className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
            {isEdit ? 'Edit Onboarding Record' : 'New Onboarding Record'}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            {isEdit ? `Editing record #${id}` : 'Fill in the details to create a new record'}
          </p>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm px-4 py-3 rounded-lg">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 text-sm px-4 py-3 rounded-lg">
          {success}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="bg-white dark:bg-[#1F1F23] rounded-xl border border-gray-200 dark:border-gray-700 p-6 space-y-6">

        {/* Section: Basic Info */}
        <section>
          <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-4">Basic Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Billing Name" name="billing_name" value={form.billing_name ?? ''} onChange={handleChange} placeholder="Company / Client name" />
            <Field label="Phone Number" name="phone_number" value={form.phone_number ?? ''} onChange={handleChange} placeholder="+91 98765 43210" />
            <Field label="Sales Executive" name="sales_executive" value={form.sales_executive ?? ''} onChange={handleChange} />
            <Field label="Sale Date" name="sale_date" type="date" value={form.sale_date ?? ''} onChange={handleChange} />
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Location</label>
              <textarea
                name="location"
                value={form.location ?? ''}
                onChange={handleChange}
                rows={2}
                placeholder="City, State / Full address"
                className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-transparent text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>
          </div>
        </section>

        {/* Section: Package & Billing */}
        <section>
          <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-4">Package & Billing</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <SelectField label="Package Type" name="package_type" value={form.package_type ?? ''} onChange={handleChange} options={PACKAGE_TYPES} />
            <SelectField label="Customer Type" name="customer_type" value={form.customer_type ?? ''} onChange={handleChange} options={CUSTOMER_TYPES} />
            <Field label="Total Amount (₹)" name="total_amount" type="number" value={String(form.total_amount ?? 0)} onChange={handleChange} />
            <Field label="Paid Amount (₹)" name="paid_amount" type="number" value={String(form.paid_amount ?? 0)} onChange={handleChange} />
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Add-ons</label>
              <textarea
                name="add_ons"
                value={form.add_ons ?? ''}
                onChange={handleChange}
                rows={2}
                placeholder="List any add-ons..."
                className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-transparent text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>
            <div className="sm:col-span-2">
              <Field label="Invoice Link" name="invoice_link" value={form.invoice_link ?? ''} onChange={handleChange} placeholder="https://..." />
            </div>
          </div>
        </section>

        {/* Section: Status */}
        <section>
          <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-4">Status</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <SelectField label="Onboarding Status" name="onboarding_status" value={form.onboarding_status ?? ''} onChange={handleChange} options={ONBOARDING_STATUSES} />
            <SelectField label="Service Plan Status" name="service_plan_status" value={form.service_plan_status ?? ''} onChange={handleChange} options={SERVICE_PLAN_STATUSES} />
            <SelectField label="Access Status" name="access_status" value={form.access_status ?? ''} onChange={handleChange} options={ACCESS_STATUSES} />
          </div>
        </section>

        {/* Due amount preview */}
        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-white/5 px-4 py-3 rounded-lg">
          <span>Due Amount:</span>
          <span className="font-semibold text-gray-900 dark:text-white">
            ₹{Math.max(0, Number(form.total_amount || 0) - Number(form.paid_amount || 0)).toLocaleString()}
          </span>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('/onboarding/list')}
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

function Field({
  label, name, value, onChange, type = 'text', placeholder,
}: {
  label: string
  name: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  type?: string
  placeholder?: string
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-transparent text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
    </div>
  )
}

function SelectField({
  label, name, value, onChange, options,
}: {
  label: string
  name: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void
  options: string[]
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
      <select
        name={name}
        value={value}
        onChange={onChange}
        className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-[#1F1F23] text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <option value="">Select...</option>
        {options.map((o) => (
          <option key={o} value={o}>{o.charAt(0).toUpperCase() + o.slice(1)}</option>
        ))}
      </select>
    </div>
  )
}
