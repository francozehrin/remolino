import { LiquidButton } from '../components/LiquidButton'
import { PageHead } from '../components/PageHead'

export default function NotFound() {
  return (
    <div className="page page-404">
      <PageHead
        eyebrow="Error 404"
        lines={['SE VOLCÓ', 'EL VASO']}
        size="lg"
        lead={<p>La página que buscás no existe o se fue con la corriente.</p>}
      >
        <div className="page-actions">
          <LiquidButton href="/">Volver al inicio</LiquidButton>
          <LiquidButton href="/carta" variant="ghost">
            Ver la carta
          </LiquidButton>
        </div>
      </PageHead>
    </div>
  )
}
