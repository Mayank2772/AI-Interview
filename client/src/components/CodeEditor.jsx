import Editor, { loader } from "@monaco-editor/react";
import * as monaco from "monaco-editor/editor/editor.api";
import EditorWorker from "monaco-editor/editor/editor.worker?worker";
import "monaco-editor/languages/definitions/javascript/register";
import "monaco-editor/languages/definitions/python/register";
import "monaco-editor/languages/definitions/java/register";
import "monaco-editor/languages/definitions/cpp/register";

window.MonacoEnvironment = { getWorker: () => new EditorWorker() };
loader.config({ monaco });

const CodeEditor = ({ code, setDrafts, language, setLanguage, disabled }) => {
  return (
    <div className="mb-4">
      <div className="flex items-center justify-between mb-2">
        <span className="font-semibold text-gray-700">Code (optional)</span>
        <select
          disabled={disabled}
          aria-label="Programming language"
          className="border border-gray-300 rounded-lg p-2"
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
        >
          <option value="javascript">JavaScript</option>
          <option value="python">Python</option>
          <option value="java">Java</option>
          <option value="cpp">C++</option>
        </select>
      </div>
      <Editor
        key={language}
        height="260px"
        theme="vs-dark"
        language={language}
        value={code}
        onChange={(value) => setDrafts((prev) => ({ ...prev, [language]: value ?? "" }))}
        options={{ readOnly: disabled, minimap: { enabled: false }, fontSize: 14, scrollBeyondLastLine: false }}
      />
    </div>
  );
};

export default CodeEditor;
