import { NextResponse } from 'next/server';
import { createSession } from '@/lib/session';
import { APIResponse, EKYCSession } from '@/types';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { dealerId, dealerName, customerPhone } = body;

    if (!dealerId) {
      return NextResponse.json<APIResponse<null>>({
        success: false,
        error: 'Dealer ID is required',
      }, { status: 400 });
    }

    const session = createSession(dealerId, dealerName);

    if (customerPhone) {
      session.customerPhone = customerPhone;
    }

    // Generate the eKYC link
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const ekycLink = `${baseUrl}/ekyc/${session.id}`;

    return NextResponse.json<APIResponse<{ session: EKYCSession; link: string }>>({
      success: true,
      data: {
        session,
        link: ekycLink,
      },
      message: 'eKYC session created successfully',
    });
  } catch (error) {
    console.error('Error creating session:', error);
    return NextResponse.json<APIResponse<null>>({
      success: false,
      error: 'Failed to create eKYC session',
    }, { status: 500 });
  }
}
