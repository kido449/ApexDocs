import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const fileName = file.name;
    const fileType = file.type;
    const fileSize = file.size;
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    let extractedText = '';
    let isImage = false;
    let base64Data = '';

    // PDF extraction using PDFParse class API
    if (fileType === 'application/pdf' || fileName.endsWith('.pdf')) {
      const { PDFParse } = await import('pdf-parse');
      const pdfDoc = new PDFParse({
        data: new Uint8Array(buffer),
        verbosity: 0,
      });
      await pdfDoc.load();
      extractedText = await pdfDoc.getText();
      pdfDoc.destroy();
    }
    // DOCX extraction
    else if (
      fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      fileName.endsWith('.docx')
    ) {
      const mammoth = await import('mammoth');
      const result = await mammoth.extractRawText({ buffer });
      extractedText = result.value;
    }
    // Image files — convert to base64 for vision
    else if (fileType.startsWith('image/')) {
      isImage = true;
      base64Data = buffer.toString('base64');
      extractedText = `[Image: ${fileName}]`;
    }
    // Plain text / markdown
    else if (
      fileType === 'text/plain' ||
      fileType === 'text/markdown' ||
      fileName.endsWith('.txt') ||
      fileName.endsWith('.md')
    ) {
      extractedText = buffer.toString('utf-8');
    }
    // Unsupported
    else {
      return NextResponse.json(
        { error: `Unsupported file type: ${fileType || fileName}. Supported: PDF, DOCX, images, TXT, MD` },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      document: {
        id: `doc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        name: fileName,
        type: fileType,
        size: fileSize,
        extractedText: extractedText.slice(0, 100000), // Cap at 100k chars
        isImage,
        base64Data: isImage ? `data:${fileType};base64,${base64Data}` : undefined,
        uploadedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'Failed to process file. Please try a different file.' },
      { status: 500 }
    );
  }
}
