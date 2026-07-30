import { footer } from '../content/site'

/** Content lives in src/content/site.js. Styles in components/footer.css. */
export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <p className="footer-text">{footer.line(footer.name)}</p>
        <p className="footer-meta">{footer.meta}</p>
      </div>
    </footer>
  )
}
