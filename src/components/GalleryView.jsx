import { useState } from 'react';
import JSZip from 'jszip';
import './GalleryView.css';

function GalleryView({ folder, onBack }) {
  // State to track selected image IDs (using Set for efficient add/remove)
  const [selectedImages, setSelectedImages] = useState(new Set());

  // Handle image click - toggle selection (always active)
  const handleImageClick = (imageId) => {
    setSelectedImages((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(imageId)) {
        newSet.delete(imageId);
      } else {
        newSet.add(imageId);
      }
      return newSet;
    });
  };

  // Handle "select all files" button click - select all images
  const handleSelectAllFiles = () => {
    const allImageIds = new Set(folder.images.map((img) => img.id));
    setSelectedImages(allImageIds);
  };

  // Handle download button click - create ZIP and download
  const handleDownload = async () => {
    if (selectedImages.size === 0) {
      alert('Please select at least one image to download.');
      return;
    }

    try {
      const zip = new JSZip();
      const folderName = folder.name.replace(/\s+/g, '_');

      // Fetch and add each selected image to the ZIP
      const downloadPromises = Array.from(selectedImages).map(async (imageId) => {
        const image = folder.images.find((img) => img.id === imageId);
        if (!image) return;

        try {
          // Fetch the image as a blob
          const response = await fetch(image.path);
          const blob = await response.blob();
          
          // Extract filename from path
          const fileName = image.path.split('/').pop();
          
          // Add to ZIP
          zip.file(fileName, blob);
        } catch (error) {
          console.error(`Error fetching image ${imageId}:`, error);
        }
      });

      // Wait for all images to be fetched
      await Promise.all(downloadPromises);

      // Generate ZIP file
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      
      // Create download link
      const url = window.URL.createObjectURL(zipBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${folderName}_selected_images.zip`;
      
      // Trigger download
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error creating ZIP file:', error);
      alert('An error occurred while creating the download. Please try again.');
    }
  };

  return (
    <div className="gallery-view">
      <div className="gallery-header">
        <div className="back-button-container">
          <button className="back-button" onClick={onBack}>
            <span className="back-arrow">←</span>
          </button>
        </div>
        <div className="header-content">
          <div className="header-main">
            <div className="folder-info">
              <h1 className="gallery-title">{folder.name}</h1>
              <p className="folder-description">
                Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi
              </p>
            </div>
            <div className="header-actions">
              <div className="actions-top">
                <button className="action-button" onClick={handleSelectAllFiles}>select all files</button>
              </div>
              <button className="action-button" onClick={handleDownload}>Download</button>
            </div>
          </div>
        </div>
      </div>
      <div className="image-grid">
        {folder.images.map((image) => {
          const isSelected = selectedImages.has(image.id);
          return (
            <div
              key={image.id}
              className={`image-placeholder ${isSelected ? 'selected' : ''}`}
              onClick={() => handleImageClick(image.id)}
            >
              <img 
                src={image.path} 
                alt={`${folder.name} - ${image.id}`}
                className="gallery-image"
                loading="lazy"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default GalleryView;
