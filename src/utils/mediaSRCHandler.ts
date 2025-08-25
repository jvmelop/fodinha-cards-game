export default function srcMediaHandler(src: string) {
  return src.startsWith("./") ? src.slice(1) : src
}
