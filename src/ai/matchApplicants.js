export function matchApplicants(applicants, roles){

  return applicants.map(applicant => {

    let bestMatch = 0

    roles.forEach(role => {

      const roleWords = role.toLowerCase().split(" ")

      let score = 0

      applicant.skills.forEach(skill => {

        roleWords.forEach(word => {

          if(skill.toLowerCase().includes(word)){
            score += 1
          }

        })

      })

      const percentage = Math.min(100, score * 40)

      if(percentage > bestMatch){
        bestMatch = percentage
      }

    })

    return {
      ...applicant,
      match: bestMatch
    }

  }).sort((a,b)=>b.match-a.match)

}