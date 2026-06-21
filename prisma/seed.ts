import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";

dotenv.config();

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./prisma/dev.db",
});

const prisma = new PrismaClient({ adapter });

async function main() {
  const hashedPassword = await bcrypt.hash("1234", 10);

  const user1 = await prisma.user.upsert({
    where: { username: "testuser" },
    update: {},
    create: {
      username: "testuser",
      email: "test@example.com",
      password: hashedPassword,
    },
  });

  const user2 = await prisma.user.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      username: "admin",
      email: "admin@example.com",
      password: hashedPassword,
    },
  });

  const samplePosts = [
    {
      title: "게시판에 오신 것을 환영합니다",
      content:
        "안녕하세요! 이 게시판은 Next.js와 Prisma를 활용하여 만든 간단한 게시판입니다.\n\n회원가입 후 자유롭게 게시글을 작성해보세요.",
      authorId: user1.id,
    },
    {
      title: "두 번째 게시글입니다",
      content:
        "이것은 두 번째 게시글입니다.\n\n게시글 작성, 수정, 삭제 기능을 테스트해볼 수 있습니다.",
      authorId: user1.id,
    },
    {
      title: "관리자 공지사항",
      content:
        "게시판 이용 규칙을 안내드립니다.\n\n1. 타인에게 불쾌감을 주는 게시글을 삼가해주세요.\n2. 광고성 게시글은 금지됩니다.\n3. 건전한 인터넷 문화를 지향합니다.",
      authorId: user2.id,
    },
  ];

  for (const post of samplePosts) {
    await prisma.post.create({ data: post });
  }

  console.log("Seed data created successfully");
  console.log(`- Users: testuser / admin (password: 1234)`);
  console.log(`- Posts: ${samplePosts.length} sample posts`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
