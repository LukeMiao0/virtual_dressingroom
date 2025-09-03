
import React, { useRef, ChangeEvent } from 'react';
import { UploadIcon } from './Icons';

interface ImageUploaderProps {
  onImageUpload: (file: File) => void;
  image: string | null;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload, image }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onImageUpload(e.target.files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        onImageUpload(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };


  const handleClick = () => {
    inputRef.current?.click();
  };

  return (
    <div className="w-full flex-grow">
      <input
        type="file"
        ref={inputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
      />
      <div
        onClick={handleClick}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        className="w-full h-full cursor-pointer bg-gray-900/50 rounded-lg border-2 border-dashed border-gray-600 hover:border-purple-400 transition-colors duration-300 flex items-center justify-center p-4"
      >
        {image ? (
          <img src={image} alt="Uploaded preview" className="max-w-full max-h-full object-contain rounded-md" />
        ) : (
          <div className="text-center text-gray-500">
            <UploadIcon className="w-12 h-12 mx-auto" />
            <p className="mt-2 font-semibold">點擊或拖曳圖片到此處</p>
            <p className="text-xs">PNG, JPG, WEBP</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageUploader;
