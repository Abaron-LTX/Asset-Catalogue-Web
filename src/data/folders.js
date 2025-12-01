// Dynamically import all images from the images folder
const imageModules = import.meta.glob('/src/images/**/*.{png,jpg,jpeg}', { eager: true });

// Helper function to get images for a specific folder
function getImagesForFolder(folderName) {
  const folderPath = `/src/images/${folderName}/`;
  const images = [];
  
  // Get all images in this folder
  Object.keys(imageModules).forEach((path) => {
    if (path.startsWith(folderPath)) {
      const imagePath = imageModules[path].default || imageModules[path];
      const fileName = path.split('/').pop();
      images.push({
        id: fileName.replace(/\.[^/.]+$/, ''), // filename without extension
        path: imagePath
      });
    }
  });
  
  // Sort to ensure consistent ordering (first image will be thumbnail)
  return images.sort((a, b) => a.id.localeCompare(b.id));
}

// Map your existing folder structure to the actual image folders
export const folders = [
  {
    id: 'folder1',
    name: 'Solar Edit',
    folderPath: '001- Solar Edit',
    images: getImagesForFolder('001- Solar Edit')
  },
  {
    id: 'folder2',
    name: 'All Lights Red',
    folderPath: '002- All Lights Red',
    images: getImagesForFolder('002- All Lights Red')
  },
  {
    id: 'folder3',
    name: 'Shy Teens Club',
    folderPath: '003- Shy Teens Club',
    images: getImagesForFolder('003- Shy Teens Club')
  },
  {
    id: 'folder4',
    name: 'Small Town Roads',
    folderPath: '004- Small Town Roads',
    images: getImagesForFolder('004- Small Town Roads')
  },
  {
    id: 'folder5',
    name: 'Sunday Soda',
    folderPath: '005- Sunday Soda',
    images: getImagesForFolder('005- Sunday Soda')
  },
  {
    id: 'folder6',
    name: 'Mile by Mile',
    folderPath: '006- Mile by Mile',
    images: getImagesForFolder('006- Mile by Mile')
  },
  {
    id: 'folder7',
    name: 'High End',
    folderPath: '007- High End',
    images: getImagesForFolder('007- High End')
  },
  {
    id: 'folder8',
    name: 'Nature Mode',
    folderPath: '008- Nature Mode',
    images: getImagesForFolder('008- Nature Mode')
  },
  {
    id: 'folder9',
    name: 'Game Time',
    folderPath: '009- Game Time',
    images: getImagesForFolder('009- Game Time')
  },
  {
    id: 'folder10',
    name: 'Long Way Home',
    folderPath: '010- Long Way Home',
    images: getImagesForFolder('010- Long Way Home')
  },
  {
    id: 'folder11',
    name: 'Room to Talk',
    folderPath: '011- Room to Talk',
    images: getImagesForFolder('011- Room to Talk')
  },
  {
    id: 'folder12',
    name: 'Field Blues',
    folderPath: '012- Field Blues',
    images: getImagesForFolder('012- Field Blues')
  },
  {
    id: 'folder13',
    name: 'Daydream Valley',
    folderPath: '013- Daydream Valley',
    images: getImagesForFolder('013- Daydream Valley')
  },
  {
    id: 'folder14',
    name: 'Take a Seat',
    folderPath: '014- Take a Seat',
    images: getImagesForFolder('014- Take a Seat')
  }
];

// Helper function to get thumbnail (first image) for a folder
export function getThumbnail(folder) {
  return folder.images.length > 0 ? folder.images[0].path : null;
}
