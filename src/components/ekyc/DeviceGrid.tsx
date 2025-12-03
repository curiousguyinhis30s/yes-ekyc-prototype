'use client';

import { Device, CreditTier } from '@/types';
import Card from '@/components/ui/Card';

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
    <div className="space-y-6">
      {categoryOrder.map((category) => {
        const categoryDevices = groupedDevices[category];
        if (!categoryDevices || categoryDevices.length === 0) return null;

        const style = getCategoryStyle(category);
        const isEligible = categoryDevices[0].minCreditTier >= userTier.tier;

        return (
          <div key={category} className="space-y-3">
            <div className="flex items-center gap-2">
              <span
                className="px-3 py-1 rounded-full text-sm font-semibold"
                style={{ backgroundColor: style.bgColor, color: style.color }}
              >
                {style.label}
              </span>
              {!isEligible && (
                <span className="text-xs text-gray-400 flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m0 0v2m0-2h2m-2 0H10m5-6a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  Not eligible
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              {categoryDevices.map((device) => (
                <Card
                  key={device.id}
                  variant="outlined"
                  padding="sm"
                  className={`cursor-pointer transform transition-all duration-200 ${
                    isEligible
                      ? 'hover:scale-[1.02] hover:border-[#FF0084]'
                      : 'opacity-50 grayscale cursor-not-allowed'
                  }`}
                  onClick={() => isEligible && onDeviceSelect?.(device)}
                >
                  <div className="aspect-square bg-gray-50 rounded-xl mb-3 flex items-center justify-center overflow-hidden">
                    <div className="w-full h-full flex items-center justify-center p-4">
                      <div className="w-16 h-24 bg-gradient-to-b from-gray-200 to-gray-300 rounded-xl shadow-inner flex items-center justify-center">
                        <div className="w-12 h-20 bg-gradient-to-b from-gray-800 to-gray-900 rounded-lg flex items-center justify-center">
                          <div className="w-10 h-16 bg-gradient-to-br from-blue-400 to-purple-500 rounded-md" />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs text-gray-500">{device.brand}</p>
                    <h3 className="font-semibold text-[#1A1E47] text-sm leading-tight line-clamp-2">
                      {device.name}
                    </h3>
                    <p className="text-[#FF0084] font-bold">
                      {formatPrice(device.price)}
                    </p>
                    <p className="text-xs text-gray-400">
                      {device.specs.storage} | {device.specs.ram}
                    </p>
                  </div>

                  {isEligible && (
                    <div className="mt-3 flex items-center justify-center">
                      <span className="text-xs text-green-600 font-medium flex items-center gap-1">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        Eligible
                      </span>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
