import { NextResponse } from 'next/server';
import { spawn } from 'child_process';
import path from 'path';
import { getPythonCommand } from '@/lib/python-utils';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    console.log("Received body:", JSON.stringify(body, null, 2));

    // 支持新的请求格式: {patient_data: ...} 或旧的格式(直接patient数据)
    const patientData = body.patient_data || body;

    if (!patientData) {
      return NextResponse.json({ error: 'Patient data is required' }, { status: 400 });
    }

    const backendPath = path.join(process.cwd(), 'backend');

    // 获取Python命令
    const pythonCmd = getPythonCommand();
    console.log("使用Python命令:", pythonCmd);

    const pythonProcess = spawn(pythonCmd, ['main.py'], { cwd: backendPath });

    let reportData = '';
    let errorData = '';

    pythonProcess.stdout.on('data', (data) => {
      reportData += data.toString();
    });

    pythonProcess.stderr.on('data', (data) => {
      errorData += data.toString();
    });

    // Write patient data to the Python script's stdin
    const inputData = {
      patient_data: patientData
    };
    const dataString = JSON.stringify(inputData);
    console.log("Writing to python stdin:", dataString);
    pythonProcess.stdin.write(dataString);
    pythonProcess.stdin.end();

    const processPromise = new Promise<NextResponse>((resolve) => {
      pythonProcess.on('close', (code) => {
        if (code !== 0) {
          console.error(`Python script exited with code ${code}`);
          console.error(errorData);
          resolve(NextResponse.json({ error: 'Error during assessment', details: errorData }, { status: 500 }));
        } else {
          try {
            const result = JSON.parse(reportData);
            resolve(NextResponse.json(result));
          } catch (e) {
            console.error('Error parsing python script output:', e);
            resolve(NextResponse.json({ error: 'Failed to parse assessment report', details: reportData }, { status: 500 }));
          }
        }
      });
    });

    return await processPromise;

  } catch (error) {
    console.error('API Route Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}