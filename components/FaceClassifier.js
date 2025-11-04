'use client';

import { useState, useEffect, useRef } from 'react';
import { getFaceApiService } from '@/services/FaceApiService';
import { classifyFaces, formatProfiles } from '@/utils/faceClassifier';

export default function FaceClassifier() {
  const [urls, setUrls] = useState('');
  const [additionalUrls, setAdditionalUrls] = useState('');
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');

  const faceServiceRef = useRef(null);
  const profilesWithDescriptorsRef = useRef([]);

  useEffect(() => {
    // Initialize face detection service
    const initService = async () => {
      try {
        faceServiceRef.current = getFaceApiService();
        setProgress('Loading face detection models...');
        await faceServiceRef.current.initialize();
        setModelsLoaded(true);
        setProgress('Models loaded successfully!');
        setTimeout(() => setProgress(''), 2000);
      } catch (err) {
        setError('Failed to load models: ' + err.message);
      }
    };

    initService();
  }, []);

  const loadImage = (url) => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`Failed to load image: ${url}`));
      img.src = url;
    });
  };

  const processImages = async (urlList, isAdditional = false) => {
    if (!modelsLoaded) {
      setError('Models not loaded yet. Please wait...');
      return;
    }

    setLoading(true);
    setError('');
    setProgress('Processing images...');

    try {
      const imageResults = [];

      for (let i = 0; i < urlList.length; i++) {
        const url = urlList[i];
        setProgress(`Processing image ${i + 1} of ${urlList.length}...`);

        try {
          const img = await loadImage(url);
          const faces = await faceServiceRef.current.detectFaces(img);
          imageResults.push({ url, faces });
        } catch (err) {
          console.error(`Error processing ${url}:`, err);
          imageResults.push({ url, faces: [] });
        }
      }

      // Classify faces
      const existingProfiles = isAdditional ? profilesWithDescriptorsRef.current : [];
      const newProfiles = classifyFaces(
        imageResults,
        faceServiceRef.current.compareFaces.bind(faceServiceRef.current),
        existingProfiles
      );

      profilesWithDescriptorsRef.current = newProfiles;
      setProfiles(formatProfiles(newProfiles));
      setProgress('Classification complete!');

      if (isAdditional) {
        setAdditionalUrls('');
      } else {
        setUrls('');
      }

      setTimeout(() => setProgress(''), 2000);
    } catch (err) {
      setError('Error during classification: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleClassify = () => {
    const urlList = urls
      .split('\n')
      .map((url) => url.trim())
      .filter((url) => url.length > 0);

    if (urlList.length === 0) {
      setError('Please enter at least one image URL');
      return;
    }

    processImages(urlList, false);
  };

  const handleAddMore = () => {
    const urlList = additionalUrls
      .split('\n')
      .map((url) => url.trim())
      .filter((url) => url.length > 0);

    if (urlList.length === 0) {
      setError('Please enter at least one image URL');
      return;
    }

    processImages(urlList, true);
  };

  const handleReset = () => {
    setProfiles([]);
    profilesWithDescriptorsRef.current = [];
    setUrls('');
    setAdditionalUrls('');
    setError('');
    setProgress('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-lg shadow-xl p-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Face Classifier
          </h1>
          <p className="text-gray-600 mb-8">
            Upload image URLs to automatically classify and group faces
          </p>

          {!modelsLoaded && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <p className="text-blue-800">Loading face detection models...</p>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-red-800">{error}</p>
            </div>
          )}

          {progress && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
              <p className="text-green-800">{progress}</p>
            </div>
          )}

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Image URLs (one per line)
              </label>
              <textarea
                value={urls}
                onChange={(e) => setUrls(e.target.value)}
                placeholder="https://example.com/image1.jpg&#10;https://example.com/image2.jpg&#10;..."
                className="w-full h-40 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                disabled={loading || !modelsLoaded}
              />
            </div>

            <button
              onClick={handleClassify}
              disabled={loading || !modelsLoaded || !urls.trim()}
              className="w-full bg-indigo-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Processing...' : 'Classify Faces'}
            </button>

            {profiles.length > 0 && (
              <>
                <div className="border-t pt-6 mt-6">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold text-gray-800">
                      Classified Profiles
                    </h2>
                    <button
                      onClick={handleReset}
                      className="bg-red-500 text-white py-2 px-4 rounded-lg font-semibold hover:bg-red-600 transition-colors"
                    >
                      Reset
                    </button>
                  </div>

                  <div className="space-y-4 mb-8">
                    {profiles.map((profile, index) => (
                      <div
                        key={index}
                        className="bg-gray-50 rounded-lg p-4 border border-gray-200"
                      >
                        <h3 className="text-lg font-semibold text-gray-800 mb-3">
                          {profile.name} ({profile.images.length} images)
                        </h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                          {profile.images.map((imageUrl, imgIndex) => (
                            <div
                              key={imgIndex}
                              className="relative aspect-square rounded-lg overflow-hidden bg-gray-200 hover:scale-105 transition-transform"
                            >
                              <img
                                src={imageUrl}
                                alt={`${profile.name} - ${imgIndex + 1}`}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200"%3E%3Crect fill="%23ddd" width="200" height="200"/%3E%3Ctext fill="%23999" x="50%25" y="50%25" text-anchor="middle" dy=".3em"%3EError%3C/text%3E%3C/svg%3E';
                                }}
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t pt-6">
                  <h2 className="text-2xl font-bold text-gray-800 mb-4">
                    Add More Images
                  </h2>
                  <p className="text-gray-600 mb-4">
                    Add additional URLs to classify against existing profiles
                  </p>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Additional Image URLs (one per line)
                    </label>
                    <textarea
                      value={additionalUrls}
                      onChange={(e) => setAdditionalUrls(e.target.value)}
                      placeholder="https://example.com/new-image.jpg&#10;..."
                      className="w-full h-32 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                      disabled={loading}
                    />
                  </div>

                  <button
                    onClick={handleAddMore}
                    disabled={loading || !additionalUrls.trim()}
                    className="w-full mt-4 bg-green-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                  >
                    {loading ? 'Processing...' : 'Add and Classify'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
