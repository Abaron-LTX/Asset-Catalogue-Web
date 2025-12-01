import { useEffect, useRef, useState } from 'react';
import './FolderView.css';
import { getThumbnail } from '../data/folders';

function FolderView({ folders, onFolderClick }) {
  // Animation configuration
  const ANIMATION_SPEED = 0.05; // degrees per frame (slower = smoother, slower movement)
  const RADIUS = 800;
  const CONTAINER_CENTER_FROM_BOTTOM = 320;
  const START_ANGLE = 180; // 9 o'clock
  const ARC_SPAN = 180; // 180 degrees arc (9 o'clock to 3 o'clock via 12 o'clock)
  
  // State to track which folder is being hovered
  const [hoveredFolder, setHoveredFolder] = useState(null);
  
  // State to track current date and time
  const [currentDateTime, setCurrentDateTime] = useState(() => {
    const now = new Date();
    return {
      date: now,
      time: now
    };
  });
  
  // Ref to store animation frame ID for cleanup
  const animationFrameRef = useRef(null);
  // Ref to store current animation time/angle offset
  const angleOffsetRef = useRef(0);
  // Ref to store folder card elements
  const folderCardsRef = useRef({});
  
  // Calculate arc positions for folders along top half of circle
  const calculateArcPosition = (angle) => {
    // Convert to radians for calculations
    const angleRad = (angle * Math.PI) / 180;
    
    // Calculate x and y positions using circular path formula
    const x = Math.cos(angleRad) * RADIUS;
    const y = Math.sin(angleRad) * RADIUS + CONTAINER_CENTER_FROM_BOTTOM;
    
    // Rotate card to align with circle tangent (perpendicular to radius)
    const tangentRotation = angle + 90;
    
    return {
      x,
      y,
      rotation: tangentRotation
    };
  };

  // Animation loop - continuously updates folder positions
  useEffect(() => {
    let lastTime = performance.now();
    let isRunning = true;
    
    const animate = (currentTime) => {
      if (!isRunning) return;
      
      // Calculate time delta for consistent speed regardless of frame rate
      const deltaTime = Math.min(currentTime - lastTime, 100); // Cap delta to prevent large jumps
      lastTime = currentTime;
      
      // Increment angle offset based on time (degrees per second)
      // This ensures consistent speed regardless of frame rate
      const degreesPerSecond = 3; // Adjust this to change speed (lower = slower)
      angleOffsetRef.current += (degreesPerSecond * deltaTime) / 1000;
      
      // Never reset the offset - let it grow infinitely for seamless looping
      // The duplicate folders positioned ahead will create the infinite effect
      
      // Update each folder's position
      Object.keys(folderCardsRef.current).forEach((key) => {
        const element = folderCardsRef.current[key];
        if (element) {
          const { initialAngle } = element.dataset;
          // Add the continuous offset - this grows infinitely
          const currentAngle = parseFloat(initialAngle) + angleOffsetRef.current;
          
          const position = calculateArcPosition(currentAngle);
          
          element.style.transform = `translate(${position.x}px, ${position.y}px) rotate(${position.rotation}deg)`;
        }
      });
      
      animationFrameRef.current = requestAnimationFrame(animate);
    };
    
    // Start animation immediately
    lastTime = performance.now();
    animationFrameRef.current = requestAnimationFrame(animate);
    
    // Cleanup on unmount
    return () => {
      isRunning = false;
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [folders.length]);
  
  // Update date and time every minute
  useEffect(() => {
    const updateDateTime = () => {
      const now = new Date();
      setCurrentDateTime({
        date: now,
        time: now
      });
    };
    
    // Update immediately
    updateDateTime();
    
    // Update every minute
    const interval = setInterval(updateDateTime, 60000);
    
    return () => clearInterval(interval);
  }, []);
  
  // Format date as "Sunday, 23 Nov."
  const formatDate = (date) => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['Jan.', 'Feb.', 'Mar.', 'Apr.', 'May', 'Jun.', 'Jul.', 'Aug.', 'Sep.', 'Oct.', 'Nov.', 'Dec.'];
    
    const dayName = days[date.getDay()];
    const day = date.getDate();
    const month = months[date.getMonth()];
    
    return `${dayName}, ${day} ${month}`;
  };
  
  // Format time as "5:45 pm"
  const formatTime = (date) => {
    let hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'pm' : 'am';
    
    hours = hours % 12;
    hours = hours ? hours : 12; // the hour '0' should be '12'
    
    const minutesStr = minutes < 10 ? `0${minutes}` : minutes;
    
    return `${hours}:${minutesStr} ${ampm}`;
  };

  // Handle download all folders
  const handleDownloadAll = async () => {
    // Download all images from all folders
    for (const folder of folders) {
      for (const image of folder.images) {
        try {
          // Fetch the image
          const response = await fetch(image.path);
          const blob = await response.blob();
          
          // Create a download link
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          
          // Extract filename from path
          const fileName = image.path.split('/').pop();
          // Create folder structure in filename
          link.download = `${folder.folderPath}/${fileName}`;
          
          // Trigger download
          document.body.appendChild(link);
          link.click();
          
          // Cleanup
          document.body.removeChild(link);
          window.URL.revokeObjectURL(url);
          
          // Small delay to prevent browser from blocking multiple downloads
          await new Promise(resolve => setTimeout(resolve, 100));
        } catch (error) {
          console.error(`Error downloading ${image.path}:`, error);
        }
      }
    }
  };
  
  // Calculate spacing between folders (in degrees)
  const angleStep = folders.length > 1 ? ARC_SPAN / folders.length : 0;
  
  // Create extended folder list for infinite loop effect
  // Add extra folders positioned before and after the visible arc
  // As folders move clockwise and exit the arc end, new ones enter from before the start
  // We need enough folders to cover at least one full arc span ahead and behind
  const extendedFolders = [
    ...folders.map((f, i) => ({ folder: f, set: -1, baseIndex: i })),
    ...folders.map((f, i) => ({ folder: f, set: 0, baseIndex: i })),
    ...folders.map((f, i) => ({ folder: f, set: 1, baseIndex: i }))
  ];

  return (
    <div className="folder-view">
      <div className="folder-arc-container">
        {/* Central headline/CTA area */}
        <div className="folder-view-center">
          {/* Decorative asterisk */}
          <div className="folder-view-asterisk" data-node-id="643:63">
            *
          </div>
          {/* Decorative line */}
          <div className="folder-view-line" data-node-id="643:62"></div>
          <div className="folder-view-title-section">
            <h1 className="folder-view-title">
              {hoveredFolder ? hoveredFolder.name.toUpperCase() : 'The Assets catalogue'}
            </h1>
            {hoveredFolder ? (
              <p className="folder-view-item-count">
                {hoveredFolder.images.length} {hoveredFolder.images.length === 1 ? 'item' : 'items'}
              </p>
            ) : (
              <div className="folder-view-date-time">
                <p className="folder-view-date">{formatDate(currentDateTime.date)}</p>
                <p className="folder-view-time">
                  {formatTime(currentDateTime.time)}
                </p>
              </div>
            )}
          </div>
          <p className="folder-view-description">
            A growing collection of AI-generated images in the product's visual language. Updated regularly and open for all designers to explore, get inspired, and use.
          </p>
          <button 
            className="download-all-button"
            onClick={handleDownloadAll}
          >
            download all folders
          </button>
        </div>
        
        {/* Folders arranged in arc with infinite animation */}
        <div className="folder-arc">
          {extendedFolders.map((item, index) => {
            const folder = item.folder;
            // Calculate initial angle for this folder
            // Position folders across multiple arc spans for seamless infinite loop
            const baseIndex = item.baseIndex;
            const setNumber = item.set;
            
            // Position sets: one before visible arc, one in visible arc, one after
            // This ensures seamless looping as folders move clockwise
            const initialAngle = START_ANGLE + (angleStep * baseIndex) + (ARC_SPAN * setNumber);
            
            const position = calculateArcPosition(initialAngle);
            
            return (
              <div
                key={`${folder.id}-set${setNumber}-${baseIndex}`}
                ref={(el) => {
                  if (el) {
                    folderCardsRef.current[`${folder.id}-set${setNumber}-${baseIndex}`] = el;
                  }
                }}
                className="folder-card folder-card-animated"
                data-initial-angle={initialAngle}
                style={{
                  // Initial transform
                  transform: `translate(${position.x}px, ${position.y}px) rotate(${position.rotation}deg)`
                }}
              >
                <div
                  className="folder-thumbnail"
                  onClick={() => onFolderClick(folder)}
                  onMouseEnter={() => setHoveredFolder(folder)}
                  onMouseLeave={() => setHoveredFolder(null)}
                >
                  {getThumbnail(folder) ? (
                    <img 
                      src={getThumbnail(folder)} 
                      alt={folder.name}
                      className="folder-thumbnail-image"
                    />
                  ) : (
                    <span className="folder-icon">📁</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default FolderView;
