import { NextResponse } from 'next/server';
import { mockCTOSCheck, setDemoScore, getDemoScore, clearDemoScore, validateICNumber } from '@/lib/mock-ctos';
import { APIResponse, CTOSResponse } from '@/types';

// POST - Run CTOS check
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { icNumber, demoScore } = body;

    if (!icNumber) {
      return NextResponse.json<APIResponse<null>>({
        success: false,
        error: 'IC number is required',
      }, { status: 400 });
    }

    if (!validateICNumber(icNumber)) {
      return NextResponse.json<APIResponse<null>>({
        success: false,
        error: 'Invalid IC number format',
      }, { status: 400 });
    }

    // Set demo score if provided (for stakeholder demos)
    if (typeof demoScore === 'number' && demoScore >= 300 && demoScore <= 850) {
      setDemoScore(demoScore);
    }

    const result = await mockCTOSCheck(icNumber);

    // Clear demo score after use
    if (demoScore) {
      clearDemoScore();
    }

    return NextResponse.json<APIResponse<CTOSResponse>>({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('Error running CTOS check:', error);
    return NextResponse.json<APIResponse<null>>({
      success: false,
      error: 'CTOS check failed',
    }, { status: 500 });
  }
}

// PUT - Set demo score for testing
export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { score } = body;

    if (typeof score !== 'number' || score < 300 || score > 850) {
      return NextResponse.json<APIResponse<null>>({
        success: false,
        error: 'Score must be a number between 300 and 850',
      }, { status: 400 });
    }

    setDemoScore(score);

    return NextResponse.json<APIResponse<{ score: number }>>({
      success: true,
      data: { score },
      message: 'Demo score set successfully',
    });
  } catch (error) {
    console.error('Error setting demo score:', error);
    return NextResponse.json<APIResponse<null>>({
      success: false,
      error: 'Failed to set demo score',
    }, { status: 500 });
  }
}

// GET - Get current demo score
export async function GET() {
  const score = getDemoScore();
  return NextResponse.json<APIResponse<{ score: number | null }>>({
    success: true,
    data: { score },
  });
}

// DELETE - Clear demo score
export async function DELETE() {
  clearDemoScore();
  return NextResponse.json<APIResponse<null>>({
    success: true,
    message: 'Demo score cleared',
  });
}
