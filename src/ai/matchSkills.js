export function calculateMatch(userSkills, requiredSkills) {
  
  // If no required skills are defined, we assume open fit
  if (!requiredSkills || requiredSkills.length === 0) return 100

  // Turn user skills into lowercase for easy comparison
  const normalizedUserSkills = userSkills.map(s => s.toLowerCase().trim())

  let matches = 0

  requiredSkills.forEach(reqSkill => {
    const reqWord = reqSkill.toLowerCase().trim()
    // Simple substring inclusion
    if (normalizedUserSkills.some(userSkill => userSkill.includes(reqWord))) {
      matches += 1
    }
  })

  // Percentage based on how many required skills the user has
  const percentage = Math.round((matches / requiredSkills.length) * 100)

  return Math.min(100, Math.max(0, percentage))
}