import { createClient } from "@supabase/supabase-js"

// ✅ HOW TO GET YOUR KEY:
// Go to: https://supabase.com/dashboard
// → Your Project → Settings → API
// → Copy "Project URL" and "anon public" key and paste them below

const supabaseUrl = "https://fhkeltgesjigoyahlcsv.supabase.co"

// 🔑 Replace this with your real anon key from Supabase Dashboard → Settings → API
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZoa2VsdGdlc2ppZ295YWhsY3N2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ2MDcxMjMsImV4cCI6MjA5MDE4MzEyM30.jnELSlRhUtODFoPtJ901WlOpYrklkueqzXlW9A1k4vI"

export const supabase = createClient(supabaseUrl, supabaseKey)