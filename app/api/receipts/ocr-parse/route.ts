import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import Groq from "groq-sdk";
import { getDataSource } from "@/src/lib/db";
import { Receipt } from "@/src/entities";
import * as fs from "fs";
import * as path from "path";

// AI Provider 타입
type AIProvider = "gemini" | "groq";

// Gemini 클라이언트 초기화
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

// Groq 클라이언트 초기화
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY || "" });

// 이미지를 Base64로 변환
function fileToBase64(filePath: string): string {
  const cleanPath = filePath.startsWith("/") ? filePath.slice(1) : filePath;
  const absolutePath = path.join(process.cwd(), "public", cleanPath);
  
  if (!fs.existsSync(absolutePath)) {
    throw new Error(`파일을 찾을 수 없습니다: ${absolutePath}`);
  }
  
  const fileBuffer = fs.readFileSync(absolutePath);
  return fileBuffer.toString("base64");
}

// 이미지 MIME 타입 추출
function getMimeType(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  const mimeTypes: Record<string, string> = {
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".gif": "image/gif",
    ".webp": "image/webp",
    ".heic": "image/heic",
  };
  return mimeTypes[ext] || "image/jpeg";
}

// 영수증 분석 프롬프트
const RECEIPT_PROMPT = `당신은 영수증 OCR 전문가입니다. 이 영수증 이미지를 분석하여 다음 정보를 추출해주세요.

## 추출할 정보

1. **vendor**: 가맹점/상호명 (문자열)
2. **amount**: 총 결제 금액 (숫자, 원 단위, 콤마 제거)
3. **paidAt**: 결제 날짜와 시간 (ISO8601 형식: "YYYY-MM-DDTHH:mm:ss")
4. **memo**: 구매 품목 요약 (최대 100자, 주요 품목 나열)
5. **categoryMajor**: 대분류 카테고리 (아래 목록 참조)
6. **categoryMiddle**: 중분류 카테고리 (선택적)
7. **categoryMinor**: 소분류 카테고리 (선택적)

## 카테고리 목록
- 간식비 (주일간식)
- 겨울수련회 (답사, 선물, 수련회비, 후원)
- 사무용품비
- 선물비 (고3 수험생 선물, 기타, 말씀뽑기, 출석시상)
- 심방비 (교역자, 반아우팅)
- 여름수련회 (간식, 답사, 레크레이션준비, 버스대여비, 보험, 선물, 세차비, 수련회비, 수영장이용권, 식료품, 식재료, 의약품, 일반, 장소대여비, 주유비, 찬양팀사례비, 편의점간식, 현수막, 홍보물티슈, 후원)
- 운영비 (교사모임, 기타용품, 미디어팀, 봉사팀전체리트릿, 임원단, 찬양팀)
- 행사비 (새벽기도회, 세례식, 학부모간담회)
- 일반 (예금이자, 후원)

## 응답 형식
반드시 아래 JSON 형식으로만 응답하세요. 다른 텍스트를 포함하지 마세요.

{
  "vendor": "가맹점명 또는 null",
  "amount": 12345,
  "paidAt": "2024-01-15T14:30:00",
  "memo": "품목1, 품목2 등",
  "categoryMajor": "대분류",
  "categoryMiddle": "중분류 또는 null",
  "categoryMinor": "소분류 또는 null"
}

정보를 찾을 수 없으면 해당 필드를 null로 설정하세요.`;

// Gemini로 OCR 처리
async function processWithGemini(imageBase64: string, mimeType: string): Promise<string> {
  const model = genAI.getGenerativeModel({ 
    model: "gemini-2.5-flash",
    generationConfig: {
      temperature: 0.1,
      maxOutputTokens: 1024,
    },
  });

  const result = await model.generateContent([
    {
      inlineData: {
        mimeType,
        data: imageBase64,
      },
    },
    { text: RECEIPT_PROMPT },
  ]);

  return result.response.text();
}

// Groq으로 OCR 처리
async function processWithGroq(imageBase64: string, mimeType: string): Promise<string> {
  const chatCompletion = await groq.chat.completions.create({
    messages: [
      {
        role: "user",
        content: [
          { type: "text", text: RECEIPT_PROMPT },
          {
            type: "image_url",
            image_url: {
              url: `data:${mimeType};base64,${imageBase64}`,
            },
          },
        ],
      },
    ],
    model: "meta-llama/llama-4-scout-17b-16e-instruct",
    temperature: 0.1,
    max_tokens: 1024,
  });

  return chatCompletion.choices[0]?.message?.content || "";
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { receiptId, checkedFields, provider = "gemini" } = body as {
      receiptId: number;
      checkedFields: Record<string, boolean>;
      provider?: AIProvider;
    };

    // API 키 확인
    if (provider === "gemini" && !process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY가 설정되지 않았습니다. .env.local 파일을 확인하세요." },
        { status: 500 }
      );
    }
    if (provider === "groq" && !process.env.GROQ_API_KEY) {
      return NextResponse.json(
        { error: "GROQ_API_KEY가 설정되지 않았습니다. .env.local 파일을 확인하세요." },
        { status: 500 }
      );
    }

    if (!receiptId) {
      return NextResponse.json(
        { error: "영수증 ID가 필요합니다" },
        { status: 400 }
      );
    }

    // DB에서 영수증 조회
    const dataSource = await getDataSource();
    const receiptRepo = dataSource.getRepository(Receipt);
    const receipt = await receiptRepo.findOne({ where: { id: receiptId } });

    if (!receipt) {
      return NextResponse.json(
        { error: "영수증을 찾을 수 없습니다" },
        { status: 404 }
      );
    }

    // 이미지 파일 확인
    const imagePath = receipt.filePath || receipt.thumbnailPath;
    if (!imagePath) {
      return NextResponse.json(
        { error: "영수증 이미지가 없습니다" },
        { status: 400 }
      );
    }

    // 이미지를 Base64로 변환
    let imageBase64: string;
    let mimeType: string;
    
    try {
      imageBase64 = fileToBase64(imagePath);
      mimeType = getMimeType(imagePath);
    } catch (error) {
      console.error("이미지 로드 실패:", error);
      const errorMsg = error instanceof Error ? error.message : "알 수 없는 오류";
      return NextResponse.json(
        { error: `이미지 파일을 읽을 수 없습니다: ${errorMsg}` },
        { status: 400 }
      );
    }

    console.log(`[OCR] 영수증 ${receiptId} 분석 시작 (${provider})...`);

    // AI Provider에 따라 처리
    let text: string;
    let engineName: string;

    if (provider === "groq") {
      text = await processWithGroq(imageBase64, mimeType);
      engineName = "groq-llama4-scout";
    } else {
      text = await processWithGemini(imageBase64, mimeType);
      engineName = "gemini-2.5-flash";
    }
    
    console.log(`[OCR] ${provider} 응답:`, text);

    // JSON 파싱
    let parsedResult;
    try {
      // JSON 코드 블록에서 추출 (```json ... ``` 또는 순수 JSON)
      const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
      const jsonStr = jsonMatch ? jsonMatch[1] : text;
      parsedResult = JSON.parse(jsonStr.trim());
    } catch {
      console.error("[OCR] JSON 파싱 실패:", text);
      return NextResponse.json(
        { error: "AI 응답 파싱 실패. 다시 시도해주세요.", rawResponse: text },
        { status: 500 }
      );
    }

    // 결과 정리 (체크된 필드만 반환)
    const data = {
      vendor: parsedResult.vendor || null,
      amount: checkedFields?.amount !== false ? parsedResult.amount : null,
      paidAt: checkedFields?.paidAt !== false ? parsedResult.paidAt : null,
      memo: checkedFields?.memo !== false ? parsedResult.memo : null,
      category: checkedFields?.category !== false ? parsedResult.categoryMajor : null,
      categoryMajor: checkedFields?.category !== false ? parsedResult.categoryMajor : null,
      categoryMiddle: checkedFields?.category !== false ? parsedResult.categoryMiddle : null,
      categoryMinor: checkedFields?.category !== false ? parsedResult.categoryMinor : null,
    };

    // OCR 결과를 DB에 저장
    receipt.ocrRawText = text;
    receipt.ocrFieldsJson = JSON.stringify(parsedResult);
    receipt.ocrEngine = engineName;
    receipt.ocrStatus = "completed";
    await receiptRepo.save(receipt);

    console.log(`[OCR] 영수증 ${receiptId} 분석 완료 (${provider}):`, data);

    return NextResponse.json({
      success: true,
      data,
      provider,
      rawResponse: parsedResult,
    });
  } catch (error) {
    console.error("[OCR] 파싱 에러:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { error: `OCR 파싱 실패: ${errorMessage}` },
      { status: 500 }
    );
  }
}
