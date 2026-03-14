import { configureStore } from '@reduxjs/toolkit'
import authReducer from './slices/authSlice'
import onboardingReducer from './slices/onboardingSlice'
import smoReducer from './slices/smoSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    onboarding: onboardingReducer,
    smo: smoReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
