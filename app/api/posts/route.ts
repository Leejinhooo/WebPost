import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

export async function GET() {
  try {
    const posts = await prisma.post.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        author: {
          select: { id: true, username: true },
        },
        images: {
          select: { id: true, imageUrl: true },
        },
      },
    });

    return NextResponse.json(posts);
  } catch {
    return NextResponse.json(
      { error: "서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const userId = Number(request.headers.get("x-user-id"));

    if (!userId) {
      return NextResponse.json(
        { error: "인증이 필요합니다." },
        { status: 401 }
      );
    }

    const { title, content, imageUrls } = await request.json();

    if (!title || !content) {
      return NextResponse.json(
        { error: "제목과 내용은 필수입니다." },
        { status: 400 }
      );
    }

    const post = await prisma.post.create({
      data: {
        title,
        content,
        authorId: userId,
        images: imageUrls?.length
          ? {
              create: imageUrls.map((url: string) => ({ imageUrl: url })),
            }
          : undefined,
      },
      include: {
        author: {
          select: { id: true, username: true },
        },
        images: {
          select: { id: true, imageUrl: true },
        },
      },
    });

    return NextResponse.json(post, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
