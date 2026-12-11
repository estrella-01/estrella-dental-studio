import { useState } from 'react'
import {
  ArrowDownRight, ArrowRight, CalendarDays, ChevronDown, Clock3, HeartHandshake,
  Mail, MapPin, ScanLine, ShieldCheck, Sparkles, Stethoscope,
} from 'lucide-react'
import PageMeta from '../components/layout/PageMeta'
import Alert from '../components/ui/Alert'
import Badge from '../components/ui/Badge'
import Button, { ButtonLink } from '../components/ui/Button'
import Card from '../components/ui/Card'
import Modal from '../components/ui/Modal'

const services = [
  { icon: ShieldCheck, title: 'Prevención y limpieza', text: 'Evaluación, limpieza profesional y orientación para cuidar tu salud bucal día a día.' },
  { icon: ScanLine, title: 'Odontología restauradora', text: 'Alternativas para recuperar la función y la apariencia de tus dientes, según tu evaluación.' },
  { icon: Sparkles, title: 'Estética dental', text: 'Opciones para armonizar tu sonrisa con un enfoque cuidadoso y personalizado.' },
]

const benefits = [
  { icon: HeartHandshake, title: 'Escucha y acompañamiento', text: 'Tus dudas y preferencias forman parte de cada decisión.' },
  { icon: Stethoscope, title: 'Un plan explicado con claridad', text: 'Revisamos contigo las opciones y los pasos de tu tratamiento.' },
  { icon: CalendarDays, title: 'Atención a tu ritmo', text: 'Hablamos de tus tiempos y de lo que necesitas para sentirte a gusto.' },
]

const questions = [
  ['¿Qué ocurre en la primera consulta?', 'Conversamos sobre el motivo de tu visita y tus antecedentes. Después de la evaluación, revisamos contigo las opciones y los pasos a seguir.'],
  ['¿Puedo consultar por un tratamiento específico?', 'Sí. Puedes indicar el tratamiento que te interesa al contactar. La evaluación permite confirmar qué opciones son apropiadas para ti.'],
  ['¿Cómo se define el precio de un tratamiento?', 'El presupuesto depende de la evaluación y del plan acordado. La consulta es el momento para preguntar por el alcance y los costos.'],
  ['¿Cómo solicito una consulta?', 'Puedes revisar los horarios y el canal de contacto en esta página. Los datos publicados aquí son de demostración.'],
]

export default function HomePage() {
  const [contactOpen, setContactOpen] = useState(false)

  return (
    <main id="contenido" tabIndex={-1}>
      <PageMeta title="Tu sonrisa merece brillar" description="Conoce el enfoque de Estrella Dental Studio y sus servicios de prevención, restauración y estética dental." />

      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="eyebrow"><span /> ESTRELLA DENTAL STUDIO</p>
            <h1>Tu sonrisa<br /> merece <em>brillar.</em></h1>
            <p className="hero-description">Cuidado dental con tiempo para escucharte, respuestas claras y un plan pensado para ti.</p>
            <div className="actions">
              <ButtonLink to="/#contacto">Solicitar consulta <ArrowRight size={18} aria-hidden="true" /></ButtonLink>
              <ButtonLink to="/#servicios" variant="secondary">Ver servicios <ArrowDownRight size={18} aria-hidden="true" /></ButtonLink>
            </div>
          </div>
          <div className="hero-visual">
            <img src="/sonrisa.webp" width="960" height="1200" fetchPriority="high"
              srcSet="/sonrisa-480.webp 480w, /sonrisa-720.webp 720w, /sonrisa.webp 960w"
              sizes="(max-width: 560px) calc(100vw - 48px), (max-width: 767px) 496px, (max-width: 1000px) 42vw, 496px"
              alt="Mujer sonriente en un consultorio de tonos celestes" />
            <Sparkles className="hero-sparkle" size={58} strokeWidth={1.15} aria-hidden="true" />
          </div>
        </div>
      </section>

      <section id="servicios" className="section container" tabIndex={-1} aria-labelledby="services-title">
        <div className="section-heading">
          <p className="eyebrow"><span /> SERVICIOS</p>
          <h2 id="services-title">Cuidamos cada sonrisa</h2>
          <p>Desde la prevención hasta la estética, elegimos contigo el tratamiento que mejor se adapte a tus necesidades.</p>
        </div>
        <div className="service-grid">
          {services.map(({ icon: Icon, title, text }) => (
            <Card className="service-card" key={title}>
              <div className="icon-tile"><Icon size={25} aria-hidden="true" /></div>
              <h3>{title}</h3>
              <p>{text}</p>
            </Card>
          ))}
        </div>
      </section>

      <section id="nosotros" className="about section" tabIndex={-1} aria-labelledby="about-title">
        <div className="container about-grid">
          <img src="/consultorio.webp" width="960" height="720" loading="lazy"
            alt="Consultorio odontológico ilustrativo con un sillón celeste y luz natural" />
          <div className="section-heading">
            <p className="eyebrow"><span /> NOSOTROS</p>
            <h2 id="about-title">Un espacio para sentirte en confianza</h2>
            <p>En Estrella Dental Studio, la atención empieza por escuchar. Queremos que entiendas tus opciones y puedas decidir con calma, con un trato amable de principio a fin.</p>
            <ul className="benefits">
              {benefits.map(({ icon: Icon, title, text }) => (
                <li key={title}>
                  <div className="icon-tile"><Icon size={21} aria-hidden="true" /></div>
                  <div><h3>{title}</h3><p>{text}</p></div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="preguntas" className="section container faq-grid" tabIndex={-1} aria-labelledby="faq-title">
        <div className="section-heading">
          <p className="eyebrow"><span /> PREGUNTAS FRECUENTES</p>
          <h2 id="faq-title">Antes de tu visita</h2>
          <p>Respuestas a las dudas habituales para que llegues con más tranquilidad.</p>
        </div>
        <div className="faq-list">
          {questions.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}<ChevronDown size={19} aria-hidden="true" /></summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section id="contacto" className="section contact" tabIndex={-1} aria-labelledby="contact-title">
        <div className="container contact-grid">
          <div className="section-heading">
            <p className="eyebrow"><span /> CONTACTO</p>
            <h2 id="contact-title">Hablemos de tu sonrisa</h2>
            <p>Consulta el canal de contacto y los horarios de referencia.</p>
            <Button onClick={() => setContactOpen(true)}>Información de contacto <ArrowRight size={18} aria-hidden="true" /></Button>
          </div>
          <Card className="contact-card" aria-label="Datos de contacto demostrativos">
            <Badge tone="pink">Datos demostrativos</Badge>
            <dl>
              <div><dt><MapPin size={19} aria-hidden="true" /> Ubicación</dt><dd>Cochabamba, Bolivia</dd></div>
              <div><dt><Mail size={19} aria-hidden="true" /> Correo</dt><dd>contacto@estrella-dental.example</dd></div>
              <div><dt><Clock3 size={19} aria-hidden="true" /> Horario</dt><dd>Lun a vie, 09:00–18:00<br />Sáb, 09:00–13:00</dd></div>
            </dl>
          </Card>
        </div>
      </section>

      <Modal title="Solicitar una consulta" open={contactOpen} onClose={() => setContactOpen(false)}>
        <Alert>Los datos de contacto y los horarios son demostrativos. Las solicitudes de consulta aún no están habilitadas.</Alert>
        <Button variant="secondary" onClick={() => setContactOpen(false)}>Entendido</Button>
      </Modal>
    </main>
  )
}
