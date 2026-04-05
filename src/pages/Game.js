import React, { useState, useEffect, useRef } from "react";
import "../App.css";

import carImg from "../assets/car.png";
import enemyImg from "../assets/enemy.png";
import crashSound from "../assets/crash.mp3";
import engineSound from "../assets/engine.mp3";

function Game() {
  const [carPosition, setCarPosition] = useState(1);
  const [obstacles, setObstacles] = useState([]);
  const [speed, setSpeed] = useState(500);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(
    Number(localStorage.getItem("highScore")) || 0
  );
  const [gameStarted, setGameStarted] = useState(false);
  const [level, setLevel] = useState(1);

  const engineRef = useRef(new Audio(engineSound));
  const crashRef = useRef(new Audio(crashSound));

  const lanes = [0, 1, 2];

  // 🚗 Move
  const moveLeft = () => setCarPosition((p) => Math.max(p - 1, 0));
  const moveRight = () => setCarPosition((p) => Math.min(p + 1, 2));

  // 🎮 Keyboard Controls
  useEffect(() => {
    const handleKey = (e) => {
      if (!gameStarted || gameOver) return;

      if (e.key === "ArrowLeft") moveLeft();
      if (e.key === "ArrowRight") moveRight();
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [gameStarted, gameOver]);

  // 🔊 Engine Sound
  useEffect(() => {
    const engine = engineRef.current;

    engine.loop = true;
    engine.volume = Math.min(0.5, 0.2 + score / 200);

    if (gameStarted && !gameOver) {
      engine.play().catch(() => {});
    }

    return () => {
      engine.pause();
    };

  }, [gameStarted, gameOver, score]);

  // 🎮 Start Game
  const startGame = () => {
    setGameStarted(true);
    setGameOver(false);
    setScore(0);
    setSpeed(500);
    setObstacles([]);
    setLevel(1);
  };

  // 🔁 Game Loop
  useEffect(() => {
    if (!gameStarted || gameOver) return;

    const interval = setInterval(() => {
      setObstacles((prev) => {
        let updated = prev.map((obs) => ({
          ...obs,
          position: obs.position + 1,
        }));

        // spawn enemy
        if (Math.random() < 0.4) {
          updated.push({
            lane: Math.floor(Math.random() * 3),
            position: 0,
          });
        }

        // collision
        updated.forEach((obs) => {
          if (obs.position === 5 && obs.lane === carPosition) {
            crashRef.current.play().catch(() => {});
            setGameOver(true);
          }
        });

        return updated.filter((obs) => obs.position < 6);
      });

      setScore((s) => s + 1);
    }, speed);

    return () => clearInterval(interval);
  }, [carPosition, speed, gameOver, gameStarted]);

  // 🎮 Level System
  useEffect(() => {
    const newLevel = Math.floor(score / 50) + 1;
    setLevel(newLevel);

    // speed increases as level increases
    setSpeed(Math.max(500 - newLevel * 40, 120));
  }, [score]);

  // 🏆 High Score
  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem("highScore", score);
    }
  }, [score, highScore]);

  // 🔄 Restart
  const restartGame = () => {
    setGameStarted(false);
    setGameOver(false);
    setScore(0);
    setObstacles([]);
    setSpeed(500);
    setLevel(1);
  };

  return (
    <div className="game">

      <div className="bg-speed"></div>

      <h1 className="title">🏎️ NIGHT RACER X</h1>

      {/* Start Screen */}
      {!gameStarted && (
        <div className="overlay">
          <h2>🏁 Ready to Race?</h2>
          <p>Click Start to enable sound</p>
          <button onClick={startGame}>Start Game</button>
        </div>
      )}

      {/* HUD */}
      {gameStarted && !gameOver && (
        <div className="hud">
          <div>🏁 Score: {score}</div>
          <div>🏆 Best: {highScore}</div>
          <div>⚡ Speed: {Math.floor(600 - speed)}</div>
          <div>🎮 Level: {level}</div>
        </div>
      )}

      {/* ROAD */}
      <div className="road">
        {lanes.map((lane) => (
          <div key={lane} className="lane">

            {/* Enemy Cars */}
            {obstacles
              .filter((obs) => obs.lane === lane)
              .map((obs, i) => (
                <img
                  key={i}
                  src={enemyImg}
                  className="enemy"
                  style={{ top: obs.position * 80 }}
                  alt="enemy"
                />
              ))}

            {/* Player Car */}
            {gameStarted && carPosition === lane && (
              <img src={carImg} alt="car" className="car-img" />
            )}

          </div>
        ))}
      </div>

      {/* Controls */}
      {gameStarted && !gameOver && (
        <div className="controls">
          <button onClick={moveLeft}>⬅️</button>
          <button onClick={moveRight}>➡️</button>
        </div>
      )}

      {/* Game Over */}
      {gameOver && (
        <div className="overlay">
          <h2>💥 CRASHED</h2>
          <p>Score: {score}</p>
          <button onClick={restartGame}>Play Again</button>
        </div>
      )}

    </div>
  );
}

export default Game;