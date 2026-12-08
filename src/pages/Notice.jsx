import { Link } from 'react-router'

// 尚未開放的頁面，以及找不到的網址
export default function Notice({ title, text }) {
  return (
    <article className="sheet page">
      <h1>{title}</h1>
      <p>{text}</p>
      <Link to="/" className="button">回到首頁</Link>
    </article>
  )
}
