import PageMeta from '../components/layout/PageMeta'
import Accordion from '../components/ui/Accordion'

const questions = [
  ['¿Qué es este sistema y para qué sirve?', 'Este sistema es una plataforma web diseñada para facilitar la consulta, organización y gestión de información, ofreciendo a los usuarios una experiencia sencilla, rápida y accesible.'],
  ['¿Necesito registrarme para utilizar el sistema?', 'No necesariamente. Algunas funcionalidades están disponibles para todos los visitantes, mientras que otras requieren iniciar sesión con una cuenta de usuario autorizada.'],
  ['¿Cómo puedo acceder a las funcionalidades exclusivas?', 'Debes iniciar sesión utilizando tus credenciales. Una vez autenticado, podrás acceder a las opciones habilitadas según los permisos asignados a tu cuenta.'],
  ['¿Puedo utilizar el sistema desde mi celular?', 'Sí. La plataforma cuenta con un diseño responsivo que permite visualizar y utilizar sus funcionalidades desde computadoras, tablets y teléfonos móviles.'],
  ['¿Qué hago si tengo problemas para utilizar el sistema?', 'Puedes comunicarte con el administrador mediante el formulario de contacto o los canales de atención habilitados para recibir asistencia.'],
] as const

export default function FaqPage() {
  return (
    <main id="contenido" className="section container faq-grid faq-page" tabIndex={-1}>
      <PageMeta title="Preguntas frecuentes" description="Respuestas sobre el uso, el acceso y la asistencia en Estrella Dental Studio." />
      <div className="section-heading"><h1>Preguntas frecuentes</h1></div>
      <Accordion items={questions} />
    </main>
  )
}
