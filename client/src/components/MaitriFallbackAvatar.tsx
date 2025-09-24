import { useMaitri } from "../lib/stores/useMaitri";

export default function MaitriFallbackAvatar() {
  const { emotion, rotation } = useMaitri();

  // Get the appropriate avatar image based on emotion
  const getAvatarImage = () => {
    switch (emotion) {
      case "happy":
        return "/avatars/maitri_happy.png";
      case "sad":
        return "/avatars/maitri_sad.png";
      case "neutral":
      default:
        return "/avatars/maitri_neutral.png";
    }
  };

  return (
    <div className="flex items-center justify-center h-full w-full">
      <div className="relative">
        {/* Main avatar container */}
        <div 
          className="relative transition-transform duration-500 ease-in-out maitri-float"
          style={{
            transform: `rotate(${rotation}deg)`,
          }}
        >
          {/* Robot body */}
          <div className="flex flex-col items-center">
            {/* Antenna */}
            <div className="w-1 h-8 bg-blue-400 mb-2 relative">
              <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-3 h-3 bg-green-400 rounded-full maitri-glow"></div>
            </div>
            
            {/* Head with face */}
            <div className="relative mb-4">
              <div className="w-32 h-32 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full border-4 border-blue-400 shadow-lg relative overflow-hidden">
                <img 
                  src={getAvatarImage()} 
                  alt={`MAITRI ${emotion} face`}
                  className="w-full h-full object-cover"
                />
              </div>
              {/* Glowing ring */}
              <div className="absolute inset-0 rounded-full border-2 border-cyan-400 opacity-30 animate-pulse"></div>
            </div>
            
            {/* Body */}
            <div className="w-20 h-24 bg-gray-600 rounded-lg mb-2 shadow-md"></div>
            
            {/* Arms */}
            <div className="flex justify-between w-32 mb-2">
              <div className="w-3 h-16 bg-gray-600 rounded-full"></div>
              <div className="w-3 h-16 bg-gray-600 rounded-full"></div>
            </div>
            
            {/* Legs */}
            <div className="flex justify-center gap-2">
              <div className="w-4 h-20 bg-gray-600 rounded-full"></div>
              <div className="w-4 h-20 bg-gray-600 rounded-full"></div>
            </div>
          </div>
        </div>
        
        {/* Status indicator */}
        <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 text-center">
          <div className="text-white text-sm bg-black/50 rounded-lg px-3 py-1">
            {emotion.charAt(0).toUpperCase() + emotion.slice(1)} • {rotation}°
          </div>
        </div>
      </div>
    </div>
  );
}