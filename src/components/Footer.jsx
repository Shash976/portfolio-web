import { footer } from '../content/site'

/** Content lives in src/content/site.js. Styles in components/footer.css. */
export default function Footer({ navigate }) {
  return (
    <footer className="footer">
      <div className="footer-container">
        <p className="footer-text">{footer.line(footer.name)}</p>
        <div className="footer-links">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault()
              navigate('/')
            }}
            className="footer-link-item"
          >
            Home
          </a>
          <span className="footer-sep">·</span>
          <a
            href="/privacy"
            onClick={(e) => {
              e.preventDefault()
              navigate('/privacy')
            }}
            className="footer-link-item"
          >
            Privacy Policy
          </a>
        </div>
        <p className="footer-meta">{footer.meta}</p>
      </div>
    </footer>
  )
}
