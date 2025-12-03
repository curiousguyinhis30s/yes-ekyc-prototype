import { NextResponse } from 'next/server';
import { getSession, isSessionValid } from '@/lib/session';
import { APIResponse, EKYCSession } from '@/types';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const session = getSession(id);

    if (!session) {
      return NextResponse.json<APIResponse<null>>({
        success: false,
        error: 'Session not found',
      }, { status: 404 });
    }

    if (!isSessionValid(id)) {
      return NextResponse.json<APIResponse<null>>({
        success: false,
        error: 'Session has expired',
      }, { status: 410 });
    }

    return NextResponse.json<APIResponse<EKYCSession>>({
      success: true,
      data: session,
    });
  } catch (error) {
    console.error('Error fetching session:', error);
    return NextResponse.json<APIResponse<null>>({
      success: false,
      error: 'Failed to fetch session',
    }, { status: 500 });
  }
}
