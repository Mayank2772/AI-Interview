// The AI describes the function. We supply the empty body, never a solution.
const types = {
  int: ["int", "int", "int"],
  bool: ["bool", "boolean", "bool"],
  string: ["string", "String", "str"],
  "int[]": ["vector<int>", "int[]", "list[int]"],
  "string[]": ["vector<string>", "String[]", "list[str]"],
  "int[][]": ["vector<vector<int>>", "int[][]", "list[list[int]]"],
};

export const buildStarter = ({ name, params, returns }) => {
  const validName = (value) => typeof value === "string" && /^[a-z][a-zA-Z0-9_]*$/.test(value);
  if (!validName(name) || !Object.hasOwn(types, returns) || !Array.isArray(params) || !params.length) {
    throw new Error("Invalid function signature");
  }
  const names = new Set();
  for (const param of params) {
    if (!validName(param.name) || names.has(param.name) || !Object.hasOwn(types, param.type)) {
      throw new Error("Invalid parameter");
    }
    names.add(param.name);
  }

  const args = params.map((p) => p.name).join(", ");
  const cpp = params.map((p) => types[p.type][0] + " " + p.name).join(", ");
  const java = params.map((p) => types[p.type][1] + " " + p.name).join(", ");
  const python = params.map((p) => p.name + ": " + types[p.type][2]).join(", ");
  const [cppType, javaType, pythonType] = types[returns];

  return {
    javascript: `function ${name}(${args}) {
    // Write your solution here
}`,
    python: `def ${name}(${python}) -> ${pythonType}:
    # Write your solution here
    pass`,
    java: `import java.util.*;

class Solution {
    public ${javaType} ${name}(${java}) {
        // Write your solution here
    }
}`,
    cpp: `#include <algorithm>
#include <string>
#include <vector>
#include <unordered_map>
#include <unordered_set>
#include <queue>
#include <stack>
using namespace std;

class Solution {
public:
    ${cppType} ${name}(${cpp}) {
        // Write your solution here
    }
};`,
  };
};
