
import React, { useState, useCallback } from 'react';
import ImageUploader from './components/ImageUploader';
import { generateClothingSwapImage } from './services/geminiService';
import { LoadingIcon, SparklesIcon, ErrorIcon } from './components/Icons';

const App: React.FC = () => {
  const [personImage, setPersonImage] = useState<string | null>(null);
  const [clothingImage, setClothingImage] = useState<string | null>(null);
  const [generatedImages, setGeneratedImages] = useState<string[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handlePersonImageUpload = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      setPersonImage(reader.result as string);
    };
    reader.readAsDataURL(file);
    setGeneratedImages(null);
    setError(null);
  };
  
  const handleClothingImageUpload = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      setClothingImage(reader.result as string);
    };
    reader.readAsDataURL(file);
    setGeneratedImages(null);
    setError(null);
  };

  const handleGenerate = useCallback(async () => {
    if (!personImage || !clothingImage) return;

    setIsLoading(true);
    setError(null);
    setGeneratedImages(null);

    try {
      const newImages = await generateClothingSwapImage(personImage, clothingImage);
      setGeneratedImages(newImages);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : '生成圖片時發生未知錯誤');
    } finally {
      setIsLoading(false);
    }
  }, [personImage, clothingImage]);

  const canGenerate = Boolean(personImage && clothingImage);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
            AI 換裝工作室
          </h1>
          <p className="mt-2 text-lg text-gray-400">
            上傳人物照和服裝照，讓 AI 為您合成新造型！
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Column 1: Person Uploader */}
          <div className="flex flex-col gap-4 p-6 bg-gray-800 rounded-2xl shadow-lg border border-gray-700">
            <h2 className="text-2xl font-bold text-center text-purple-300">1. 上傳人物</h2>
            <ImageUploader onImageUpload={handlePersonImageUpload} image={personImage} />
          </div>

          {/* Column 2: Clothing Uploader */}
          <div className="flex flex-col gap-4 p-6 bg-gray-800 rounded-2xl shadow-lg border border-gray-700">
            <h2 className="text-2xl font-bold text-center text-purple-300">2. 上傳服裝</h2>
            <ImageUploader onImageUpload={handleClothingImageUpload} image={clothingImage} />
          </div>

          {/* Column 3: Generator & Result */}
          <div className="flex flex-col gap-4 p-6 bg-gray-800 rounded-2xl shadow-lg border border-gray-700">
            <h2 className="text-2xl font-bold text-center text-purple-300">3. 生成結果</h2>
            <div className="flex-grow flex flex-col items-center justify-center bg-gray-900/50 rounded-lg p-4 border-2 border-dashed border-gray-600 min-h-[300px]">
              {isLoading && (
                <div className="text-center">
                  <LoadingIcon className="w-16 h-16 mx-auto" />
                  <p className="mt-4 text-lg font-medium animate-pulse">魔法正在發生... 請稍候</p>
                </div>
              )}
              {error && !isLoading && (
                <div className="text-center text-red-400">
                  <ErrorIcon className="w-16 h-16 mx-auto" />
                  <p className="mt-4 text-lg font-semibold">發生錯誤</p>
                  <p className="text-sm">{error}</p>
                </div>
              )}
              {generatedImages && !isLoading && (
                <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {generatedImages.map((image, index) => (
                    <div key={index} className="flex flex-col items-center gap-2">
                      <img src={image} alt={`Generated view ${index + 1}`} className="w-full h-auto object-contain rounded-lg shadow-2xl" />
                      <span className="font-semibold text-gray-300">{index === 0 ? '正面效果' : '背面效果'}</span>
                    </div>
                  ))}
                </div>
              )}
              {!isLoading && !error && !generatedImages && (
                <div className="text-center text-gray-500">
                   <SparklesIcon className="w-16 h-16 mx-auto" />
                  <p className="mt-4 text-lg">您的新圖片將會顯示在這裡</p>
                </div>
              )}
            </div>
            <button
              onClick={handleGenerate}
              disabled={!canGenerate || isLoading}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold py-3 px-4 rounded-lg shadow-lg hover:from-purple-600 hover:to-pink-600 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {isLoading ? (
                <>
                  <LoadingIcon className="w-5 h-5"/>
                  生成中...
                </>
              ) : (
                <>
                  <SparklesIcon className="w-5 h-5"/>
                  開始生成
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
