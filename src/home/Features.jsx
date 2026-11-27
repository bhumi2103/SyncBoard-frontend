import { ClockIcon, RadioIcon, ShapesIcon, UsersIcon } from './icons.jsx'
import './Features.css'

const FEATURES = [
  {
    icon: RadioIcon,
    title: 'Real-Time Collaboration',
    description: 'See each stroke and cursor the moment it moves.',
  },
  {
    icon: UsersIcon,
    title: 'Shared Rooms',
    description: 'Bring anyone in with a simple room ID or link.',
  },
  {
    icon: ShapesIcon,
    title: 'Drawing Tools',
    description: 'Sketch, type, highlight, and shape ideas quickly.',
  },
  {
    icon: ClockIcon,
    title: 'Persistent Boards',
    description: 'Return to your board with every thought intact.',
  },
]

export default function Features() {
  return (
    <section className="features">
      <div className="container">
        <p className="features__eyebrow">Built for momentum</p>
        <h2 className="features__title">A shared surface for clearer teamwork.</h2>

        <div className="features__grid">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <div className="feature" key={title}>
              <Icon className="feature__icon" />
              <h3 className="feature__title">{title}</h3>
              <p className="feature__description">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
