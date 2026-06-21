import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { deleteFile } from "@/app/lib/upload";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const postId = Number(id);

    if (isNaN(postId)) {
      return NextResponse.json(
        { error: "유효하지 않은 게시글 ID입니다." },
        { status: 400 }
      );
    }

    const post = await prisma.post.findUnique({
      where: { id: postId },
      include: {
        author: {
          select: { id: true, username: true },
        },
        images: {
          select: { id: true, imageUrl: true },
          orderBy: { id: "asc" },
        },
      },
    });

    if (!post) {
      return NextResponse.json(
        { error: "게시글을 찾을 수 없습니다." },
        { status: 404 }
      );
    }

    return NextResponse.json(post);
  } catch {
    return NextResponse.json(
      { error: "서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const postId = Number(id);
    const userId = Number(request.headers.get("x-user-id"));

    if (isNaN(postId)) {
      return NextResponse.json(
        { error: "유효하지 않은 게시글 ID입니다." },
        { status: 400 }
      );
    }

    if (!userId) {
      return NextResponse.json(
        { error: "인증이 필요합니다." },
        { status: 401 }
      );
    }

    const post = await prisma.post.findUnique({
      where: { id: postId },
      include: { images: true },
    });

    if (!post) {
      return NextResponse.json(
        { error: "게시글을 찾을 수 없습니다." },
        { status: 404 }
      );
    }

    if (post.authorId !== userId) {
      return NextResponse.json(
        { error: "게시글을 수정할 권한이 없습니다." },
        { status: 403 }
      );
    }

    const { title, content, imageUrls, deleteImageIds } = await request.json();

    if (!title || !content) {
      return NextResponse.json(
        { error: "제목과 내용은 필수입니다." },
        { status: 400 }
      );
    }

    if (deleteImageIds?.length) {
      const imagesToDelete = post.images.filter((img) =>
        deleteImageIds.includes(img.id)
      );
      for (const img of imagesToDelete) {
        await deleteFile(img.imageUrl);
      }
      await prisma.image.deleteMany({
        where: { id: { in: deleteImageIds }, postId },
      });
    }

    const updated = await prisma.post.update({
      where: { id: postId },
      data: {
        title,
        content,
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
          orderBy: { id: "asc" },
        },
      },
    });

    return NextResponse.json(updated);
  } catch {
    return NextResponse.json(
      { error: "서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const postId = Number(id);
    const userId = Number(request.headers.get("x-user-id"));

    if (isNaN(postId)) {
      return NextResponse.json(
        { error: "유효하지 않은 게시글 ID입니다." },
        { status: 400 }
      );
    }

    if (!userId) {
      return NextResponse.json(
        { error: "인증이 필요합니다." },
        { status: 401 }
      );
    }

    const post = await prisma.post.findUnique({
      where: { id: postId },
      include: { images: true },
    });

    if (!post) {
      return NextResponse.json(
        { error: "게시글을 찾을 수 없습니다." },
        { status: 404 }
      );
    }

    if (post.authorId !== userId) {
      return NextResponse.json(
        { error: "게시글을 삭제할 권한이 없습니다." },
        { status: 403 }
      );
    }

    for (const image of post.images) {
      await deleteFile(image.imageUrl);
    }

    await prisma.post.delete({
      where: { id: postId },
    });

    return NextResponse.json({ message: "게시글이 삭제되었습니다." });
  } catch {
    return NextResponse.json(
      { error: "서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
