import { NextResponse } from 'next/server';
import { devices, getDevicesByTier } from '@/data/devices';
import { APIResponse, Device, CREDIT_TIERS, getTierFromScore } from '@/types';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const tierParam = searchParams.get('tier');
    const scoreParam = searchParams.get('score');

    let tier: number;

    if (scoreParam) {
      const score = parseInt(scoreParam);
      if (isNaN(score) || score < 0 || score > 850) {
        return NextResponse.json<APIResponse<null>>({
          success: false,
          error: 'Invalid credit score',
        }, { status: 400 });
      }
      const creditTier = getTierFromScore(score);
      tier = creditTier.tier;
    } else if (tierParam) {
      tier = parseInt(tierParam);
      if (isNaN(tier) || tier < 1 || tier > 5) {
        return NextResponse.json<APIResponse<null>>({
          success: false,
          error: 'Invalid tier. Must be between 1 and 5',
        }, { status: 400 });
      }
    } else {
      // Return all devices if no filter
      return NextResponse.json<APIResponse<{ devices: Device[]; tiers: typeof CREDIT_TIERS }>>({
        success: true,
        data: {
          devices: devices.filter(d => d.isActive),
          tiers: CREDIT_TIERS,
        },
      });
    }

    const eligibleDevices = getDevicesByTier(tier);
    const tierInfo = CREDIT_TIERS.find(t => t.tier === tier);

    return NextResponse.json<APIResponse<{
      devices: Device[];
      tier: typeof tierInfo;
      totalEligible: number;
    }>>({
      success: true,
      data: {
        devices: eligibleDevices,
        tier: tierInfo,
        totalEligible: eligibleDevices.length,
      },
    });
  } catch (error) {
    console.error('Error fetching devices:', error);
    return NextResponse.json<APIResponse<null>>({
      success: false,
      error: 'Failed to fetch eligible devices',
    }, { status: 500 });
  }
}
