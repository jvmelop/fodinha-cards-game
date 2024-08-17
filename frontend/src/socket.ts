import io, { connect } from "socket.io-client";

const hostname = window.location.hostname;
const port = process.env.PORT || 8000;

console.log("io", io);
const socket = connect(`http://${hostname}:${port}`);
// const socket = io.connect(`https://${hostname}`);

export default socket;
