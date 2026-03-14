import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

// Simple client for client-side usage
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Types for our database tables (simplified for now)
export type Patient = {
    id: string
    full_name: string
    date_of_birth: string
    gender: string
    medical_history: string
}

export type Encounter = {
    id: string
    patient_id: string
    enc_date: string
    status: 'draft' | 'review' | 'completed'
    transcript: string
    soap_note: {
        subjective: string
        objective: string
        assessment: string
        plan: string
    }
}
