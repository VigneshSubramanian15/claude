/**
 * Abstract Face Detection Service Interface
 * This interface defines the contract for any face detection implementation.
 * You can easily swap out the underlying face detection model by implementing this interface.
 */
export class FaceDetectionService {
  /**
   * Initialize the face detection model
   * @returns {Promise<void>}
   */
  async initialize() {
    throw new Error('initialize() must be implemented');
  }

  /**
   * Detect faces in an image
   * @param {HTMLImageElement|HTMLCanvasElement} image - The image to detect faces in
   * @returns {Promise<Array>} Array of face detections with descriptors
   */
  async detectFaces(image) {
    throw new Error('detectFaces() must be implemented');
  }

  /**
   * Compare two face descriptors and return similarity score
   * @param {Array} descriptor1 - First face descriptor
   * @param {Array} descriptor2 - Second face descriptor
   * @returns {number} Distance between descriptors (lower = more similar)
   */
  compareFaces(descriptor1, descriptor2) {
    throw new Error('compareFaces() must be implemented');
  }

  /**
   * Check if the model is loaded
   * @returns {boolean}
   */
  isLoaded() {
    throw new Error('isLoaded() must be implemented');
  }
}
