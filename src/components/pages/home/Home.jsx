
import React, { useRef } from "react";
import "./Home.css";
import firewallImage from "../../../assets/firewall.webp";
import Bugi from "../../../assets/bug.webp";
const games = [
  {
    title: "World Poker Club",
    players: "6 769 933 players",
    image: "/images/world-poker.jpg",
  },
  {
    title: "Recipe of Success",
    players: "8 968 players",
    image: "/images/recipe-game.jpg",
  },
  {
    title: "Hedgehogs",
    players: "359 318 players",
    image: "/images/hedgehogs.jpg",
  },
  {
    title: "Adventure World",
    players: "12 450 players",
    image: "/images/adventure.jpg",
  },
];

export default function Home() {
  const carouselRef = useRef(null);

  const scrollGames = (direction) => {
    if (!carouselRef.current) return;

    carouselRef.current.scrollBy({
      left: direction * 270,
      behavior: "smooth",
    });
  };

  return (
    <main className="home-page">

      {/* HERO SECTION */}
      <section className="hero-section">

        <img
          src={firewallImage}
          alt="Firewall protection"
          className="hero-controller"
        />

        <div className="hero-content">
          <h1>Good afternoon,</h1>

          <p>
            Welcome to our social network! Now you have
            <br className="desktop-break" />
            access to all the possibilities for communication
            <br className="desktop-break" />
            and entertainment.
          </p>

          <button className="join-button">
            Join now
          </button>

          <span className="agreement-text">
            By clicking the button, you agree to our
            <br />
            <a href="#">User Agreement</a>.
          </span>

          <span className="recommendation-text">
            We use recommendation technologies
          </span>
        </div>

        <img
          src={Bugi}
          alt="Game mascot"
          className="hero-mascot"
        />

      </section>


      {/* POPULAR GAMES SECTION */}
      <section className="popular-section">

        <div className="popular-container">

          <h2>Popular games</h2>

          <p className="popular-description">
            We've selected the best games on our social network
            <br className="desktop-break" />
            so you can enjoy an exciting gaming experience.
          </p>

          <div className="games-carousel">

            <button
              className="carousel-arrow carousel-prev"
              onClick={() => scrollGames(-1)}
              aria-label="Previous games"
            >
              ←
            </button>

            <div className="games-track" ref={carouselRef}>

              {games.map((game, index) => (
                <article className="game-card" key={game.title}>

                  <div className="game-image-wrapper">
                    <img
                      src={game.image}
                      alt={game.title}
                      className="game-image"
                    />
                  </div>

                  <div className="game-information">
                    <span className="game-players">
                      {game.players}
                    </span>

                    <h3>{game.title}</h3>
                  </div>

                </article>
              ))}

            </div>

            <button
              className="carousel-arrow carousel-next"
              onClick={() => scrollGames(1)}
              aria-label="Next games"
            >
              →
            </button>

          </div>

        </div>

      </section>

    </main>
  );
}
