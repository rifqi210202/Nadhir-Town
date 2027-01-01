// React untuk layar balapan 3D. Layarnya menggambar 3D lalu menghitung ulang seluruh panel angka pada setiap gambar, dan itu membuat 3D-nya tersendat di HP.
// Di sini panelnya dihitung paling sering 30 kali sedetik, sedangkan 3D-nya tetap digambar setiap kali. Nilai terakhir selalu sampai.
const R = require("./react-shim"), out = { ...R }, GAP = 30, plain = (x) => !!x && typeof x === "object" && Object.getPrototypeOf(x) === Object.prototype;
out.useState = (first) => {
  const [v, set] = R.useState(first), wait = R.useRef({ at: 0, id: 0, next: null }).current;
  R.useEffect(() => () => clearTimeout(wait.id), []);
  const calm = R.useCallback((x) => {
    if (!plain(x)) { clearTimeout(wait.id); wait.id = 0; return set(x); } const now = performance.now(), left = GAP - (now - wait.at); wait.next = x;
    if (left <= 0) { clearTimeout(wait.id); wait.id = 0; wait.at = now; set(x); } else if (!wait.id) wait.id = setTimeout(() => { wait.id = 0; wait.at = performance.now(); set(wait.next); }, left + 20);
  }, []);
  return [v, plain(v) ? calm : set];
};
module.exports = out; module.exports.default = out;
