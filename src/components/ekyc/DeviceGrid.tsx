'use client';

import { Device, CreditTier } from '@/types';

interface DeviceGridProps {
  devices: Device[];
  userTier: CreditTier;
  onDeviceSelect?: (device: Device) => void;
}

export default function DeviceGrid({ devices, userTier, onDeviceSelect }: DeviceGridProps) {
  const getCategoryStyle = (category: Device['category']) => {
    const styles = {
      flagship: { color: '#8B5CF6', bgColor: '#EDE9FE', label: 'Flagship' },
      premium: { color: '#3B82F6', bgColor: '#DBEAFE', label: 'Premium' },
      'mid-range': { color: '#10B981', bgColor: '#D1FAE5', label: 'Mid-Range' },
      budget: { color: '#F59E0B', bgColor: '#FEF3C7', label: 'Budget' },
    };
    return styles[category];
  };

  const formatPrice = (price: number) => {
    return `RM ${price.toLocaleString()}`;
  };

  // Group devices by category
  const groupedDevices = devices.reduce((acc, device) => {
    if (!acc[device.category]) {
      acc[device.category] = [];
    }
    acc[device.category].push(device);
    return acc;
  }, {} as Record<string, Device[]>);

  const categoryOrder: Device['category'][] = ['flagship', 'premium', 'mid-range', 'budget'];

  return (
    <div className="space-y-8">
      {categoryOrder.map((category) => {
        const categoryDevices = groupedDevices[category];
        if (!categoryDevices || categoryDevices.length === 0) return null;

        const style = getCategoryStyle(category);
        const isEligible = categoryDevices[0].minCreditTier >= userTier.tier;

        return (
          <div key={category} className="space-y-4">
            {/* Category Header */}
            <div className="flex items-center gap-3">
              <span
                className="px-4 py-1.5 rounded-full text-sm font-bold uppercase tracking-wide"
                style={{ backgroundColor: style.bgColor, color: style.color }}
              >
                {style.label}
              </span>
              {isEligible ? (
                <span className="text-xs text-green-600 font-semibold flex items-center gap-1">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  ELIGIBLE
                </span>
              ) : (
                <span className="text-xs text-gray-400 flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m0 0v2m0-2h2m-2 0H10" />
                  </svg>
                  Not eligible
                </span>
              )}
            </div>

            {/* Device Cards - Yes.my Style */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {categoryDevices.map((device) => (
                <div
                  key={device.id}
                  onClick={() => isEligible && onDeviceSelect?.(device)}
                  className={`
                    relative bg-white rounded-[15px] overflow-hidden
                    shadow-[0_0_15px_0_rgba(0,0,0,0.1)]
                    transition-all duration-300 ease-out
                    ${isEligible
                      ? 'cursor-pointer hover:-translate-y-1.5 hover:shadow-[0_8px_30px_0_rgba(0,0,0,0.15)]'
                      : 'opacity-50 grayscale cursor-not-allowed'
                    }
                  `}
                >
                  {/* Eligible Badge */}
                  {isEligible && (
                    <div
                      className="absolute top-3 right-3 z-10 px-2 py-1 rounded-full text-[10px] font-bold uppercase"
                      style={{ backgroundColor: '#FF0084', color: 'white' }}
                    >
                      Eligible
                    </div>
                  )}

                  {/* Device Image Area */}
                  <div className="aspect-square bg-gradient-to-b from-gray-50 to-gray-100 p-4 flex items-center justify-center">
                    <div className="relative w-20 h-28 transform hover:scale-105 transition-transform duration-300">
                      {/* Phone Frame */}
                      <div className="absolute inset-0 bg-gradient-to-b from-gray-700 to-gray-900 rounded-2xl shadow-xl">
                        {/* Screen */}
                        <div className="absolute inset-1 bg-gradient-to-br from-blue-400 via-purple-500 to-pink-500 rounded-xl overflow-hidden">
                          {/* Notch */}
                          <div className="absolute top-1 left-1/2 -translate-x-1/2 w-8 h-2 bg-black rounded-full" />
                          {/* Screen Content */}
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-white text-[8px] font-bold opacity-50">{device.brand}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Device Info */}
                  <div className="p-4 space-y-2">
                    <p className="text-xs text-gray-400 uppercase tracking-wide">{device.brand}</p>
                    <h3 className="font-bold text-[#1A1E47] text-sm leading-tight line-clamp-2 min-h-[2.5rem]">
                      {device.name}
                    </h3>
                    <div className="flex items-center justify-between pt-1">
                      <p className="text-[#FF0084] font-bold text-lg">
                        {formatPrice(device.price)}
                      </p>
                    </div>
                    <p className="text-[10px] text-gray-400">
                      {device.specs.storage} • {device.specs.ram}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
