import { Link } from 'react-router-dom'

export default function Brand() {
  return (
    <Link to="/" className="brand" aria-label="Estrella Dental Studio, inicio">
      <img src="/estrella.svg" width="44" height="44" alt="" />
      <span>Estrella{' '}<span className="brand__sub">Dental Studio</span></span>
    </Link>
  )
}
