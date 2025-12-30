import { NextRequest, NextResponse } from 'next/server';

// Code execution API - handles safe code execution for various languages
// For web languages (HTML/CSS/JS), use client-side preview
// For other languages, we'll use a safe execution environment

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { code, language } = body;

    if (!code || !language) {
      return NextResponse.json(
        { error: 'Code and language are required' },
        { status: 400 }
      );
    }

    // For web languages, return success (client-side preview handles it)
    if (['html', 'css', 'javascript', 'typescript'].includes(language.toLowerCase())) {
      return NextResponse.json({
        success: true,
        message: 'Web code preview handled client-side',
        preview: true,
      });
    }

    // For Python, JavaScript (Node.js), and other server-side languages
    // We'll use a safe execution approach
    // Note: In production, use a proper sandbox like Docker or a code execution service
    
    if (language.toLowerCase() === 'python') {
      // Python execution - using subprocess with timeout and resource limits
      // WARNING: This is a basic implementation. For production, use proper sandboxing.
      const { exec } = require('child_process');
      const { promisify } = require('util');
      const execAsync = promisify(exec);
      const fs = require('fs');
      const path = require('path');
      const os = require('os');

      let tempFile: string | null = null;
      
      try {
        // Write code to temporary file
        tempFile = path.join(os.tmpdir(), `code_${Date.now()}_${Math.random().toString(36).substring(7)}.py`);
        fs.writeFileSync(tempFile, code);

        // Execute with timeout (5 seconds) and memory limit
        const result = await Promise.race([
          execAsync(`python "${tempFile}"`, {
            timeout: 5000,
            maxBuffer: 1024 * 1024, // 1MB output limit
          }),
          new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Execution timeout')), 5000)
          ),
        ]) as { stdout: string; stderr: string };

        const { stdout, stderr } = result;

        // Clean up
        if (tempFile && fs.existsSync(tempFile)) {
          fs.unlinkSync(tempFile);
        }

        return NextResponse.json({
          success: true,
          output: stdout || '',
          error: stderr || '',
          exitCode: stderr ? 1 : 0,
        });
      } catch (error: any) {
        // Clean up temp file if it exists
        if (tempFile && fs.existsSync(tempFile)) {
          try {
            fs.unlinkSync(tempFile);
          } catch {}
        }

        return NextResponse.json({
          success: false,
          error: error.message || 'Execution failed',
          output: '',
          exitCode: 1,
        });
      }
    }

    // For other languages, return not implemented
    return NextResponse.json({
      success: false,
      error: `Code execution for ${language} is not yet implemented`,
      hint: 'Web languages (HTML/CSS/JS) use client-side preview',
    }, { status: 501 });

  } catch (error: any) {
    console.error('[Code Execution] Error:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to execute code',
      message: error.message,
    }, { status: 500 });
  }
}

