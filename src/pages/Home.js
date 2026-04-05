import React from "react";
import { useNavigate } from "react-router-dom";
import "./Home.css";

function Home() {
  const navigate = useNavigate();

  return (
    <div className="home">

      <div className="bg"></div>

      <div className="hero">
        <h1 className="title">⚡ NIGHT RACER X</h1>

        <p className="tagline">
          Speed. Reflex. Survival.
        </p>

        <button className="start-btn" onClick={() => navigate("/game")}>
          🚀 START GAME
        </button>
      </div>

      <div className="features">
        <div className="card">🏎️ High Speed Gameplay</div>
        <div className="card">💥 Dynamic Obstacles</div>
        <div className="card">🏆 High Score System</div>
      </div>

    </div>
  );
}

export default Home;