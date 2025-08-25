import express from "express"
import path from "path"

export default function serveStaticFiles(app: express.Express) {
  app.use(express.static(path.join(__dirname, "../build")))

  app.use(
    express.static("build", {
      setHeaders: (res, path) => {
        if (path.endsWith(".js")) {
          res.setHeader("Content-Type", "application/javascript")
        }
      },
    }),
  )

  // Define a route that serves static JS files
  app.use(
    "/static/js",
    express.static(path.join(__dirname, "../build/static/js"), {
      setHeaders: function (res, path) {
        if (path.endsWith(".js")) {
          res.setHeader("Content-Type", "application/javascript")
        }
      },
    }),
  )

  // A route that serves card images
  app.get("/card/:cardcode.png", (req, res) => {
    const cardcode = req.params.cardcode
    const filePath = path.resolve(__dirname, `../audio/${cardcode}.png`)
    res.setHeader("Content-Type", "image/png")
    res.sendFile(filePath)
  })

  // Define a route that serves the index.html file
  // __dirname : It will resolve to your project folder
  app.get("/*", function (req, res) {
    res.sendFile(path.join(__dirname, "../build", "index.html"))
  })

  // Catch-all route that serves the index.html file for any other routes
  app.get("*", function (req, res) {
    res.sendFile(path.join(__dirname, "../build", "index.html"))
  })
}
