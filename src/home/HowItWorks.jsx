import './HowItWorks.css'

const STEPS = [
  {
    number: '01',
    title: 'Create or join a room',
    description: 'Start a new canvas or enter a room ID.',
  },
  {
    number: '02',
    title: 'Invite collaborators',
    description: 'Copy one link and bring your team in.',
  },
  {
    number: '03',
    title: 'Draw together in real time',
    description: 'Turn conversation into visible progress.',
  },
]

export default function HowItWorks() {
  return (
    <section className="how-it-works">
      <div className="container">
        <p className="how-it-works__eyebrow">How it works</p>
        <div className="how-it-works__grid">
          {STEPS.map(({ number, title, description }) => (
            <div className="step" key={number}>
              <span className="step__number">{number}</span>
              <h3 className="step__title">{title}</h3>
              <p className="step__description">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
