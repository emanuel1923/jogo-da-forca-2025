"use client"

import { useState, useEffect, useCallback } from "react"
import { HangmanDrawing } from "../components/HangmanDrawing"
import { HangmanWord } from "../components/HangmanWord"
import { Keyboard } from "../components/Keyboard"
import words from "./words.json"

function getWord() {
  return words[Math.floor(Math.random() * words.length)]
}

export default function Home() {
  // --- INÍCIO DA CORREÇÃO ---
  const [wordToGuess, setWordToGuess] = useState("")
  const [guessedLetters, setGuessedLetters] = useState<string[]>([])

  // Este useEffect sorteia a palavra apenas no navegador para evitar o erro de hidratação.
  useEffect(() => {
    setWordToGuess(getWord())
  }, [])
  // --- FIM DA CORREÇÃO ---


  const incorrectLetters = guessedLetters.filter(
    letter => !wordToGuess.includes(letter)
  )

  const isLoser = incorrectLetters.length >= 6
  // Adicionamos "wordToGuess !== """ para evitar uma falsa vitória no início
  const isWinner =
    wordToGuess !== "" &&
    wordToGuess.split("").every(letter => guessedLetters.includes(letter))

  const addGuessedLetter = useCallback(
    (letter: string) => {
      if (guessedLetters.includes(letter) || isLoser || isWinner) return
      setGuessedLetters(currentLetters => [...currentLetters, letter])
    },
    [guessedLetters, isWinner, isLoser]
  )

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const key = e.key
      if (!key.match(/^[a-z]$/)) return

      e.preventDefault()
      addGuessedLetter(key)
    }

    document.addEventListener("keypress", handler)

    return () => {
      document.removeEventListener("keypress", handler)
    }
  }, [addGuessedLetter]) // Usando a dependência correta que o ESLint pedia

  // Função de reiniciar o jogo corrigida
  const restartGame = () => {
    setGuessedLetters([])
    setWordToGuess(getWord())
  }

  // Se a palavra ainda não foi sorteada, não mostra nada para evitar piscar na tela
  if (wordToGuess === "") {
    return null; 
  }

  return (
    <div
      style={{
        maxWidth: "800px",
        display: "flex",
        flexDirection: "column",
        gap: "2rem",
        margin: "0 auto",
        alignItems: "center",
      }}
    >
      <div style={{ fontSize: "2rem", textAlign: "center", height: "30px" }}>
        {isWinner && "Parabéns! - Você Venceu!"}
        {isLoser && "Que pena! - Você Perdeu!"}
      </div>
      <HangmanDrawing numberOfGuesses={incorrectLetters.length} />
      <HangmanWord
        reveal={isLoser}
        guessedLetters={guessedLetters}
        wordToGuess={wordToGuess}
      />
      <div style={{ alignSelf: "stretch" }}>
        <Keyboard
          disabled={isWinner || isLoser}
          activeLetters={guessedLetters.filter(letter =>
            wordToGuess.includes(letter)
          )}
          inactiveLetters={incorrectLetters}
          addGuessedLetter={addGuessedLetter}
        />
      </div>
      {(isWinner || isLoser) && (
        <button
          onClick={restartGame}
          style={{ fontSize: "1.5rem", padding: "0.5rem 1rem", cursor: "pointer" }}
        >
          Jogar Novamente
        </button>
      )}
    </div>
  )
}