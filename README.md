# 게시판 웹 서비스

Next.js 기반의 간단한 게시판 웹 서비스입니다. 사용자 회원가입/로그인, 게시글 CRUD, 이미지 업로드 기능을 제공합니다.

## 기술 스택

- **Frontend**: Next.js 16 + React 19 + TypeScript + Tailwind CSS 4
- **Backend**: Next.js Route Handlers (API Routes)
- **Database**: SQLite (Prisma 7 ORM)
- **Authentication**: JWT + bcrypt
- **Image Processing**: Sharp
- **Language**: TypeScript

## 시작하기

### 1. 패키지 설치

```bash
npm install
```

### 2. 환경 변수 설정

`.env` 파일에 데이터베이스 URL이 설정되어 있는지 확인합니다.

```
DATABASE_URL="file:./prisma/dev.db"
```

### 3. 데이터베이스 초기화 및 마이그레이션

```bash
npx prisma migrate dev --name init
```

### 4. Prisma Client 생성

```bash
npx prisma generate
```

### 5. 샘플 데이터 생성 (선택)

```bash
npm run seed
```

샘플 계정:
- `testuser` / `1234`
- `admin` / `1234`

### 6. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 `http://localhost:3000`으로 접속합니다.

## API 명세

### 인증

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | 회원가입 | X |
| POST | `/api/auth/login` | 로그인 (JWT 발급) | X |

### 게시글

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/posts` | 게시글 목록 조회 | X |
| GET | `/api/posts/:id` | 게시글 상세 조회 | X |
| POST | `/api/posts` | 게시글 작성 | O |
| PUT | `/api/posts/:id` | 게시글 수정 (작성자 전용) | O |
| DELETE | `/api/posts/:id` | 게시글 삭제 (작성자 전용) | O |

**POST /api/posts** (이미지 포함)

```json
{
  "title": "제목",
  "content": "내용",
  "imageUrls": ["/uploads/uuid-image1.jpg", "/uploads/uuid-image2.jpg"]
}
```

**PUT /api/posts/:id** (이미지 관리)

```json
{
  "title": "수정된 제목",
  "content": "수정된 내용",
  "imageUrls": ["/uploads/uuid-new-image.jpg"],
  "deleteImageIds": [1, 2]
}
```

### 이미지 업로드

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/upload` | 이미지 파일 업로드 | O (프록시) |

**POST /api/upload** (multipart/form-data)

| Field | Type | Description |
|-------|------|-------------|
| file | File | 업로드할 이미지 파일 (多个 가능) |

응답:

```json
{
  "success": true,
  "imageUrls": ["/uploads/uuid-image1.jpg", "/uploads/uuid-image2.jpg"]
}
```

업로드 제한:
- 최대 5장
- 파일당 최대 5MB
- 지원 형식: jpg, jpeg, png, webp
- MIME Type 및 확장자 검증
- 파일명 UUID로 자동 변환
- Sharp로 이미지 압축

## 데이터베이스 초기화 방법

데이터베이스를 처음부터 다시 설정하려면:

```bash
# 데이터베이스 파일 삭제
rm -f prisma/dev.db

# 마이그레이션 재실행
npx prisma migrate dev --name init

# Prisma Client 생성
npx prisma generate

# 샘플 데이터 생성
npm run seed
```

## 프로젝트 구조

```
web-post/
├── prisma/
│   ├── schema.prisma          # 데이터베이스 스키마
│   ├── seed.ts                # 샘플 데이터 생성 스크립트
│   └── migrations/            # 마이그레이션 파일
├── public/
│   └── uploads/               # 업로드된 이미지 저장
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── register/route.ts   # 회원가입 API
│   │   │   └── login/route.ts      # 로그인 API
│   │   ├── upload/
│   │   │   └── route.ts            # 이미지 업로드 API
│   │   └── posts/
│   │       ├── route.ts            # 게시글 목록/작성 API
│   │       └── [id]/route.ts       # 게시글 상세/수정/삭제 API
│   ├── lib/
│   │   ├── prisma.ts          # Prisma 클라이언트 싱글톤
│   │   ├── auth.ts            # JWT/bcrypt 유틸리티
│   │   ├── upload.ts          # 파일 업로드 검증/저장 유틸리티
│   │   └── api.ts             # 클라이언트 API 호출 유틸리티
│   ├── (auth)/
│   │   ├── login/page.tsx     # 로그인 페이지
│   │   └── register/page.tsx  # 회원가입 페이지
│   ├── posts/
│   │   ├── page.tsx           # 게시글 목록 페이지
│   │   ├── new/page.tsx       # 게시글 작성 페이지
│   │   ├── [id]/page.tsx      # 게시글 상세 페이지 (+ 라이트박스 갤러리)
│   │   └── [id]/edit/page.tsx # 게시글 수정 페이지
│   ├── layout.tsx             # 루트 레이아웃
│   └── page.tsx               # 홈 (리다이렉트)
├── components/
│   ├── Header.tsx             # 네비게이션 헤더
│   ├── ImageUploader.tsx      # 드래그 앤 드롭 이미지 업로더
│   ├── PostCard.tsx           # 게시글 카드 (섬네일 포함)
│   └── PostForm.tsx           # 게시글 작성/수정 폼
├── prisma.config.ts           # Prisma 설정
├── proxy.ts                   # 인증 미들웨어 (JWT 검증)
├── .env                       # 환경 변수
└── package.json
```

## 기능

- **회원가입**: 아이디 중복 검사, 비밀번호 암호화 저장, 이메일 입력 가능
- **로그인**: JWT 토큰 기반 인증, httpOnly 쿠키 + Authorization 헤더 동시 지원
- **게시글 CRUD**: 작성, 조회, 수정, 삭제
- **이미지 업로드**:
  - 드래그 앤 드롭 업로드 지원
  - 업로드 전 미리보기 제공
  - 업로드 진행 상태 표시
  - 이미지 압축 (Sharp)
  - MIME Type 및 확장자 검증
  - 파일명 UUID로 자동 변환
  - 최대 5장, 파일당 최대 5MB
- **이미지 갤러리**: 게시글 상세 페이지에서 라이트박스 형태로 이미지 확대 보기
- **이미지 관리**: 게시글 수정 시 기존 이미지 삭제 및 새 이미지 추가
- **게시글 삭제 시 이미지 파일도 함께 삭제**
- **권한 관리**: 비로그인 사용자는 조회만 가능, 로그인 사용자만 작성 가능, 작성자 본인만 수정/삭제 가능
- **반응형 디자인**: Tailwind CSS 기반, 모바일 환경 지원
