/**
 * Face Classification Utility
 * Handles grouping faces into profiles based on similarity
 */

// Threshold for face matching (lower = more strict)
const FACE_MATCH_THRESHOLD = 0.6;

/**
 * Classify faces into profiles
 * @param {Array} imageResults - Array of {url, faces: [{descriptor, box}]}
 * @param {Function} compareFaces - Function to compare two face descriptors
 * @param {Array} existingProfiles - Existing profiles to match against
 * @returns {Array} Array of profiles {name, images: []}
 */
export function classifyFaces(imageResults, compareFaces, existingProfiles = []) {
  const profiles = [...existingProfiles];
  const uncategorized = [];

  imageResults.forEach((imageResult) => {
    const { url, faces } = imageResult;

    if (!faces || faces.length === 0) {
      // No faces found - add to uncategorized
      uncategorized.push(url);
      return;
    }

    // For each face in the image
    faces.forEach((face) => {
      const matchedProfile = findMatchingProfile(face, profiles, compareFaces);

      if (matchedProfile) {
        // Add image to matched profile if not already there
        if (!matchedProfile.images.includes(url)) {
          matchedProfile.images.push(url);
        }
        // Store face descriptor for future matching
        matchedProfile.descriptors.push(face.descriptor);
      } else {
        // No match found - create new profile
        const newProfileNumber = profiles.length + 1;
        const newProfile = {
          name: `Person ${newProfileNumber}`,
          images: [url],
          descriptors: [face.descriptor],
        };
        profiles.push(newProfile);
      }
    });
  });

  // Add uncategorized profile if there are any uncategorized images
  if (uncategorized.length > 0) {
    const uncategorizedProfile = profiles.find((p) => p.name === 'Uncategorized');
    if (uncategorizedProfile) {
      uncategorized.forEach((url) => {
        if (!uncategorizedProfile.images.includes(url)) {
          uncategorizedProfile.images.push(url);
        }
      });
    } else {
      profiles.push({
        name: 'Uncategorized',
        images: uncategorized,
        descriptors: [],
      });
    }
  }

  return profiles;
}

/**
 * Find a matching profile for a face
 * @param {Object} face - Face with descriptor
 * @param {Array} profiles - Existing profiles
 * @param {Function} compareFaces - Function to compare descriptors
 * @returns {Object|null} Matched profile or null
 */
function findMatchingProfile(face, profiles, compareFaces) {
  let bestMatch = null;
  let bestDistance = FACE_MATCH_THRESHOLD;

  for (const profile of profiles) {
    if (profile.name === 'Uncategorized' || !profile.descriptors) {
      continue;
    }

    // Compare against all descriptors in the profile
    for (const descriptor of profile.descriptors) {
      const distance = compareFaces(face.descriptor, descriptor);

      if (distance < bestDistance) {
        bestDistance = distance;
        bestMatch = profile;
      }
    }
  }

  return bestMatch;
}

/**
 * Format profiles for output (remove descriptors)
 * @param {Array} profiles
 * @returns {Array} Formatted profiles with name and images only
 */
export function formatProfiles(profiles) {
  return profiles.map((profile) => ({
    name: profile.name,
    images: profile.images,
  }));
}
