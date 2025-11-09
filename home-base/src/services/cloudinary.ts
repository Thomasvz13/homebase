import { Platform } from 'react-native';

export const uploadToCloudinary = async (uri: string, type: 'profile' | 'family'): Promise<string> => {
  const cloudName = process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !uploadPreset) {
    throw new Error('Cloudinary configuration missing');
  }

  const formData = new FormData();
  const fileExtension = uri.split('.').pop() || 'jpg';
  const fileName = `${Date.now()}.${fileExtension}`;

  if (Platform.OS === 'web') {
    const response = await fetch(uri);
    const blob = await response.blob();
    formData.append('file', blob, fileName);
  } else {
    formData.append('file', {
      uri,
      type: `image/${fileExtension}`,
      name: fileName,
    } as any);
  }

  formData.append('upload_preset', uploadPreset);
  formData.append('folder', type === 'profile' ? 'home-base/profiles' : 'home-base/families');

  try {
    const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
      method: 'POST',
      body: formData,
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error?.message || 'Upload failed');
    }
    
    return data.secure_url;
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    throw new Error('Failed to upload image');
  }
};
