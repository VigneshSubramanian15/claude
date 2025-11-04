import * as faceapi from 'face-api.js';
import { FaceDetectionService } from './FaceDetectionService';

/**
 * Face-API.js implementation of FaceDetectionService
 * This service uses face-api.js for face detection and recognition
 */
export class FaceApiService extends FaceDetectionService {
  constructor() {
    super();
    this.modelsLoaded = false;
    this.modelPath = '/models';
  }

  /**
   * Initialize face-api.js models
   * Loads SSD MobileNet, Face Landmark, and Face Recognition models
   */
  async initialize() {
    if (this.modelsLoaded) {
      return;
    }

    try {
      // Load models from public directory
      await Promise.all([
        faceapi.nets.ssdMobilenetv1.loadFromUri(this.modelPath),
        faceapi.nets.faceLandmark68Net.loadFromUri(this.modelPath),
        faceapi.nets.faceRecognitionNet.loadFromUri(this.modelPath),
      ]);

      this.modelsLoaded = true;
      console.log('Face-API.js models loaded successfully');
    } catch (error) {
      console.error('Error loading face-api.js models:', error);
      throw new Error('Failed to load face detection models');
    }
  }

  /**
   * Detect faces in an image and return descriptors
   * @param {HTMLImageElement|HTMLCanvasElement} image
   * @returns {Promise<Array>} Array of detections with descriptors
   */
  async detectFaces(image) {
    if (!this.modelsLoaded) {
      throw new Error('Models not loaded. Call initialize() first.');
    }

    try {
      // Detect all faces with landmarks and descriptors
      const detections = await faceapi
        .detectAllFaces(image)
        .withFaceLandmarks()
        .withFaceDescriptors();

      return detections.map((detection) => ({
        descriptor: Array.from(detection.descriptor),
        box: detection.detection.box,
        score: detection.detection.score,
      }));
    } catch (error) {
      console.error('Error detecting faces:', error);
      return [];
    }
  }

  /**
   * Compare two face descriptors using Euclidean distance
   * @param {Array} descriptor1
   * @param {Array} descriptor2
   * @returns {number} Distance (0-1, lower is more similar)
   */
  compareFaces(descriptor1, descriptor2) {
    if (!descriptor1 || !descriptor2) {
      return 1;
    }

    // Convert arrays to Float32Array for face-api.js
    const desc1 = new Float32Array(descriptor1);
    const desc2 = new Float32Array(descriptor2);

    // Calculate Euclidean distance
    return faceapi.euclideanDistance(desc1, desc2);
  }

  /**
   * Check if models are loaded
   * @returns {boolean}
   */
  isLoaded() {
    return this.modelsLoaded;
  }
}

// Export singleton instance
let faceApiServiceInstance = null;

export function getFaceApiService() {
  if (!faceApiServiceInstance) {
    faceApiServiceInstance = new FaceApiService();
  }
  return faceApiServiceInstance;
}
