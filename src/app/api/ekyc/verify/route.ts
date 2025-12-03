import { NextResponse } from 'next/server';
import { getSession, updateSessionMyKad, updateSessionCTOS, updateSessionStatus } from '@/lib/session';
import { mockCTOSCheck, validateICNumber, extractInfoFromIC } from '@/lib/mock-ctos';
import { APIResponse, EKYCSession, MyKadData } from '@/types';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { sessionId, icNumber, selfieVerified } = body;

    if (!sessionId || !icNumber) {
      return NextResponse.json<APIResponse<null>>({
        success: false,
        error: 'Session ID and IC number are required',
      }, { status: 400 });
    }

    const session = getSession(sessionId);
    if (!session) {
      return NextResponse.json<APIResponse<null>>({
        success: false,
        error: 'Session not found',
      }, { status: 404 });
    }

    // Validate IC number format
    if (!validateICNumber(icNumber)) {
      return NextResponse.json<APIResponse<null>>({
        success: false,
        error: 'Invalid IC number format',
      }, { status: 400 });
    }

    // Extract info from IC
    const icInfo = extractInfoFromIC(icNumber);

    // Mock MyKad data extraction
    const mykadData: MyKadData = {
      name: generateMockName(icNumber),
      icNumber: icNumber.replace(/-/g, ''),
      dateOfBirth: `${icInfo.birthYear}-01-15`, // Mock date
      gender: icInfo.gender,
      address: `${icInfo.state}, Malaysia`,
    };

    // Update session with MyKad data
    updateSessionMyKad(sessionId, mykadData);

    // Update status to selfie captured if verified
    if (selfieVerified) {
      updateSessionStatus(sessionId, 'selfie_captured');
    }

    // Run CTOS check
    updateSessionStatus(sessionId, 'processing');
    const ctosResult = await mockCTOSCheck(icNumber);

    // Update session with CTOS result
    const updatedSession = updateSessionCTOS(sessionId, ctosResult);

    return NextResponse.json<APIResponse<{ session: EKYCSession; ctos: typeof ctosResult }>>({
      success: true,
      data: {
        session: updatedSession!,
        ctos: ctosResult,
      },
      message: 'Verification completed successfully',
    });
  } catch (error) {
    console.error('Error verifying:', error);
    return NextResponse.json<APIResponse<null>>({
      success: false,
      error: 'Verification failed',
    }, { status: 500 });
  }
}

// Generate a mock name based on IC for consistency
function generateMockName(ic: string): string {
  const names = [
    'Ahmad bin Abdullah',
    'Siti Nurhaliza binti Hassan',
    'Raj Kumar a/l Subramaniam',
    'Michelle Tan Mei Ling',
    'Muhammad Faizal bin Ismail',
    'Nur Aisyah binti Rahman',
    'Lee Wei Ming',
    'Priya a/p Krishnan',
  ];
  const hash = ic.split('').reduce((a, b) => a + b.charCodeAt(0), 0);
  return names[hash % names.length];
}
