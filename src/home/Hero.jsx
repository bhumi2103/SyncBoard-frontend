import { ArrowRightIcon } from './icons.jsx'
import './Hero.css'

export default function Hero() {
  return (
    <section className="hero" id="home">
      <div className="container hero__inner">
        <p className="hero__eyebrow">One canvas. Every perspective.</p>
        <h1 className="hero__title">
          Draw. Collaborate. Create.
          <br />
          In Real Time.
        </h1>
        <p className="hero__subtitle">
          Bring your team into the same whiteboard from any device. Sketch ideas, map
          decisions, and see every contribution as it happens.
        </p>
        <div className="hero__actions">
          
          <a className="btn btn--primary" href="#/rooms">
            Create a Whiteboard
            <ArrowRightIcon />
          </a>
          <a className="btn btn--secondary" href="#/rooms">
            Join a Room
          </a>
        </div>
      </div>
    </section>
  )
}
