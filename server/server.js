const express = require("express")
const cors = require("cors")

const app = express()

app.use(cors())
app.use(express.json())

// test route
app.get("/", (req, res) => {
  res.send("StartupNest backend is running 🚀")
})

// signup route
app.post("/signup", (req, res) => {

  const user = req.body

  console.log("New user:", user)

  res.json({
    message: "User received by server"
  })

})

app.listen(5000, () => {
  console.log("Server running on port 5000")
})