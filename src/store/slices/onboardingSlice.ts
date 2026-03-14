import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import api from '../../services/api'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface OnboardingRecord {
  id: number
  sale_date: string | null
  sales_executive: string | null
  billing_name: string | null
  phone_number: string | null
  location: string | null
  package_type: string | null
  add_ons: string | null
  total_amount: number
  paid_amount: number
  due_amount?: number
  invoice_link: string | null
  onboarding_status: string | null
  service_plan_status: string | null
  access_status: string | null
  customer_type: string | null
  created_at?: string
  updated_at?: string
}

export interface OnboardingFormData {
  sale_date?: string
  sales_executive?: string
  billing_name?: string
  phone_number?: string
  location?: string
  package_type?: string
  add_ons?: string
  total_amount?: number
  paid_amount?: number
  invoice_link?: string
  onboarding_status?: string
  service_plan_status?: string
  access_status?: string
  customer_type?: string
}

interface OnboardingState {
  records: OnboardingRecord[]
  selectedRecord: OnboardingRecord | null
  total: number
  page: number
  totalPages: number
  isLoading: boolean
  isSubmitting: boolean
  error: string | null
}

// ─── Thunks ───────────────────────────────────────────────────────────────────

export const fetchOnboardingRecords = createAsyncThunk<
  { records: OnboardingRecord[]; total: number; page: number; totalPages: number },
  { page?: number; limit?: number; search?: string; onboarding_status?: string; customer_type?: string },
  { rejectValue: string }
>('onboarding/fetchAll', async (params = {}, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/onboarding', { params })
    return data.data
  } catch (err: unknown) {
    const error = err as { response?: { data?: { message?: string } } }
    return rejectWithValue(error.response?.data?.message ?? 'Failed to fetch records')
  }
})

export const fetchOnboardingById = createAsyncThunk<
  OnboardingRecord,
  number,
  { rejectValue: string }
>('onboarding/fetchById', async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.get(`/onboarding/${id}`)
    return data.data
  } catch (err: unknown) {
    const error = err as { response?: { data?: { message?: string } } }
    return rejectWithValue(error.response?.data?.message ?? 'Failed to fetch record')
  }
})

export const createOnboardingRecord = createAsyncThunk<
  OnboardingRecord,
  OnboardingFormData,
  { rejectValue: string }
>('onboarding/create', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/onboarding', payload)
    return data.data
  } catch (err: unknown) {
    const error = err as { response?: { data?: { message?: string } } }
    return rejectWithValue(error.response?.data?.message ?? 'Failed to create record')
  }
})

export const updateOnboardingRecord = createAsyncThunk<
  OnboardingRecord,
  { id: number; payload: OnboardingFormData },
  { rejectValue: string }
>('onboarding/update', async ({ id, payload }, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/onboarding/${id}`, payload)
    return data.data
  } catch (err: unknown) {
    const error = err as { response?: { data?: { message?: string } } }
    return rejectWithValue(error.response?.data?.message ?? 'Failed to update record')
  }
})

export const deleteOnboardingRecord = createAsyncThunk<
  number,
  number,
  { rejectValue: string }
>('onboarding/delete', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/onboarding/${id}`)
    return id
  } catch (err: unknown) {
    const error = err as { response?: { data?: { message?: string } } }
    return rejectWithValue(error.response?.data?.message ?? 'Failed to delete record')
  }
})

// ─── Slice ────────────────────────────────────────────────────────────────────

const initialState: OnboardingState = {
  records: [],
  selectedRecord: null,
  total: 0,
  page: 1,
  totalPages: 1,
  isLoading: false,
  isSubmitting: false,
  error: null,
}

const onboardingSlice = createSlice({
  name: 'onboarding',
  initialState,
  reducers: {
    clearSelectedRecord(state) {
      state.selectedRecord = null
    },
    clearError(state) {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    // Fetch all
    builder
      .addCase(fetchOnboardingRecords.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchOnboardingRecords.fulfilled, (state, action) => {
        state.isLoading = false
        state.records = action.payload.records
        state.total = action.payload.total
        state.page = action.payload.page
        state.totalPages = action.payload.totalPages
      })
      .addCase(fetchOnboardingRecords.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload ?? 'Failed to fetch records'
      })

    // Fetch by id
    builder
      .addCase(fetchOnboardingById.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchOnboardingById.fulfilled, (state, action: PayloadAction<OnboardingRecord>) => {
        state.isLoading = false
        state.selectedRecord = action.payload
      })
      .addCase(fetchOnboardingById.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload ?? 'Failed to fetch record'
      })

    // Create
    builder
      .addCase(createOnboardingRecord.pending, (state) => {
        state.isSubmitting = true
        state.error = null
      })
      .addCase(createOnboardingRecord.fulfilled, (state, action: PayloadAction<OnboardingRecord>) => {
        state.isSubmitting = false
        state.records.unshift(action.payload)
        state.total += 1
      })
      .addCase(createOnboardingRecord.rejected, (state, action) => {
        state.isSubmitting = false
        state.error = action.payload ?? 'Failed to create record'
      })

    // Update
    builder
      .addCase(updateOnboardingRecord.pending, (state) => {
        state.isSubmitting = true
        state.error = null
      })
      .addCase(updateOnboardingRecord.fulfilled, (state, action: PayloadAction<OnboardingRecord>) => {
        state.isSubmitting = false
        const idx = state.records.findIndex((r) => r.id === action.payload.id)
        if (idx !== -1) state.records[idx] = action.payload
        if (state.selectedRecord?.id === action.payload.id) state.selectedRecord = action.payload
      })
      .addCase(updateOnboardingRecord.rejected, (state, action) => {
        state.isSubmitting = false
        state.error = action.payload ?? 'Failed to update record'
      })

    // Delete
    builder
      .addCase(deleteOnboardingRecord.pending, (state) => {
        state.isSubmitting = true
        state.error = null
      })
      .addCase(deleteOnboardingRecord.fulfilled, (state, action: PayloadAction<number>) => {
        state.isSubmitting = false
        state.records = state.records.filter((r) => r.id !== action.payload)
        state.total -= 1
      })
      .addCase(deleteOnboardingRecord.rejected, (state, action) => {
        state.isSubmitting = false
        state.error = action.payload ?? 'Failed to delete record'
      })
  },
})

export const { clearSelectedRecord, clearError } = onboardingSlice.actions
export default onboardingSlice.reducer
