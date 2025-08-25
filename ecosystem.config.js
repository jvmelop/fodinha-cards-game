module.exports = {
  apps: [
    {
      name: "fodinha",
      script: "./dist/server/server.js",
      env: {
        NODE_ENV: "production",
        REACT_APP_SERVER_PORT: "8000",
      },
    },
  ],
}
