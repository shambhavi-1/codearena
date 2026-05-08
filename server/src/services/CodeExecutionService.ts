import { exec } from 'child_process';
import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

interface TestResult {
  success: boolean;
  message: string;
  passedCount: number;
  totalCount: number;
  logs?: string;
}

export class CodeExecutionService {
  private tempDir: string;

  constructor() {
    this.tempDir = path.join(process.cwd(), 'temp_code');
    if (!fs.existsSync(this.tempDir)) {
      fs.mkdirSync(this.tempDir);
    }
  }

  async executePython(code: string, testCases: any[], csvData?: string): Promise<TestResult> {
    const fileName = `${uuidv4()}.py`;
    const filePath = path.join(this.tempDir, fileName);

    const boilerplate = csvData ? `
import pandas as pd
import sqlite3
import io
import json
import sys
import re

# System-provided dataset
csv_data = r'''${csvData}'''
df = pd.read_csv(io.StringIO(csv_data))
_conn = sqlite3.connect(':memory:')
df.to_sql('data', _conn, index=False)

# Force stdout to flush immediately
sys.stdout.reconfigure(line_buffering=True)

def sql(query):
    """Execute SQL on the 'data' table."""
    try:
        res = pd.read_sql(query, _conn)
        return res
    except Exception as e:
        print(f"SQL Error: {e}", file=sys.stderr)
        return pd.DataFrame()

# For compatibility with user snippets
DATA = df 

# Ensure output is flushed
import sys
sys.stdout.reconfigure(line_buffering=True)
` : '';

    // SCRIPT MODE: No test cases — just run the code and capture stdout
    if (!testCases || testCases.length === 0) {
      const fullCode = boilerplate + code + "\nprint('') # Ensure at least one newline";
      fs.writeFileSync(filePath, fullCode);
      
      console.log(`[DEBUG] Executing Python Code:\n${fullCode}`);

      return new Promise((resolve) => {
        const pythonCmd = process.platform === 'win32' ? 'python' : 'python3';
        exec(`${pythonCmd} "${filePath}"`, { timeout: 8000 }, (error, stdout, stderr) => {
          try { fs.unlinkSync(filePath); } catch(e) {}
          const output = stdout.trim();
          const stdErrStr = (stderr || '').trim();
          
          console.log(`[DEBUG] Python Raw Stdout: "${stdout}"`);
          console.log(`[DEBUG] Python Output: "${output}"`);
          console.log(`[DEBUG] Python Stderr: "${stdErrStr}"`);

          // Check if stderr contains actual errors vs just warnings
          const hasCriticalError = error || (stdErrStr && !stdErrStr.toLowerCase().includes('warning') && !stdErrStr.toLowerCase().includes('deprecation'));

          if (hasCriticalError) {
            const errMsg = (stdErrStr || error?.message || '').replace(/File ".*?([a-f0-9-]+\.py)"/g, 'File "script.py"');
            return resolve({ success: false, message: errMsg, passedCount: 0, totalCount: 0, logs: output });
          }
          
          // Even if there's non-critical stderr (warnings), if we have output or it completed, it's a success
          return resolve({ success: true, message: output || 'Script executed successfully.', passedCount: 1, totalCount: 1, logs: output });
        });
      });
    }

    const wrapperScript = `
import sys
import json
import re
${boilerplate}

# User Code
${code}

test_cases = json.loads(r'''${JSON.stringify(testCases)}''')

def run_tests():
    passed = 0
    
    # Try to find a function to test
    func_match = re.search(r'def\\s+(\\w+)', """${code}""")
    func_name = func_match.group(1) if func_match else 'solve'
    func = globals().get(func_name)

    for i, tc in enumerate(test_cases):
        try:
            if not func:
                return 0, len(test_cases), "No function defined to test logic."

            args = tc['input']
            if not isinstance(args, list):
                args = [args]
                
            result = func(*args)
            if str(result).strip().lower() == str(tc['expectedOutput']).strip().lower():
                passed += 1
        except Exception as e:
            import traceback
            return passed, len(test_cases), traceback.format_exc()
    
    return passed, len(test_cases), ""

passed, total, err = run_tests()
print(json.dumps({"passed": passed, "total": total, "error": err}))
`;

    fs.writeFileSync(filePath, wrapperScript);

    return new Promise((resolve) => {
      exec(`python "${filePath}"`, { timeout: 8000 }, (error, stdout, stderr) => {
        try { fs.unlinkSync(filePath); } catch(e) {}
        if (stderr) {
          console.log('[DEBUG] Python Stderr:', stderr);
          return resolve({ success: false, message: 'Runtime Error: ' + stderr, passedCount: 0, totalCount: testCases.length });
        }
        
        try {
          const lines = stdout.trim().split('\n').filter(l => l.trim() !== '');
          console.log('[DEBUG] Python Raw Stdout:', stdout);
          
          // Find the last line that looks like JSON
          let resultJSON = null;
          for (let i = lines.length - 1; i >= 0; i--) {
            try {
              const parsed = JSON.parse(lines[i]);
              if (parsed && typeof parsed === 'object' && 'passed' in parsed) {
                resultJSON = parsed;
                break;
              }
            } catch (e) {}
          }

          if (!resultJSON) {
            // If no JSON result found, but we have stdout, maybe it's just raw output (Round 3)
            return resolve({ 
              success: true, 
              message: 'Execution Success', 
              passedCount: 0, 
              totalCount: testCases.length,
              logs: stdout.trim()
            });
          }

          const success = resultJSON.total === 0 || resultJSON.passed === resultJSON.total;
          
          let cleanMessage = resultJSON.error || (success ? 'All passed' : 'Failed');
          if (cleanMessage) {
            cleanMessage = cleanMessage.replace(/File ".*?([a-f0-9-]+\.py)"/g, 'File "script.py"');
          }

          return resolve({ 
            success, 
            message: cleanMessage, 
            passedCount: resultJSON.passed, 
            totalCount: resultJSON.total,
            logs: stdout.trim() 
          });
        } catch (err: any) {
          console.error('[DEBUG] Python Parsing Error:', err);
          return resolve({ 
            success: false, 
            message: 'Output Processing Error: ' + err.message, 
            passedCount: 0, 
            totalCount: testCases.length,
            logs: stdout
          });
        }
      });
    });
  }

  async executeJavascript(code: string, testCases: any[], csvData?: string): Promise<TestResult> {
    const fileName = `${uuidv4()}.js`;
    const filePath = path.join(this.tempDir, fileName);

    if (!testCases || testCases.length === 0) {
      fs.writeFileSync(filePath, code);
      return new Promise((resolve) => {
        exec(`node "${filePath}"`, { timeout: 8000 }, (error, stdout, stderr) => {
          try { fs.unlinkSync(filePath); } catch (e) {}
          const stdErrStr = (stderr || '').trim();
          const hasCriticalError = error || (stdErrStr && !stdErrStr.toLowerCase().includes('warning'));
          if (hasCriticalError) return resolve({ success: false, message: stdErrStr || error?.message || 'Runtime Error', passedCount: 0, totalCount: 0 });
          return resolve({ success: true, message: stdout || 'Executed Successfully', passedCount: 1, totalCount: 1 });
        });
      });
    }

    const wrapperScript = `
const testCases = ${JSON.stringify(testCases)};
${code}

function runTests() {
  let passed = 0;
  for (let i = 0; i < testCases.length; i++) {
    const tc = testCases[i];
    try {
      // Find function name or default to solve
      const funcMatch = \`${code}\`.match(/function\\s+(\\w+)/);
      const funcName = funcMatch ? funcMatch[1] : 'solve';
      
      const func = eval(funcName);
      if (typeof func !== 'function') return { passed: 0, total: testCases.length, error: "No function found." };

      const result = func(...(Array.isArray(tc.input) ? tc.input : [tc.input]));
      if (JSON.stringify(result) === JSON.stringify(tc.expectedOutput)) passed++;
    } catch (e) { 
      return { passed, total: testCases.length, error: e.stack || e.toString() }; 
    }
  }
  return { passed, total: testCases.length, error: "" };
}

console.log(JSON.stringify(runTests()));
`;

    fs.writeFileSync(filePath, wrapperScript);

    return new Promise((resolve) => {
      exec(`node "${filePath}"`, { timeout: 8000 }, (error, stdout, stderr) => {
        try { fs.unlinkSync(filePath); } catch(e) {}
        
        const stdErrStr = (stderr || '').trim();
        const hasCriticalError = error || (stdErrStr && !stdErrStr.toLowerCase().includes('warning'));
        if (hasCriticalError) return resolve({ success: false, message: 'Runtime Error: ' + (stdErrStr || error?.message), passedCount: 0, totalCount: testCases.length });
        try {
          const result = JSON.parse(stdout.trim().split('\n').pop() || '{}');
          const success = result.total === 0 || result.passed === result.total;
          
          let cleanMessage = result.error || (success ? 'Success' : 'Failed');
          if (cleanMessage) {
            cleanMessage = cleanMessage.replace(/at (.*?) (.*?)[\/\\][a-f0-9-]+\.js:(\d+):(\d+)/g, 'at $1 (script.js:$3:$4)');
          }

          return resolve({ 
            success, 
            message: cleanMessage, 
            passedCount: result.passed, 
            totalCount: result.total 
          });
        } catch (e) {
          let cleanStdout = stdout;
          cleanStdout = cleanStdout.replace(/at (.*?) (.*?)[\/\\][a-f0-9-]+\.js:(\d+):(\d+)/g, 'at $1 (script.js:$3:$4)');
          return resolve({ success: false, message: 'Error: ' + cleanStdout, passedCount: 0, totalCount: testCases.length });
        }
      });
    });
  }
}

export const codeExecutionService = new CodeExecutionService();
