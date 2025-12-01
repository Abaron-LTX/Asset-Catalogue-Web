import { useState } from 'react'
import './App.css'
import { folders } from './data/folders'
import FolderView from './components/FolderView'
import GalleryView from './components/GalleryView'

function App() {
  // Track which view we're showing: 'folders' or 'gallery'
  const [currentView, setCurrentView] = useState('folders')
  // Store the folder that was clicked to view its gallery
  const [selectedFolder, setSelectedFolder] = useState(null)

  // When a folder is clicked, switch to gallery view and store the selected folder
  const handleFolderClick = (folder) => {
    setSelectedFolder(folder)
    setCurrentView('gallery')
  }

  // When back button is clicked, return to folder view
  const handleBack = () => {
    setCurrentView('folders')
    setSelectedFolder(null)
  }

  return (
    <div className="app">
      {currentView === 'folders' ? (
        <FolderView folders={folders} onFolderClick={handleFolderClick} />
      ) : (
        <GalleryView folder={selectedFolder} onBack={handleBack} />
      )}
    </div>
  )
}

export default App

