import Navbar from '../home/Navbar.jsx'
import Footer from '../home/Footer.jsx'
import { ArrowRightIcon } from '../home/icons.jsx'
import './AboutPage.css'

const POINTS = [
  { number: '01', tag: 'Clear', title: 'Less interface, more canvas.' },
  { number: '02', tag: 'Live', title: 'Presence that feels human.' },
  { number: '03', tag: 'Flexible', title: 'Ready for every kind of visual thinking.' },
]

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <section className="about">
        <div className="container about__grid">
          <div className="about__main">
            <p className="about__eyebrow">About the project</p>
            <h1 className="about__title">Good collaboration should feel immediate.</h1>

            <p className="about__paragraph">
              syncBoard is designed to close the distance between an idea and the moment a team
              can see it. It brings drawing, presence, and room-based collaboration into one
              focused workspace.
            </p>
            <p className="about__paragraph">
              The interface prioritizes the canvas over chrome, keeps essential tools nearby, and
              communicates connection, saving, and teammate activity without distracting from the
              work.
            </p>

            <a className="btn btn--primary about__cta" href="#/rooms">
              Open a board
              <ArrowRightIcon />
            </a>
          </div>

          <div className="about__points">
            {POINTS.map(({ number, tag, title }) => (
              <div className="about-point" key={number}>
                <p className="about-point__meta">
                  {number} — {tag.toUpperCase()}
                </p>
                <p className="about-point__title">{title}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <Footer />
    </>
  )
}
