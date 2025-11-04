# Face Classifier - Next.js Image Classification App

A powerful Next.js application that automatically classifies and groups photos by detecting and matching faces using AI. Built with Face-API.js for accurate face detection and recognition.

## Features

- **Automatic Face Detection**: Detects faces in images from URLs
- **Intelligent Grouping**: Automatically groups similar faces into person profiles
- **Multi-Person Support**: Handles images with multiple people, adding them to all matching profiles
- **Uncategorized Handling**: Images without faces are grouped separately
- **Incremental Classification**: Add more images later that will be classified against existing profiles
- **Modular Architecture**: Face detection service is abstracted for easy replacement with other models

## How It Works

### Classification Logic

1. **Single Person Photos**: If there's a single person in the photo, the system identifies all similar faces and groups them under a profile (Person 1, Person 2, etc.)

2. **Multiple People Photos**: If there are multiple people in the photo, the system identifies each face and adds the photo to all matching person profiles

3. **No Faces Found**: Images without detectable faces are added to an "Uncategorized" profile

### Adding Additional URLs

After initial classification, you can add more image URLs. These will:
- Be compared against all existing face profiles
- Automatically added to matching profiles
- Create new profiles if no matches are found

## Technology Stack

- **Next.js 15+**: React framework with App Router
- **Face-API.js**: Face detection and recognition library
- **TailwindCSS**: Utility-first CSS framework
- **JavaScript**: ES6+ JavaScript

## Project Structure

```
.
├── app/
│   ├── page.js              # Main page component
│   ├── layout.js            # Root layout with metadata
│   └── globals.css          # Global styles
├── components/
│   └── FaceClassifier.js    # Main face classifier component
├── services/
│   ├── FaceDetectionService.js  # Abstract face detection interface
│   └── FaceApiService.js        # Face-API.js implementation
├── utils/
│   └── faceClassifier.js    # Classification logic utilities
└── public/
    └── models/              # Face-API.js model files
```

## Getting Started

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd <project-directory>
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

### Usage

1. **Initial Classification**:
   - Enter image URLs (one per line) in the first text area
   - Click "Classify Faces" to process the images
   - Wait for the models to load and process (first time may take a few seconds)

2. **View Results**:
   - Classified profiles will appear below, showing person names and their images
   - Each profile displays the number of images and thumbnails

3. **Add More Images**:
   - Use the "Add More Images" section to add additional URLs
   - Click "Add and Classify" to process against existing profiles
   - New matches will be added to existing profiles, or new profiles created

4. **Reset**:
   - Click the "Reset" button to clear all profiles and start fresh

## Architecture

### Face Detection Service

The application uses an abstracted face detection service pattern, making it easy to swap out the underlying face detection model:

```javascript
// services/FaceDetectionService.js - Abstract interface
export class FaceDetectionService {
  async initialize() { }
  async detectFaces(image) { }
  compareFaces(descriptor1, descriptor2) { }
  isLoaded() { }
}

// services/FaceApiService.js - Face-API.js implementation
export class FaceApiService extends FaceDetectionService {
  // Implementation using face-api.js
}
```

To replace with a different face detection model:
1. Create a new service class extending `FaceDetectionService`
2. Implement all required methods
3. Update the import in `FaceClassifier.js`

### Classification Algorithm

The classification uses Euclidean distance to compare face descriptors:
- Threshold: 0.6 (configurable in `utils/faceClassifier.js`)
- Lower distance = more similar faces
- Each profile stores descriptors for all matched faces

## Configuration

### Face Match Threshold

Adjust the similarity threshold in `utils/faceClassifier.js`:

```javascript
const FACE_MATCH_THRESHOLD = 0.6; // Lower = more strict matching
```

### Models

The app uses three Face-API.js models:
- SSD MobileNet v1: Face detection
- Face Landmark 68: Facial landmark detection
- Face Recognition: Face descriptor extraction

Models are loaded from `/public/models/` and initialized on app start.

## CORS Considerations

The application loads images from external URLs. For images to be processed:
- Images must be served with CORS headers allowing cross-origin access
- Or use a proxy server to fetch images
- Or host images on the same domain

## Building for Production

```bash
npm run build
npm start
```

## Development

### Adding New Features

The modular architecture makes it easy to extend:
- Add new face detection models by implementing `FaceDetectionService`
- Modify classification logic in `utils/faceClassifier.js`
- Enhance UI in `components/FaceClassifier.js`

### Testing

To test the application:
1. Use publicly accessible image URLs
2. Try images with single faces, multiple faces, and no faces
3. Test the "Add More Images" functionality
4. Verify profiles are created and matched correctly

## Troubleshooting

**Models not loading?**
- Check that all model files are present in `/public/models/`
- Verify network connection
- Check browser console for errors

**Images not loading?**
- Ensure image URLs are publicly accessible
- Check CORS headers on image server
- Verify URLs are correct and images exist

**Faces not detected?**
- Ensure images contain clear, front-facing faces
- Try images with better lighting and resolution
- Check face size is not too small in the image

## License

MIT

## Credits

- Built with [Next.js](https://nextjs.org/)
- Face detection powered by [Face-API.js](https://github.com/justadudewhohacks/face-api.js)
- Styled with [Tailwind CSS](https://tailwindcss.com/)
