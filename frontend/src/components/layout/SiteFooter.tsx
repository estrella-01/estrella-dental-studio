import { Link } from 'react-router-dom'
import Brand from './Brand'

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-row">
        <Brand />
        <p>Tu sonrisa merece brillar.</p>
        <Link to="/#contacto">Contacto</Link>
      </div>
    </footer>
  )
}
