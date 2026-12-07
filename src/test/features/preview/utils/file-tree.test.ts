import { describe, it, expect } from "vitest";

// 为了避免依赖 Convex 生成的类型文件（需要 Convex dev 才能生成），
// 这里我们直接重新定义需要的结构来测试 buildFileTree 的纯逻辑
type MockId<T> = string & { __tableName?: T };

interface MockFileDoc {
  _id: MockId<"files">;
  parentId?: MockId<"files">;
  name: string;
  type: "file" | "folder";
  content?: string;
  storageId?: string;
}

interface FileSystemTree {
  [key: string]: {
    directory?: FileSystemTree;
    file?: { contents: string };
  };
}

/**
 * 从 src/features/preview/utils/file-tree.ts 提取的核心逻辑
 * 这样测试不需要 Convex 运行时
 */
const buildFileTree = (files: MockFileDoc[]): FileSystemTree => {
  const tree: FileSystemTree = {};
  const filesMap = new Map(files.map((f) => [f._id, f]));

  const getPath = (file: MockFileDoc): string[] => {
    const parts: string[] = [file.name];
    let parentId = file.parentId;

    while (parentId) {
      const parent = filesMap.get(parentId);
      if (!parent) break;
      parts.unshift(parent.name);
      parentId = parent.parentId;
    }

    return parts;
  };

  for (const file of files) {
    const pathParts = getPath(file);
    let current = tree;

    for (let i = 0; i < pathParts.length; i++) {
      const part = pathParts[i];
      const isLast = i === pathParts.length - 1;

      if (isLast) {
        if (file.type === "folder") {
          current[part] = { directory: {} };
        } else if (!file.storageId && file.content !== undefined) {
          current[part] = { file: { contents: file.content } };
        }
      } else {
        if (!current[part]) {
          current[part] = { directory: {} };
        }
        const node = current[part];
        if ("directory" in node) {
          current = node.directory!;
        }
      }
    }
  }

  return tree;
};

describe("buildFileTree", () => {
  it("should build tree from flat file list", () => {
    const files: MockFileDoc[] = [
      { _id: "1" as MockId<"files">, name: "src", type: "folder" },
      { _id: "2" as MockId<"files">, parentId: "1" as MockId<"files">, name: "index.ts", type: "file", content: "console.log('hello')" },
      { _id: "3" as MockId<"files">, parentId: "1" as MockId<"files">, name: "utils.ts", type: "file", content: "export const fn = () => {}" },
      { _id: "4" as MockId<"files">, name: "README.md", type: "file", content: "# Hello World" },
    ];

    const tree = buildFileTree(files);

    expect(tree).toEqual({
      src: {
        directory: {
          "index.ts": { file: { contents: "console.log('hello')" } },
          "utils.ts": { file: { contents: "export const fn = () => {}" } },
        },
      },
      "README.md": { file: { contents: "# Hello World" } },
    });
  });

  it("should handle deeply nested folders", () => {
    const files: MockFileDoc[] = [
      { _id: "1" as MockId<"files">, name: "a", type: "folder" },
      { _id: "2" as MockId<"files">, parentId: "1" as MockId<"files">, name: "b", type: "folder" },
      { _id: "3" as MockId<"files">, parentId: "2" as MockId<"files">, name: "c", type: "folder" },
      { _id: "4" as MockId<"files">, parentId: "3" as MockId<"files">, name: "deep.txt", type: "file", content: "deep" },
    ];

    const tree = buildFileTree(files);

    expect(tree.a.directory!.b.directory!.c.directory!).toEqual({
      "deep.txt": { file: { contents: "deep" } },
    });
  });

  it("should skip binary files (with storageId)", () => {
    const files: MockFileDoc[] = [
      { _id: "1" as MockId<"files">, name: "image.png", type: "file", storageId: "storage-id-123" },
      { _id: "2" as MockId<"files">, name: "text.txt", type: "file", content: "text content" },
    ];

    const tree = buildFileTree(files);

    expect(tree["image.png"]).toBeUndefined();
    expect(tree["text.txt"]).toEqual({ file: { contents: "text content" } });
  });

  it("should handle empty file list", () => {
    const tree = buildFileTree([]);
    expect(tree).toEqual({});
  });

  it("should handle orphan files (parentId references non-existent)", () => {
    const files: MockFileDoc[] = [
      { _id: "1" as MockId<"files">, parentId: "nonexistent" as MockId<"files">, name: "orphan.txt", type: "file", content: "orphan" },
    ];

    const tree = buildFileTree(files);
    // 找不到 parent，就变成根目录的文件
    expect(tree).toEqual({
      "orphan.txt": { file: { contents: "orphan" } },
    });
  });

  it("should handle folder as parent of another folder", () => {
    const files: MockFileDoc[] = [
      { _id: "f1" as MockId<"files">, name: "root", type: "folder" },
      { _id: "f2" as MockId<"files">, parentId: "f1" as MockId<"files">, name: "sub", type: "folder" },
      { _id: "f3" as MockId<"files">, parentId: "f2" as MockId<"files">, name: "leaf.txt", type: "file", content: "leaf" },
    ];

    const tree = buildFileTree(files);

    expect(tree.root).toBeDefined();
    expect(tree.root.directory?.sub?.directory?.["leaf.txt"]).toEqual({
      file: { contents: "leaf" },
    });
  });
});
