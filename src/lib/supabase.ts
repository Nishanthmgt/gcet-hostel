import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://sbkvevudcaksocfjavrk.supabase.co'
const supabaseAnonKey = 'sb_publishable_1WEg-HwVcn5fZUFI3PfhQA_0vTIcGJS'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
