import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import api from '../../services/api'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface SmoRecord {
  id: number
  coordinator_cls: string | null
  page_name: string | null
  client_input: string | null
  library: string | null
  library_file_upload: string | null
  photoshoot_images: string | null
  photoshoot_videos: string | null
  graphics_designer_ca: string | null
  posting_qc: string | null
  content_qc: string | null
  posting_dms: string | null
  marketer_dms: string | null
  technical_dms: string | null
  content_dms: string | null
  design_qc: string | null
  sm_analyst: string | null
  facebook: string | null
  instagram: string | null
  youtube: string | null
  gmb: string | null
  vendor_name: string | null
  contact_person_name: string | null
  contact_person_phone_number: string | null
  package: string | null
  language: string | null
  phone_number: string | null
  email: string | null
  address: string | null
  website: string | null
  logo: string | null
  business_description: string | null
  products_or_services_offered: string | null
  focus_product_or_service: string | null
  offers_or_discounts: string | null
  gmb_addon: string | null
  status: string | null
  subscription_date: string | null
  created_at?: string
  updated_at?: string
}

export type SmoFormData = Partial<Omit<SmoRecord, 'id' | 'created_at' | 'updated_at'>>

interface SmoState {
  records: SmoRecord[]
  selectedRecord: SmoRecord | null
  total: number
  page: number
  totalPages: number
  isLoading: boolean
  isSubmitting: boolean
  error: string | null
}

// ─── Thunks ───────────────────────────────────────────────────────────────────

export const fetchSmoRecords = createAsyncThunk<
  { records: SmoRecord[]; total: number; page: number; totalPages: number },
  { page?: number; limit?: number; search?: string; status?: string },
  { rejectValue: string }
>('smo/fetchAll', async (params = {}, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/smo', { params })
    return data.data
  } catch (err: unknown) {
    const error = err as { response?: { data?: { message?: string } } }
    return rejectWithValue(error.response?.data?.message ?? 'Failed to fetch SMO records')
  }
})

export const fetchSmoById = createAsyncThunk<
  SmoRecord,
  number,
  { rejectValue: string }
>('smo/fetchById', async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.get(`/smo/${id}`)
    return data.data
  } catch (err: unknown) {
    const error = err as { response?: { data?: { message?: string } } }
    return rejectWithValue(error.response?.data?.message ?? 'Failed to fetch SMO record')
  }
})

export const createSmoRecord = createAsyncThunk<
  SmoRecord,
  SmoFormData,
  { rejectValue: string }
>('smo/create', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/smo', payload)
    return data.data
  } catch (err: unknown) {
    const error = err as { response?: { data?: { message?: string } } }
    return rejectWithValue(error.response?.data?.message ?? 'Failed to create SMO record')
  }
})

export const updateSmoRecord = createAsyncThunk<
  SmoRecord,
  { id: number; payload: SmoFormData },
  { rejectValue: string }
>('smo/update', async ({ id, payload }, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/smo/${id}`, payload)
    return data.data
  } catch (err: unknown) {
    const error = err as { response?: { data?: { message?: string } } }
    return rejectWithValue(error.response?.data?.message ?? 'Failed to update SMO record')
  }
})

export const deleteSmoRecord = createAsyncThunk<
  number,
  number,
  { rejectValue: string }
>('smo/delete', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/smo/${id}`)
    return id
  } catch (err: unknown) {
    const error = err as { response?: { data?: { message?: string } } }
    return rejectWithValue(error.response?.data?.message ?? 'Failed to delete SMO record')
  }
})

// ─── Slice ────────────────────────────────────────────────────────────────────

const initialState: SmoState = {
  records: [],
  selectedRecord: null,
  total: 0,
  page: 1,
  totalPages: 1,
  isLoading: false,
  isSubmitting: false,
  error: null,
}

const smoSlice = createSlice({
  name: 'smo',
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
      .addCase(fetchSmoRecords.pending, (state) => { state.isLoading = true; state.error = null })
      .addCase(fetchSmoRecords.fulfilled, (state, action) => {
        state.isLoading = false
        state.records = action.payload.records
        state.total = action.payload.total
        state.page = action.payload.page
        state.totalPages = action.payload.totalPages
      })
      .addCase(fetchSmoRecords.rejected, (state, action) => { state.isLoading = false; state.error = action.payload ?? 'Failed' })

    // Fetch by id
    builder
      .addCase(fetchSmoById.pending, (state) => { state.isLoading = true; state.error = null })
      .addCase(fetchSmoById.fulfilled, (state, action: PayloadAction<SmoRecord>) => {
        state.isLoading = false; state.selectedRecord = action.payload
      })
      .addCase(fetchSmoById.rejected, (state, action) => { state.isLoading = false; state.error = action.payload ?? 'Failed' })

    // Create
    builder
      .addCase(createSmoRecord.pending, (state) => { state.isSubmitting = true; state.error = null })
      .addCase(createSmoRecord.fulfilled, (state, action: PayloadAction<SmoRecord>) => {
        state.isSubmitting = false; state.records.unshift(action.payload); state.total += 1
      })
      .addCase(createSmoRecord.rejected, (state, action) => { state.isSubmitting = false; state.error = action.payload ?? 'Failed' })

    // Update
    builder
      .addCase(updateSmoRecord.pending, (state) => { state.isSubmitting = true; state.error = null })
      .addCase(updateSmoRecord.fulfilled, (state, action: PayloadAction<SmoRecord>) => {
        state.isSubmitting = false
        const idx = state.records.findIndex((r) => r.id === action.payload.id)
        if (idx !== -1) state.records[idx] = action.payload
        if (state.selectedRecord?.id === action.payload.id) state.selectedRecord = action.payload
      })
      .addCase(updateSmoRecord.rejected, (state, action) => { state.isSubmitting = false; state.error = action.payload ?? 'Failed' })

    // Delete
    builder
      .addCase(deleteSmoRecord.pending, (state) => { state.isSubmitting = true; state.error = null })
      .addCase(deleteSmoRecord.fulfilled, (state, action: PayloadAction<number>) => {
        state.isSubmitting = false
        state.records = state.records.filter((r) => r.id !== action.payload)
        state.total -= 1
      })
      .addCase(deleteSmoRecord.rejected, (state, action) => { state.isSubmitting = false; state.error = action.payload ?? 'Failed' })
  },
})

export const { clearSelectedRecord, clearError } = smoSlice.actions
export default smoSlice.reducer
