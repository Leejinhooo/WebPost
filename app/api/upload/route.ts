import { NextResponse } from "next/server";
import { processUpload } from "@/app/lib/upload";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const result = await processUpload(formData);

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ success: true, imageUrls: result.imageUrls });
  } catch {
    return NextResponse.json(
      { error: "파일 업로드 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
