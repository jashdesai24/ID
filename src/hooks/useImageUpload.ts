import { useState, useCallback } from 'react';
import heic2any from 'heic2any';

export interface UseImageUploadReturn {
  imageElement: HTMLImageElement | null;
  imageUrl: string | null;
  pan: { x: number; y: number };
  zoom: number;
  filter: 'normal' | 'pop' | 'pixel' | 'duotone';
  isLoading: boolean;
  error: string | null;
  handleFileUpload: (file: File) => Promise<void>;
  setPan: React.Dispatch<React.SetStateAction<{ x: number; y: number }>>;
  setZoom: React.Dispatch<React.SetStateAction<number>>;
  setFilter: (filter: 'normal' | 'pop' | 'pixel' | 'duotone') => void;
  resetTransform: () => void;
  clearImage: () => void;
}

export function useImageUpload(): UseImageUploadReturn {
  const [imageElement, setImageElement] = useState<HTMLImageElement | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState<number>(1);
  const [filter, setFilter] = useState<'normal' | 'pop' | 'pixel' | 'duotone'>('normal');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const resetTransform = useCallback(() => {
    setPan({ x: 0, y: 0 });
    setZoom(1);
  }, []);

  const clearImage = useCallback(() => {
    setImageElement(null);
    setImageUrl(null);
    resetTransform();
  }, [resetTransform]);

  const handleFileUpload = useCallback(async (file: File) => {
    setIsLoading(true);
    setError(null);
    try {
      let processableFile: Blob = file;

      const fileNameLower = file.name.toLowerCase();
      if (fileNameLower.endsWith('.heic') || fileNameLower.endsWith('.heif') || file.type === 'image/heic') {
        const converted = await heic2any({
          blob: file,
          toType: 'image/png',
          quality: 0.9,
        });
        processableFile = Array.isArray(converted) ? converted[0] : converted;
      }

      const objectUrl = URL.createObjectURL(processableFile);
      const img = new Image();
      img.crossOrigin = 'anonymous';

      img.onload = () => {
        setImageElement(img);
        setImageUrl(objectUrl);
        resetTransform();
        setIsLoading(false);
      };

      img.onerror = () => {
        setError('Failed to load uploaded photo. Please try another JPG or PNG file.');
        setIsLoading(false);
      };

      img.src = objectUrl;
    } catch (err) {
      console.error('Image upload error:', err);
      setError('Error processing photo. Please select a valid JPG, PNG, or WEBP photo.');
      setIsLoading(false);
    }
  }, [resetTransform]);

  return {
    imageElement,
    imageUrl,
    pan,
    zoom,
    filter,
    isLoading,
    error,
    handleFileUpload,
    setPan,
    setZoom,
    setFilter,
    resetTransform,
    clearImage,
  };
}
