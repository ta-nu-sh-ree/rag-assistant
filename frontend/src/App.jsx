import { useState } from 'react'
import LandingPage from './components/LandingPage'
import ToolPage from './components/ToolPage'

export default function App() {
  const [currentPage, setCurrentPage] = useState('landing')
  const [selectedMode, setSelectedMode] = useState('research')

  function handleEnter(mode) {
    setSelectedMode(mode)
    setCurrentPage('tool')
  }

  return (
    <div>
      {currentPage === 'landing' ? (
        <LandingPage onEnter={handleEnter} />
      ) : (
        <ToolPage mode={selectedMode} onBack={() => setCurrentPage('landing')} />
      )}
    </div>
  )
}