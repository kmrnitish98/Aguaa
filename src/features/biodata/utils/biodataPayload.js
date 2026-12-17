/**
 * Payload mappers between API biodata records and form/hook state.
 */

const trimIfString = (val) => (typeof val === 'string' ? val.trim() : val);

const cleanSection = (section = {}) => {
  const out = {};
  for (const [k, v] of Object.entries(section)) {
    out[k] = trimIfString(v);
  }
  return out;
};

/**
 * Normalize an array of images for initial EditBiodataPage hydration.
 * @param {object} data — biodata API record
 * @returns {{ images: Array<object>, coverId: string | null }}
 */
export const mapBiodataPhotos = (data) => {
  if (Array.isArray(data?.photos) && data.photos.length > 0) {
    const mapped = data.photos.map((p, i) => ({
      id: p.publicId || String(i),
      url: p.url,
      publicId: p.publicId,
      preview: p.url,
    }));
    return {
      images: mapped,
      coverId: data.photoPublicId || mapped[0].id,
    };
  }
  if (data?.photoURL) {
    return {
      images: [{
        id: data.photoPublicId || '0',
        url: data.photoURL,
        publicId: data.photoPublicId,
        preview: data.photoURL,
      }],
      coverId: data.photoPublicId || '0',
    };
  }
  return { images: [], coverId: null };
};

/**
 * Map API biodata record into the structured state consumed by `useBiodataForm`.
 * @param {object} data
 */
export const mapBiodataToFormState = (data = {}) => {
  const { images, coverId } = mapBiodataPhotos(data);
  return {
    formValues: {
      personalInfo: data.personalInfo || {},
      educationInfo: data.educationInfo || {},
      familyInfo: data.familyInfo || {},
      preferences: data.preferences || {},
    },
    languagesKnown: data.personalInfo?.languagesKnown || [],
    careerDescription: data.educationInfo?.careerDescription || '',
    siblings: data.familyInfo?.siblings || [],
    brothersCount: data.familyInfo?.brothersCount || 0,
    sistersCount: data.familyInfo?.sistersCount || 0,
    marriedSiblings: data.familyInfo?.marriedSiblings || 0,
    familyValues: data.familyInfo?.familyValues || [],
    familyDescription: data.familyInfo?.familyDescription || '',
    aboutMe: data.preferences?.aboutMe || '',
    partnerExpectations: data.preferences?.partnerExpectations || '',
    hobbies: data.preferences?.hobbies || [],
    preferredEducation: data.preferences?.preferredEducation || [],
    preferredProfession: data.preferences?.preferredProfession || [],
    preferredCity: data.preferences?.preferredCity || [],
    isPublic: Boolean(data.isPublic),
    templateId: data.templateId || '',
    images,
    coverId,
  };
};

/**
 * Assemble a validated, clean API payload from form + auxiliary state + uploaded photos.
 */
export const buildBiodataPayload = ({
  formData,
  extra,
  finalPhotos,
  coverId,
  isPublic,
  templateId,
}) => {
  const coverPhoto = finalPhotos.find((p) => p.id === coverId) || finalPhotos[0];
  const photoURL = coverPhoto?.url || '';
  const photoPublicId = coverPhoto?.publicId || '';

  return {
    personalInfo: {
      ...cleanSection(formData.personalInfo),
      languagesKnown: extra.languagesKnown,
    },
    educationInfo: {
      ...cleanSection(formData.educationInfo),
      careerDescription: trimIfString(extra.careerDescription),
    },
    familyInfo: {
      ...cleanSection(formData.familyInfo),
      siblings: extra.siblings,
      brothersCount: extra.brothersCount,
      sistersCount: extra.sistersCount,
      marriedSiblings: extra.marriedSiblings,
      familyValues: extra.familyValues,
      familyDescription: trimIfString(extra.familyDescription),
    },
    preferences: {
      ...cleanSection(formData.preferences),
      aboutMe: trimIfString(extra.aboutMe),
      partnerExpectations: trimIfString(extra.partnerExpectations),
      hobbies: extra.hobbies,
      preferredEducation: extra.preferredEducation,
      preferredProfession: extra.preferredProfession,
      preferredCity: extra.preferredCity,
    },
    photoURL,
    photoPublicId,
    ...(templateId ? { templateId } : {}),
    photos: finalPhotos.map((p) => ({ url: p.url, publicId: p.publicId })),
    isPublic: Boolean(isPublic),
  };
};
