export function suggestSkills(userSkills, startups) {

  const suggestions = new Set()
  const normalizedUserSkills = userSkills.map(s => s.toLowerCase().trim())

  startups.forEach(startup => {
    if (!startup.required_skills) return

    startup.required_skills.forEach(skill => {
      const w = skill.toLowerCase().trim()
      // If the user doesn't already have this skill (or substring of it)
      if (!normalizedUserSkills.some(userSkill => userSkill.includes(w) || w.includes(userSkill))) {
        suggestions.add(skill) // keep original case for display
      }
    })
  })

  // Return top 5 suggestions
  return Array.from(suggestions).slice(0, 5)

}